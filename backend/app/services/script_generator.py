from typing import List
from datetime import datetime
from app.services.platform import platform_service
from app.models.software import BasketItem, InstallationMethod
from app.config.settings import settings
import json


class ScriptGenerator:
    """Service for generating installation scripts"""
    
    def __init__(self):
        self.platform = platform_service.get_platform()
        self.package_manager = platform_service.get_preferred_package_manager()
    
    def generate_script(
        self,
        items: List[BasketItem],
        software_catalog: dict
    ) -> str:
        """Generate platform-specific installation script"""
        if self.platform == "windows":
            return self._generate_powershell_script(items, software_catalog)
        else:
            return self._generate_bash_script(items, software_catalog)
    
    def _generate_bash_script(
        self,
        items: List[BasketItem],
        software_catalog: dict
    ) -> str:
        """Generate bash/zsh installation script"""
        script = "#!/bin/bash\n"
        script += "# Developer Store Installation Script\n"
        script += f"# Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n"
        script += f"# Platform: {self.platform.capitalize()}\n"
        script += f"# Package Manager: {self.package_manager or 'N/A'}\n\n"
        script += "set -e  # Exit on error\n\n"
        
        script += "echo 'Starting installation process...'\n"
        script += "echo ''\n\n"
        
        for item in items:
            software = software_catalog.get(item.software_id)
            if not software:
                continue
            
            # Get platform-specific config
            config = None
            if self.platform == "linux" and software.get("linux_config"):
                config = software["linux_config"]
            elif self.platform == "macos" and software.get("macos_config"):
                config = software["macos_config"]
            
            if not config:
                continue
            
            version = item.version or software.get("latest_version", "latest")
            software_name = software.get("name", item.software_id)
            
            script += f"echo 'Installing {software_name} v{version}...'\n"
            
            if config.get("method") == "package_manager" and config.get("package_name"):
                package_name = config["package_name"]
                
                if self.package_manager == "apt":
                    script += f"sudo apt-get update\n"
                    script += f"sudo apt-get install -y {package_name}\n"
                elif self.package_manager == "snap":
                    script += f"sudo snap install {package_name}\n"
                elif self.package_manager == "flatpak":
                    script += f"flatpak install -y {package_name}\n"
                elif self.package_manager == "brew":
                    script += f"brew install {package_name}\n"
                else:
                    script += f"# Install {package_name} using {self.package_manager}\n"
                    script += f"# Command not specified for this package manager\n"
            
            elif config.get("method") == "direct" and config.get("download_url"):
                download_url = config["download_url"]
                script += f"# Direct download from: {download_url}\n"
                script += f"# curl -L {download_url} -o /tmp/{item.software_id}.tar.gz\n"
                script += f"# Extract and install manually\n"
            
            script += f"echo '{software_name} installation completed.'\n"
            script += "echo ''\n\n"
        
        script += "echo 'All installations completed successfully!'\n"
        return script
    
    def _generate_powershell_script(
        self,
        items: List[BasketItem],
        software_catalog: dict
    ) -> str:
        """Generate PowerShell installation script"""
        script = "# Developer Store Installation Script\n"
        script += f"# Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n"
        script += f"# Platform: Windows\n"
        script += f"# Package Manager: {self.package_manager or 'N/A'}\n\n"
        
        script += "$ErrorActionPreference = 'Stop'\n\n"
        script += "Write-Host 'Starting installation process...' -ForegroundColor Green\n"
        script += "Write-Host ''\n\n"
        
        for item in items:
            software = software_catalog.get(item.software_id)
            if not software:
                continue
            
            config = software.get("windows_config")
            if not config:
                continue
            
            version = item.version or software.get("latest_version", "latest")
            software_name = software.get("name", item.software_id)
            
            script += f"Write-Host 'Installing {software_name} v{version}...' -ForegroundColor Cyan\n"
            
            if config.get("method") == "package_manager" and config.get("package_name"):
                package_name = config["package_name"]
                
                if self.package_manager == "choco":
                    script += f"choco install {package_name} -y\n"
                elif self.package_manager == "winget":
                    script += f"winget install {package_name} --accept-package-agreements --accept-source-agreements\n"
                else:
                    script += f"# Install {package_name} using {self.package_manager}\n"
            
            elif config.get("method") == "direct" and config.get("download_url"):
                download_url = config["download_url"]
                script += f"# Direct download from: {download_url}\n"
                script += f"# Invoke-WebRequest -Uri {download_url} -OutFile $env:TEMP\\{item.software_id}.exe\n"
                script += f"# Start-Process -FilePath $env:TEMP\\{item.software_id}.exe -Wait\n"
            
            script += f"Write-Host '{software_name} installation completed.' -ForegroundColor Green\n"
            script += "Write-Host ''\n\n"
        
        script += "Write-Host 'All installations completed successfully!' -ForegroundColor Green\n"
        return script


script_generator = ScriptGenerator()
