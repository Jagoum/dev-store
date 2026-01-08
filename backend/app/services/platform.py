import platform
import subprocess
import shutil
from typing import List, Optional, Dict
from pathlib import Path


class PlatformService:
    """Service for platform detection and package manager availability"""
    
    @staticmethod
    def get_platform() -> str:
        """Get the current operating system platform"""
        system = platform.system().lower()
        if system == "linux":
            return "linux"
        elif system == "darwin":
            return "macos"
        elif system == "windows":
            return "windows"
        return "unknown"
    
    @staticmethod
    def get_architecture() -> str:
        """Get the system architecture"""
        return platform.machine()
    
    @staticmethod
    def is_command_available(command: str) -> bool:
        """Check if a command is available in PATH"""
        return shutil.which(command) is not None
    
    def get_available_package_managers(self) -> List[str]:
        """Get list of available package managers on the current platform"""
        managers = []
        current_platform = self.get_platform()
        
        if current_platform == "linux":
            if self.is_command_available("apt-get"):
                managers.append("apt")
            if self.is_command_available("snap"):
                managers.append("snap")
            if self.is_command_available("flatpak"):
                managers.append("flatpak")
            if self.is_command_available("yum"):
                managers.append("yum")
            if self.is_command_available("dnf"):
                managers.append("dnf")
        
        elif current_platform == "macos":
            if self.is_command_available("brew"):
                managers.append("brew")
            if self.is_command_available("mas"):
                managers.append("mas")
        
        elif current_platform == "windows":
            if self.is_command_available("choco"):
                managers.append("choco")
            if self.is_command_available("winget"):
                managers.append("winget")
        
        return managers
    
    def get_preferred_package_manager(self) -> Optional[str]:
        """Get the preferred package manager for the current platform"""
        managers = self.get_available_package_managers()
        if not managers:
            return None
        
        current_platform = self.get_platform()
        
        # Priority order
        if current_platform == "linux":
            priority = ["apt", "dnf", "yum", "snap", "flatpak"]
        elif current_platform == "macos":
            priority = ["brew", "mas"]
        elif current_platform == "windows":
            priority = ["winget", "choco"]
        else:
            return managers[0] if managers else None
        
        for pm in priority:
            if pm in managers:
                return pm
        
        return managers[0]
    
    def get_system_info(self) -> Dict:
        """Get comprehensive system information"""
        return {
            "platform": self.get_platform(),
            "architecture": self.get_architecture(),
            "system": platform.system(),
            "release": platform.release(),
            "version": platform.version(),
            "machine": platform.machine(),
            "processor": platform.processor(),
            "available_package_managers": self.get_available_package_managers(),
            "preferred_package_manager": self.get_preferred_package_manager(),
        }


platform_service = PlatformService()
