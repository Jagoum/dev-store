# Developer Store

A desktop application for developers to discover, download, and install software tools for their field. Built with Electron, React, and Python FastAPI.

## Features

- 🛍️ **Software Catalog**: Browse software by category (Web Dev, Mobile Dev, DevOps, Data Science, etc.)
- 📦 **Package Manager Integration**: Automatically uses system package managers (apt, brew, choco, etc.)
- 🔄 **Version Management**: Track and update software versions via GitHub integration
- 🛒 **Basket System**: Add multiple software to basket and install all at once
- 📜 **Script Generation**: Generate installation scripts for batch installations
- 🗑️ **Uninstall Support**: Remove installed software with proper cleanup
- 🌐 **Cross-Platform**: Supports Linux, macOS, and Windows

## Architecture

- **Backend**: Python FastAPI server
- **Frontend**: React + Vite + Tailwind CSS
- **Desktop**: Electron wrapper
- **Platform Detection**: Automatic OS and package manager detection

## Setup

### Prerequisites

- Python 3.9+
- Node.js 18+
- npm or yarn

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Or install individually:
```bash
# Backend
npm run install:backend

# Frontend
npm run install:frontend

# Electron
npm run install:electron
```

## Development

### Run Backend
```bash
npm run dev:backend
```
Backend runs on http://localhost:8000

### Run Frontend
```bash
npm run dev:frontend
```
Frontend runs on http://localhost:5173

### Run Electron App
```bash
npm run dev:electron
```

## Project Structure

```
dev-store/
├── backend/          # Python FastAPI backend
├── frontend/         # React frontend
├── electron/         # Electron main process
├── data/             # Software catalog and data
└── package.json      # Root package.json
```

## Software Catalog

Edit `data/software.json` to add or modify software entries. Each entry should include:
- Basic info (name, description, category)
- GitHub repository (optional, for version tracking)
- Platform-specific installation configs

## License

MIT
