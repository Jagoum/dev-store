import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiDownload, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import { Software } from '../services/api';
import { useInstallSoftware, useUninstallSoftware } from '../hooks/useSoftware';
import { useBasket } from '../hooks/useBasket';
import { UninstallDialog } from './UninstallDialog';
import { AnimatedCard } from './AnimatedCard';

interface SoftwareCardProps {
  software: Software;
  index?: number;
}

export const SoftwareCard: React.FC<SoftwareCardProps> = ({ software, index = 0 }) => {
  const [showUninstallDialog, setShowUninstallDialog] = useState(false);
  const installMutation = useInstallSoftware();
  const uninstallMutation = useUninstallSoftware();
  const { add } = useBasket();

  const handleInstall = () => {
    installMutation.mutate({
      software_id: software.id,
      version: software.latest_version,
    });
  };

  const handleUninstall = () => {
    setShowUninstallDialog(true);
  };

  const confirmUninstall = () => {
    uninstallMutation.mutate(software.id);
    setShowUninstallDialog(false);
  };

  const handleAddToBasket = () => {
    add({
      software_id: software.id,
      version: software.latest_version,
    });
  };

  const isInstalled = software.installed;
  const canUpdate = isInstalled && software.installed_info && 
    software.latest_version && 
    software.installed_info.version !== software.latest_version;

  return (
    <>
      <AnimatedCard index={index}>
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/50 p-6 border border-gray-200 dark:border-gray-700"
          whileHover={{ y: -4, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {software.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{software.description}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                <motion.span
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs rounded-full font-medium"
                  whileHover={{ scale: 1.05 }}
                >
                  {software.category}
                </motion.span>
                {software.latest_version && (
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 text-xs rounded-full">
                    v{software.latest_version}
                  </span>
                )}
                {isInstalled && (
                  <motion.span
                    className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs rounded-full font-medium"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    Installed
                  </motion.span>
                )}
              </div>
            </div>
            {software.icon_url && (
              <motion.img
                src={software.icon_url}
                alt={software.name}
                className="w-16 h-16 rounded-lg object-cover shadow-md"
                whileHover={{ rotate: 5, scale: 1.1 }}
                transition={{ duration: 0.2 }}
              />
            )}
          </div>

          <div className="flex gap-2">
            {!isInstalled ? (
              <>
                <motion.button
                  onClick={handleInstall}
                  disabled={installMutation.isPending}
                  className="flex-1 bg-indigo-600 dark:bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-medium"
                  whileHover={{ scale: installMutation.isPending ? 1 : 1.02 }}
                  whileTap={{ scale: installMutation.isPending ? 1 : 0.98 }}
                >
                  <FiDownload className="w-4 h-4" />
                  {installMutation.isPending ? 'Installing...' : 'Install'}
                </motion.button>
                <motion.button
                  onClick={handleAddToBasket}
                  className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  title="Add to basket"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <FiShoppingCart className="w-5 h-5" />
                </motion.button>
              </>
            ) : (
              <>
                {canUpdate && (
                  <motion.button
                    onClick={handleInstall}
                    disabled={installMutation.isPending}
                    className="flex-1 bg-yellow-600 dark:bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 dark:hover:bg-yellow-600 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2 font-medium"
                    whileHover={{ scale: installMutation.isPending ? 1 : 1.02 }}
                    whileTap={{ scale: installMutation.isPending ? 1 : 0.98 }}
                  >
                    <FiRefreshCw className="w-4 h-4" />
                    {installMutation.isPending ? 'Updating...' : 'Update'}
                  </motion.button>
                )}
                <motion.button
                  onClick={handleUninstall}
                  disabled={uninstallMutation.isPending}
                  className="flex-1 bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2 font-medium"
                  whileHover={{ scale: uninstallMutation.isPending ? 1 : 1.02 }}
                  whileTap={{ scale: uninstallMutation.isPending ? 1 : 0.98 }}
                >
                  <FiTrash2 className="w-4 h-4" />
                  {uninstallMutation.isPending ? 'Uninstalling...' : 'Uninstall'}
                </motion.button>
              </>
            )}
          </div>
        </motion.div>
      </AnimatedCard>

      {showUninstallDialog && (
        <UninstallDialog
          software={software}
          onConfirm={confirmUninstall}
          onCancel={() => setShowUninstallDialog(false)}
        />
      )}
    </>
  );
};
