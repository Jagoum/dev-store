import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { basketApi, BasketItem } from '../services/api';

export const useBasket = () => {
  const queryClient = useQueryClient();
  
  const { data: basketItems = [], refetch } = useQuery({
    queryKey: ['basket'],
    queryFn: () => basketApi.get(),
  });

  const addMutation = useMutation({
    mutationFn: basketApi.add,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['basket'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: basketApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['basket'] });
    },
  });

  const clearMutation = useMutation({
    mutationFn: basketApi.clear,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['basket'] });
    },
  });

  const installMutation = useMutation({
    mutationFn: ({ items, password }: { items: Array<{ software_id: string; version?: string; installation_method?: string }>, password?: string }) =>
      basketApi.install(items, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['basket'] });
      queryClient.invalidateQueries({ queryKey: ['software'] });
      queryClient.invalidateQueries({ queryKey: ['installed'] });
    },
  });

  const generateScriptMutation = useMutation({
    mutationFn: ({ items, platform }: { items: Array<{ software_id: string; version?: string; installation_method?: string }>, platform?: string }) =>
      basketApi.generateScript(items, platform),
  });

  return {
    items: basketItems,
    add: addMutation.mutate,
    remove: removeMutation.mutate,
    clear: clearMutation.mutate,
    install: installMutation.mutate,
    generateScript: generateScriptMutation.mutate,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isInstalling: installMutation.isPending,
    isGeneratingScript: generateScriptMutation.isPending,
    installResult: installMutation.data,
    scriptResult: generateScriptMutation.data,
    installError: installMutation.error,
    scriptError: generateScriptMutation.error,
  };
};
