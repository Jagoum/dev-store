from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Literal
from datetime import datetime
from enum import Enum


class InstallationMethod(str, Enum):
    PACKAGE_MANAGER = "package_manager"
    DIRECT = "direct"


class SoftwareCategory(str, Enum):
    WEB_DEV = "web_dev"
    MOBILE_DEV = "mobile_dev"
    DEVOPS = "devops"
    DATA_SCIENCE = "data_science"
    GAME_DEV = "game_dev"
    DESKTOP_DEV = "desktop_dev"
    TOOLS = "tools"
    OTHER = "other"


class VersionInfo(BaseModel):
    version: str
    release_date: Optional[datetime] = None
    is_stable: bool = True
    download_url: Optional[str] = None
    checksum: Optional[str] = None


class InstallationConfig(BaseModel):
    package_name: Optional[str] = None  # For package managers
    download_url: Optional[str] = None  # For direct downloads
    install_script: Optional[str] = None
    uninstall_script: Optional[str] = None
    install_path: Optional[str] = None
    method: InstallationMethod = InstallationMethod.PACKAGE_MANAGER


class Software(BaseModel):
    id: str
    name: str
    description: str
    category: SoftwareCategory
    icon_url: Optional[str] = None
    homepage_url: Optional[str] = None
    github_repo: Optional[str] = None  # Format: "owner/repo"
    
    # Installation configuration per platform
    linux_config: Optional[InstallationConfig] = None
    macos_config: Optional[InstallationConfig] = None
    windows_config: Optional[InstallationConfig] = None
    
    # Version information
    versions: List[VersionInfo] = []
    latest_version: Optional[str] = None
    
    # Metadata
    tags: List[str] = []
    dependencies: List[str] = []  # IDs of other software
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)


class InstalledSoftware(BaseModel):
    software_id: str
    version: str
    installed_at: datetime
    installation_method: InstallationMethod
    install_path: Optional[str] = None
    package_name: Optional[str] = None


class BasketItem(BaseModel):
    software_id: str
    version: Optional[str] = None  # None means latest
    installation_method: Optional[InstallationMethod] = None


class InstallRequest(BaseModel):
    software_id: str
    version: Optional[str] = None
    installation_method: Optional[InstallationMethod] = None
    password: Optional[str] = None


class UninstallRequest(BaseModel):
    software_id: str
    confirm: bool = False


class BatchInstallRequest(BaseModel):
    items: List[BasketItem]
    password: Optional[str] = None


class ScriptGenerationRequest(BaseModel):
    items: List[BasketItem]
    platform: Optional[str] = None  # Auto-detect if not provided
