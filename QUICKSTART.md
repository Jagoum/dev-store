# Quick Start Guide

## Initial Setup

1. **Install Dependencies**
   ```bash
   npm run install:all
   ```

2. **Start Development Servers**

   In separate terminals:
   
   Terminal 1 - Backend:
   ```bash
   npm run dev:backend
   ```
   
   Terminal 2 - Frontend:
   ```bash
   npm run dev:frontend
   ```
   
   Terminal 3 - Electron (optional, for desktop app):
   ```bash
   npm run dev:electron
   ```

## Adding Software to Catalog

Edit `data/software.json` to add new software entries. Example:

```json
{
  "my-software": {
    "name": "My Software",
    "description": "Description here",
    "category": "web_dev",
    "homepage_url": "https://example.com",
    "github_repo": "owner/repo",
    "latest_version": "1.0.0",
    "tags": ["tag1", "tag2"],
    "linux_config": {
      "method": "package_manager",
      "package_name": "my-software"
    },
    "macos_config": {
      "method": "package_manager",
      "package_name": "my-software"
    },
    "windows_config": {
      "method": "package_manager",
      "package_name": "my-software"
    }
  }
}
```

## API Endpoints

- `GET /api/software` - List all software
- `GET /api/software/{id}` - Get software details
- `GET /api/software/{id}/versions` - Get available versions
- `POST /api/install` - Install software
- `DELETE /api/install/{id}` - Uninstall software
- `GET /api/install/installed` - List installed software
- `POST /api/basket/add` - Add to basket
- `GET /api/basket` - Get basket
- `POST /api/basket/install` - Install all in basket
- `POST /api/basket/generate-script` - Generate installation script

## Features Implemented

✅ Software catalog with categories
✅ Platform detection (Linux, macOS, Windows)
✅ Package manager integration
✅ GitHub version tracking
✅ Installation/uninstallation
✅ Basket system
✅ Script generation
✅ Version selection
✅ Search and filtering
