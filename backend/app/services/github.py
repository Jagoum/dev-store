import httpx
import asyncio
from typing import List, Optional, Dict
from datetime import datetime
from pathlib import Path
import json
import aiofiles
from app.config.settings import settings
from app.models.software import VersionInfo


class GitHubService:
    """Service for interacting with GitHub API to fetch release information"""
    
    def __init__(self):
        self.base_url = settings.github_api_url
        self.token = settings.github_token
        self.cache_dir = Path(settings.data_dir) / settings.cache_dir
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.cache_ttl = 3600  # 1 hour
    
    def _get_cache_path(self, repo: str) -> Path:
        """Get cache file path for a repository"""
        safe_repo = repo.replace("/", "_")
        return self.cache_dir / f"{safe_repo}_releases.json"
    
    async def _load_cache(self, repo: str) -> Optional[List[Dict]]:
        """Load cached releases if available and not expired"""
        cache_path = self._get_cache_path(repo)
        if not cache_path.exists():
            return None
        
        try:
            async with aiofiles.open(cache_path, "r") as f:
                data = json.loads(await f.read())
                cache_time = datetime.fromisoformat(data.get("cached_at", ""))
                if (datetime.now() - cache_time).total_seconds() > self.cache_ttl:
                    return None
                return data.get("releases", [])
        except Exception:
            return None
    
    async def _save_cache(self, repo: str, releases: List[Dict]):
        """Save releases to cache"""
        cache_path = self._get_cache_path(repo)
        data = {
            "cached_at": datetime.now().isoformat(),
            "releases": releases
        }
        try:
            async with aiofiles.open(cache_path, "w") as f:
                await f.write(json.dumps(data, indent=2))
        except Exception:
            pass  # Cache failures shouldn't break the app
    
    async def _fetch_releases(self, repo: str) -> List[Dict]:
        """Fetch releases from GitHub API"""
        headers = {}
        if self.token:
            headers["Authorization"] = f"token {self.token}"
        
        url = f"{self.base_url}/repos/{repo}/releases"
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                response = await client.get(url, headers=headers)
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError:
                return []
    
    def _parse_version(self, tag_name: str) -> str:
        """Parse version from tag name (remove 'v' prefix if present)"""
        return tag_name.lstrip("v")
    
    def _is_stable_release(self, release: Dict) -> bool:
        """Determine if a release is stable (not prerelease)"""
        return not release.get("prerelease", False) and not release.get("draft", False)
    
    async def get_releases(self, repo: str, include_prereleases: bool = False) -> List[VersionInfo]:
        """Get releases for a GitHub repository"""
        # Try cache first
        cached = await self._load_cache(repo)
        if cached:
            releases_data = cached
        else:
            releases_data = await self._fetch_releases(repo)
            if releases_data:
                await self._save_cache(repo, releases_data)
        
        versions = []
        for release in releases_data:
            if not include_prereleases and not self._is_stable_release(release):
                continue
            
            version_str = self._parse_version(release.get("tag_name", ""))
            if not version_str:
                continue
            
            # Find download URL (prefer assets)
            download_url = None
            assets = release.get("assets", [])
            if assets:
                # Prefer platform-specific assets
                download_url = assets[0].get("browser_download_url")
            else:
                # Fallback to source code archive
                download_url = release.get("tarball_url")
            
            try:
                published_at = datetime.fromisoformat(
                    release.get("published_at", "").replace("Z", "+00:00")
                )
            except Exception:
                published_at = None
            
            versions.append(VersionInfo(
                version=version_str,
                release_date=published_at,
                is_stable=self._is_stable_release(release),
                download_url=download_url
            ))
        
        # Sort by release date (newest first)
        versions.sort(key=lambda v: v.release_date or datetime.min, reverse=True)
        
        return versions
    
    async def get_latest_version(self, repo: str) -> Optional[str]:
        """Get the latest stable version for a repository"""
        versions = await self.get_releases(repo, include_prereleases=False)
        if versions:
            return versions[0].version
        return None


github_service = GitHubService()
