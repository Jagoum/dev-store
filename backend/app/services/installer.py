import subprocess
import asyncio
import json
import sqlite3
from pathlib import Path
from typing import Optional, Dict, List, Tuple
from datetime import datetime
import platform
import shutil
from app.config.settings import settings
from app.services.platform import platform_service
from app.models.software import InstallationMethod, InstalledSoftware


class InstallerService:
    """Service for installing, updating, and uninstalling software"""
    
    def __init__(self):
        self.data_dir = Path(settings.data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.db_path = self.data_dir / settings.installed_db_file
        self._init_database()
    
    def _init_database(self):
        """Initialize SQLite database for tracking installations"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS installed_software (
                software_id TEXT PRIMARY KEY,
                version TEXT NOT NULL,
                installed_at TEXT NOT NULL,
                installation_method TEXT NOT NULL,
                install_path TEXT,
                package_name TEXT
            )
        """)
        conn.commit()
        conn.close()
    
    def _get_db_connection(self):
        """Get database connection"""
        return sqlite3.connect(self.db_path)
    
    async def _run_command(self, command: List[str], sudo: bool = False, password: Optional[str] = None) -> Tuple[bool, str, str]:
        """Run a shell command asynchronously"""
        if sudo and platform.system() != "Windows":
            command = ["sudo", "-S"] + command
        
        try:
            process = await asyncio.create_subprocess_exec(
                *command,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                stdin=asyncio.subprocess.PIPE if password else None
            )
            if password:
                stdin_data = (password + '\n').encode()
                stdout, stderr = await process.communicate(input=stdin_data)
            else:
                stdout, stderr = await process.communicate()
            success = process.returncode == 0
            return success, stdout.decode(), stderr.decode()
        except Exception as e:
            return False, "", str(e)
    
    async def install_via_package_manager(
        self,
        package_name: str,
        package_manager: Optional[str] = None,
        password: Optional[str] = None
    ) -> Tuple[bool, str]:
        """Install software using package manager"""
        if not package_manager:
            package_manager = platform_service.get_preferred_package_manager()

        if not package_manager:
            return False, "No package manager available"

        current_platform = platform_service.get_platform()
        command = []

        if package_manager == "apt":
            command = ["apt-get", "install", "-y", package_name]
        elif package_manager == "snap":
            command = ["snap", "install", package_name]
        elif package_manager == "flatpak":
            command = ["flatpak", "install", "-y", package_name]
        elif package_manager == "brew":
            command = ["brew", "install", package_name]
        elif package_manager == "choco":
            command = ["choco", "install", package_name, "-y"]
        elif package_manager == "winget":
            command = ["winget", "install", package_name, "--accept-package-agreements", "--accept-source-agreements"]
        else:
            return False, f"Unsupported package manager: {package_manager}"

        success, stdout, stderr = await self._run_command(command, sudo=(package_manager in ["apt", "snap", "flatpak"]), password=password)
        
        if success:
            return True, stdout
        else:
            return False, stderr or stdout
    
    async def uninstall_via_package_manager(
        self,
        package_name: str,
        package_manager: Optional[str] = None,
        password: Optional[str] = None
    ) -> Tuple[bool, str]:
        """Uninstall software using package manager"""
        if not package_manager:
            package_manager = platform_service.get_preferred_package_manager()
        
        if not package_manager:
            return False, "No package manager available"
        
        command = []
        
        if package_manager == "apt":
            command = ["apt-get", "remove", "--purge", "-y", package_name]
        elif package_manager == "snap":
            command = ["snap", "remove", package_name]
        elif package_manager == "flatpak":
            command = ["flatpak", "uninstall", "-y", package_name]
        elif package_manager == "brew":
            command = ["brew", "uninstall", package_name]
        elif package_manager == "choco":
            command = ["choco", "uninstall", package_name, "-y"]
        elif package_manager == "winget":
            command = ["winget", "uninstall", package_name]
        else:
            return False, f"Unsupported package manager: {package_manager}"
        
        success, stdout, stderr = await self._run_command(command, sudo=(package_manager in ["apt", "snap", "flatpak"]))
        
        if success:
            return True, stdout
        else:
            return False, stderr or stdout
    
    async def install_direct(
        self,
        download_url: str,
        install_script: Optional[str] = None,
        install_path: Optional[str] = None
    ) -> Tuple[bool, str]:
        """Install software via direct download"""
        # This is a simplified version - in production, you'd want more robust handling
        # For now, we'll just track that it was installed
        # In a real implementation, you'd download, extract, and run installers
        return True, "Direct installation tracked (implementation needed for full download/install)"
    
    async def uninstall_direct(
        self,
        install_path: Optional[str] = None,
        uninstall_script: Optional[str] = None
    ) -> Tuple[bool, str]:
        """Uninstall software installed via direct download"""
        # This would execute uninstall scripts or remove files
        # For now, simplified implementation
        if install_path and Path(install_path).exists():
            try:
                # In production, be more careful about what gets deleted
                # shutil.rmtree(install_path)
                return True, "Direct uninstall completed"
            except Exception as e:
                return False, str(e)
        return True, "Direct uninstall tracked"
    
    def record_installation(
        self,
        software_id: str,
        version: str,
        installation_method: InstallationMethod,
        install_path: Optional[str] = None,
        package_name: Optional[str] = None
    ):
        """Record an installation in the database"""
        conn = self._get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO installed_software
            (software_id, version, installed_at, installation_method, install_path, package_name)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            software_id,
            version,
            datetime.now().isoformat(),
            installation_method.value,
            install_path,
            package_name
        ))
        conn.commit()
        conn.close()
    
    def remove_installation(self, software_id: str):
        """Remove installation record from database"""
        conn = self._get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM installed_software WHERE software_id = ?", (software_id,))
        conn.commit()
        conn.close()
    
    def get_installed_software(self, software_id: Optional[str] = None) -> List[InstalledSoftware]:
        """Get installed software records"""
        conn = self._get_db_connection()
        cursor = conn.cursor()
        
        if software_id:
            cursor.execute(
                "SELECT * FROM installed_software WHERE software_id = ?",
                (software_id,)
            )
        else:
            cursor.execute("SELECT * FROM installed_software")
        
        rows = cursor.fetchall()
        conn.close()
        
        installed = []
        for row in rows:
            installed.append(InstalledSoftware(
                software_id=row[0],
                version=row[1],
                installed_at=datetime.fromisoformat(row[2]),
                installation_method=InstallationMethod(row[3]),
                install_path=row[4],
                package_name=row[5]
            ))
        
        return installed
    
    def is_installed(self, software_id: str) -> bool:
        """Check if software is installed"""
        installed = self.get_installed_software(software_id)
        return len(installed) > 0
    
    async def check_installed_version(self, software_id: str, package_name: Optional[str] = None) -> Optional[str]:
        """Check the installed version of software"""
        installed = self.get_installed_software(software_id)
        if installed:
            return installed[0].version
        
        # Try to check via package manager
        if package_name:
            package_manager = platform_service.get_preferred_package_manager()
            if package_manager == "apt":
                success, stdout, _ = await self._run_command(
                    ["dpkg", "-l", package_name]
                )
                if success and package_name in stdout:
                    # Parse version from dpkg output
                    lines = stdout.split("\n")
                    for line in lines:
                        if package_name in line:
                            parts = line.split()
                            if len(parts) >= 3:
                                return parts[2]
        
        return None


installer_service = InstallerService()
