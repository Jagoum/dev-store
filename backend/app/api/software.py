from fastapi import APIRouter, HTTPException
from typing import List, Optional
import json
from pathlib import Path
from app.config.settings import settings
from app.models.software import Software, VersionInfo
from app.services.github import github_service
from app.services.installer import installer_service

router = APIRouter(prefix="/software", tags=["software"])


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


@router.get("", response_model=List[dict])
async def list_software(
    category: Optional[str] = None,
    search: Optional[str] = None
):
    """List all available software, optionally filtered by category or search term"""
    catalog = load_software_catalog()
    software_list = []
    
    for software_id, software_data in catalog.items():
        if category and software_data.get("category") != category:
            continue
        
        if search:
            search_lower = search.lower()
            name = software_data.get("name", "").lower()
            desc = software_data.get("description", "").lower()
            if search_lower not in name and search_lower not in desc:
                continue
        
        # Check installation status
        installed = installer_service.is_installed(software_id)
        installed_info = None
        if installed:
            installed_list = installer_service.get_installed_software(software_id)
            if installed_list:
                installed_info = {
                    "version": installed_list[0].version,
                    "installed_at": installed_list[0].installed_at.isoformat(),
                    "installation_method": installed_list[0].installation_method.value
                }
        
        software_data["id"] = software_id
        software_data["installed"] = installed
        software_data["installed_info"] = installed_info
        
        # Fetch latest version from GitHub if repo is specified
        if software_data.get("github_repo") and not software_data.get("latest_version"):
            try:
                latest = await github_service.get_latest_version(software_data["github_repo"])
                if latest:
                    software_data["latest_version"] = latest
            except Exception:
                pass
        
        software_list.append(software_data)
    
    return software_list


@router.get("/{software_id}", response_model=dict)
async def get_software(software_id: str):
    """Get detailed information about a specific software"""
    catalog = load_software_catalog()
    
    if software_id not in catalog:
        raise HTTPException(status_code=404, detail="Software not found")
    
    software_data = catalog[software_id]
    software_data["id"] = software_id
    
    # Check installation status
    installed = installer_service.is_installed(software_id)
    installed_info = None
    if installed:
        installed_list = installer_service.get_installed_software(software_id)
        if installed_list:
            installed_info = {
                "version": installed_list[0].version,
                "installed_at": installed_list[0].installed_at.isoformat(),
                "installation_method": installed_list[0].installation_method.value
            }
    
    software_data["installed"] = installed
    software_data["installed_info"] = installed_info
    
    # Fetch versions from GitHub if repo is specified
    if software_data.get("github_repo"):
        try:
            versions = await github_service.get_releases(software_data["github_repo"])
            software_data["versions"] = [
                {
                    "version": v.version,
                    "release_date": v.release_date.isoformat() if v.release_date else None,
                    "is_stable": v.is_stable,
                    "download_url": v.download_url
                }
                for v in versions
            ]
            if versions:
                software_data["latest_version"] = versions[0].version
        except Exception:
            pass
    
    return software_data


@router.get("/{software_id}/versions", response_model=List[dict])
async def get_software_versions(software_id: str):
    """Get available versions for a software"""
    catalog = load_software_catalog()
    
    if software_id not in catalog:
        raise HTTPException(status_code=404, detail="Software not found")
    
    software_data = catalog[software_id]
    versions = []
    
    # Fetch from GitHub if repo is specified
    if software_data.get("github_repo"):
        try:
            github_versions = await github_service.get_releases(software_data["github_repo"])
            versions = [
                {
                    "version": v.version,
                    "release_date": v.release_date.isoformat() if v.release_date else None,
                    "is_stable": v.is_stable,
                    "download_url": v.download_url
                }
                for v in github_versions
            ]
        except Exception:
            pass
    
    # Fallback to versions in catalog
    if not versions and software_data.get("versions"):
        versions = software_data["versions"]
    
    return versions
