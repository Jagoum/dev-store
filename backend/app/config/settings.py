from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    app_name: str = "Developer Store API"
    app_version: str = "0.1.0"
    api_prefix: str = "/api"
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    # GitHub API
    github_api_url: str = "https://api.github.com"
    github_token: Optional[str] = None
    github_rate_limit: int = 60  # requests per hour
    
    # Data paths
    data_dir: str = "../data"
    software_catalog_file: str = "software.json"
    installed_db_file: str = "installed.db"
    cache_dir: str = "cache"
    
    # Installation settings
    default_install_method: str = "package_manager"  # or "direct"
    allow_direct_downloads: bool = True
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
