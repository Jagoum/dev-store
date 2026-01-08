from fastapi import APIRouter, HTTPException
from typing import List
import json
from pathlib import Path
from app.config.settings import settings
from app.models.software import InstallRequest, UninstallRequest, InstalledSoftware, InstallationMethod
from app.services.installer import installer_service
from app.services.platform import platform_service
from app.services.github import github_service

router = APIRouter(prefix="/install", tags=["install"])


def load_software_catalog() -> dict:
    """Load software catalog from JSON file"""
    catalog_path = Path(settings.data_dir) / settings.software_catalog_file
    if not catalog_path.exists():
        return {}
    
    try:
        with open(catalog_path, "r") as f:
            return json.load(f)
    except Exception:
        return {}


def get_platform_config(software_data: dict, platform: str) -> dict:
    """Get installation config for current platform"""
    if platform == "linux":
        return software_data.get("linux_config", {})
    elif platform == "macos":
        return software_data.get("macos_config", {})
    elif platform == "windows":
        return software_data.get("windows_config", {})
    return {}


@router.post("")
async def install_software(request: InstallRequest):
    """Install a software"""
    catalog = load_software_catalog()
    
    if request.software_id not in catalog:
        raise HTTPException(status_code=404, detail="Software not found")
    
    software_data = catalog[request.software_id]
    current_platform = platform_service.get_platform()
    config = get_platform_config(software_data, current_platform)
    
    if not config:
        raise HTTPException(
            status_code=400,
            detail=f"No installation configuration for {current_platform}"
        )
    
    # Determine version
    version = request.version
    if not version:
        # Try to get latest from GitHub
        if software_data.get("github_repo"):
            try:
                version = await github_service.get_latest_version(software_data["github_repo"])
            except Exception:
                pass
        
        if not version:
            version = software_data.get("latest_version", "unknown")
    
    # Determine installation method
    installation_method = request.installation_method
    if not installation_method:
        installation_method = InstallationMethod(config.get("method", "package_manager"))
    
    success = False
    message = ""
    install_path = None
    package_name = None
    
    if installation_method == "package_manager":
        package_name = config.get("package_name")
        if not package_name:
            raise HTTPException(
                status_code=400,
                detail="Package name not specified for package manager installation"
            )
        
        success, message = await installer_service.install_via_package_manager(package_name, password=request.password)
    
    elif installation_method == "direct":
        download_url = config.get("download_url")
        if not download_url:
            raise HTTPException(
                status_code=400,
                detail="Download URL not specified for direct installation"
            )
        
        install_path = config.get("install_path")
        install_script = config.get("install_script")
        success, message = await installer_service.install_direct(
            download_url,
            install_script,
            install_path
        )
    
    if success:
        # Record installation
        installer_service.record_installation(
            request.software_id,
            version,
            installation_method,
            install_path,
            package_name
        )
        
        return {
            "success": True,
            "message": f"Successfully installed {software_data.get('name', request.software_id)}",
            "version": version
        }
    else:
        raise HTTPException(status_code=500, detail=f"Installation failed: {message}")


@router.delete("/{software_id}")
async def uninstall_software(software_id: str, request: UninstallRequest):
    """Uninstall a software"""
    if not request.confirm:
        raise HTTPException(status_code=400, detail="Uninstall confirmation required")
    
    installed_list = installer_service.get_installed_software(software_id)
    if not installed_list:
        raise HTTPException(status_code=404, detail="Software not found in installed list")
    
    installed = installed_list[0]
    catalog = load_software_catalog()
    software_data = catalog.get(software_id, {})
    
    current_platform = platform_service.get_platform()
    config = get_platform_config(software_data, current_platform)
    
    success = False
    message = ""
    
    if installed.installation_method == "package_manager":
        package_name = installed.package_name or config.get("package_name")
        if package_name:
            success, message = await installer_service.uninstall_via_package_manager(package_name)
    
    elif installed.installation_method == "direct":
        install_path = installed.install_path or config.get("install_path")
        uninstall_script = config.get("uninstall_script")
        success, message = await installer_service.uninstall_direct(install_path, uninstall_script)
    
    if success:
        installer_service.remove_installation(software_id)
        return {
            "success": True,
            "message": f"Successfully uninstalled {software_data.get('name', software_id)}"
        }
    else:
        raise HTTPException(status_code=500, detail=f"Uninstall failed: {message}")


@router.get("/installed", response_model=List[dict])
async def list_installed():
    """List all installed software"""
    installed_list = installer_service.get_installed_software()
    catalog = load_software_catalog()
    
    result = []
    for installed in installed_list:
        software_data = catalog.get(installed.software_id, {})
        result.append({
            "software_id": installed.software_id,
            "name": software_data.get("name", installed.software_id),
            "version": installed.version,
            "installed_at": installed.installed_at.isoformat(),
            "installation_method": installed.installation_method.value,
            "install_path": installed.install_path,
            "package_name": installed.package_name
        })
    
    return result


@router.get("/installed/{software_id}", response_model=dict)
async def get_installed_details(software_id: str):
    """Get installation details for a specific software"""
    installed_list = installer_service.get_installed_software(software_id)
    if not installed_list:
        raise HTTPException(status_code=404, detail="Software not installed")
    
    installed = installed_list[0]
    catalog = load_software_catalog()
    software_data = catalog.get(software_id, {})
    
    return {
        "software_id": installed.software_id,
        "name": software_data.get("name", installed.software_id),
        "version": installed.version,
        "installed_at": installed.installed_at.isoformat(),
        "installation_method": installed.installation_method.value,
        "install_path": installed.install_path,
        "package_name": installed.package_name
    }
