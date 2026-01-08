/// <reference types="vite/client" />

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Software {
  id: string;
  name: string;
  description: string;
  category: string;
  icon_url?: string;
  homepage_url?: string;
  github_repo?: string;
  latest_version?: string;
  versions?: VersionInfo[];
  installed?: boolean;
  installed_info?: InstalledInfo;
  tags?: string[];
}

export interface VersionInfo {
  version: string;
  release_date?: string;
  is_stable: boolean;
  download_url?: string;
}

export interface InstalledInfo {
  version: string;
  installed_at: string;
  installation_method: string;
}

export interface BasketItem {
  software_id: string;
  name: string;
  version: string;
  installation_method?: string;
  description: string;
  category: string;
}

export interface InstallRequest {
  software_id: string;
  version?: string;
  installation_method?: string;
  password?: string;
}

// Software API
export const softwareApi = {
  list: async (category?: string, search?: string): Promise<Software[]> => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    
    const response = await api.get(`/software?${params.toString()}`);
    return response.data;
  },

  get: async (id: string): Promise<Software> => {
    const response = await api.get(`/software/${id}`);
    return response.data;
  },

  getVersions: async (id: string): Promise<VersionInfo[]> => {
    const response = await api.get(`/software/${id}/versions`);
    return response.data;
  },
};

// Install API
export const installApi = {
  install: async (request: InstallRequest) => {
    const response = await api.post('/install', { ...request });
    return response.data;
  },

  uninstall: async (softwareId: string) => {
    const response = await api.delete(`/install/${softwareId}`, {
      data: { confirm: true },
    });
    return response.data;
  },

  listInstalled: async () => {
    const response = await api.get('/install/installed');
    return response.data;
  },

  getInstalled: async (softwareId: string) => {
    const response = await api.get(`/install/installed/${softwareId}`);
    return response.data;
  },
};

// Basket API
export const basketApi = {
  add: async (item: { software_id: string; version?: string; installation_method?: string }) => {
    const response = await api.post('/basket/add', item);
    return response.data;
  },

  remove: async (softwareId: string) => {
    const response = await api.delete(`/basket/remove/${softwareId}`);
    return response.data;
  },

  get: async (): Promise<BasketItem[]> => {
    const response = await api.get('/basket');
    return response.data;
  },

  install: async (items: Array<{ software_id: string; version?: string; installation_method?: string }>, password?: string) => {
    const response = await api.post('/basket/install', { items, password });
    return response.data;
  },

  generateScript: async (items: Array<{ software_id: string; version?: string; installation_method?: string }>, platform?: string) => {
    const response = await api.post('/basket/generate-script', { items, platform });
    return response.data;
  },

  clear: async () => {
    const response = await api.delete('/basket/clear');
    return response.data;
  },
};
