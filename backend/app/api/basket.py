from fastapi import APIRouter, HTTPException
from typing import List, Dict
import json
from pathlib import Path
from app.config.settings import settings
from app.models.software import BasketItem, BatchInstallRequest, ScriptGenerationRequest, InstallationMethod
from app.services.installer import installer_service
from app.services.script_generator import script_generator
from app.services.platform import platform_service
from app.models.software import InstallRequest, InstallationMethod
from app.services.installer import installer_service
from app.services.platform import platform_service
from app.services.github import github_service

router = APIRouter(prefix="/basket", tags=["basket"])

# In-memory basket storage (in production, use database or session storage)
basket_storage: List[BasketItem] = []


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


@router.post("/add")
async def add_to_basket(item: BasketItem):
    """Add software to basket"""
    catalog = load_software_catalog()
    
    if item.software_id not in catalog:
        raise HTTPException(status_code=404, detail="Software not found")
    
    # Check if already in basket
    existing_index = next(
        (i for i, x in enumerate(basket_storage) if x.software_id == item.software_id),
        None
    )
    
    if existing_index is not None:
        basket_storage[existing_index] = item
    else:
        basket_storage.append(item)
    
    return {"message": "Added to basket", "basket_size": len(basket_storage)}


@router.delete("/remove/{software_id}")
async def remove_from_basket(software_id: str):
    """Remove software from basket"""
    global basket_storage
    basket_storage = [item for item in basket_storage if item.software_id != software_id]
    return {"message": "Removed from basket", "basket_size": len(basket_storage)}


@router.get("", response_model=List[dict])
async def get_basket():
    """Get current basket contents"""
    catalog = load_software_catalog()
    result = []
    
    for item in basket_storage:
        software_data = catalog.get(item.software_id, {})
        result.append({
            "software_id": item.software_id,
            "name": software_data.get("name", item.software_id),
            "version": item.version or software_data.get("latest_version", "latest"),
            "installation_method": item.installation_method.value if item.installation_method else None,
            "description": software_data.get("description", ""),
            "category": software_data.get("category", "")
        })
    
    return result


def get_platform_config(software_data: dict, platform: str) -> dict:
    """Get installation config for current platform"""
    if platform == "linux":
        return software_data.get("linux_config", {})
    elif platform == "macos":
        return software_data.get("macos_config", {})
    elif platform == "windows":
        return software_data.get("windows_config", {})
    return {}


@router.post("/install")
async def install_basket(request: BatchInstallRequest):
    """Install all items in basket"""
    if not request.items:
        raise HTTPException(status_code=400, detail="Basket is empty")
    
    catalog = load_software_catalog()
    current_platform = platform_service.get_platform()
    results = []
    errors = []
    
    for item in request.items:
        try:
            if item.software_id not in catalog:
                raise HTTPException(status_code=404, detail="Software not found")
            
            software_data = catalog[item.software_id]
            config = get_platform_config(software_data, current_platform)
            
            if not config:
                raise HTTPException(
                    status_code=400,
                    detail=f"No installation configuration for {current_platform}"
                )
            
            # Determine version
            version = item.version
            if not version:
                if software_data.get("github_repo"):
                    try:
                        version = await github_service.get_latest_version(software_data["github_repo"])
                    except Exception:
                        pass
                if not version:
                    version = software_data.get("latest_version", "unknown")
            
            # Determine installation method
            installation_method = item.installation_method
            if not installation_method:
                method_str = config.get("method", "package_manager")
                installation_method = InstallationMethod(method_str)
            
            success = False
            message = ""
            install_path = None
            package_name = None
            
            if installation_method == InstallationMethod.PACKAGE_MANAGER:
                package_name = config.get("package_name")
                if not package_name:
                    raise HTTPException(
                        status_code=400,
                        detail="Package name not specified for package manager installation"
                    )
                success, message = await installer_service.install_via_package_manager(package_name, password=request.password)
            
            elif installation_method == InstallationMethod.DIRECT:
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
                installer_service.record_installation(
                    item.software_id,
                    version,
                    installation_method,
                    install_path,
                    package_name
                )
                results.append({
                    "software_id": item.software_id,
                    "success": True,
                    "message": f"Successfully installed {software_data.get('name', item.software_id)}"
                })
            else:
                errors.append({
                    "software_id": item.software_id,
                    "success": False,
                    "error": f"Installation failed: {message}"
                })
        except Exception as e:
            errors.append({
                "software_id": item.software_id,
                "success": False,
                "error": str(e)
            })
    
    # Clear basket after installation attempt
    global basket_storage
    basket_storage = []
    
    return {
        "success": len(errors) == 0,
        "results": results,
        "errors": errors,
        "total": len(request.items),
        "succeeded": len(results),
        "failed": len(errors)
    }


@router.post("/generate-script")
async def generate_script(request: ScriptGenerationRequest):
    """Generate installation script for basket items"""
    if not request.items:
        raise HTTPException(status_code=400, detail="Basket is empty")
    
    catalog = load_software_catalog()
    
    # Use provided platform or auto-detect
    if request.platform:
        script_generator.platform = request.platform
    else:
        script_generator.platform = platform_service.get_platform()
    
    script_content = script_generator.generate_script(request.items, catalog)
    
    # Determine file extension
    if script_generator.platform == "windows":
        extension = "ps1"
        mime_type = "text/plain"
    else:
        extension = "sh"
        mime_type = "text/x-shellscript"
    
    return {
        "script": script_content,
        "platform": script_generator.platform,
        "extension": extension,
        "mime_type": mime_type
    }


@router.delete("/clear")
async def clear_basket():
    """Clear all items from basket"""
    global basket_storage
    basket_storage = []
    return {"message": "Basket cleared", "basket_size": 0}
