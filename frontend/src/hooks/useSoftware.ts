import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { softwareApi, installApi, Software, InstallRequest } from '../services/api';

export const useSoftwareList = (category?: string, search?: string) => {
  return useQuery({
    queryKey: ['software', 'list', category, search],
    queryFn: () => softwareApi.list(category, search),
  });
};

export const useSoftware = (id: string) => {
  return useQuery({
    queryKey: ['software', id],
    queryFn: () => softwareApi.get(id),
    enabled: !!id,
  });
};

export const useSoftwareVersions = (id: string) => {
  return useQuery({
    queryKey: ['software', id, 'versions'],
    queryFn: () => softwareApi.getVersions(id),
    enabled: !!id,
  });
};

export const useInstallSoftware = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: InstallRequest) => installApi.install(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['software'] });
      queryClient.invalidateQueries({ queryKey: ['installed'] });
    },
  });
};

export const useUninstallSoftware = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (softwareId: string) => installApi.uninstall(softwareId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['software'] });
      queryClient.invalidateQueries({ queryKey: ['installed'] });
    },
  });
};

export const useInstalledSoftware = () => {
  return useQuery({
    queryKey: ['installed'],
    queryFn: () => installApi.listInstalled(),
  });
};
