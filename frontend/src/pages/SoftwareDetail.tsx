import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiDownload, FiShoppingCart, FiRefreshCw, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { useSoftware, useSoftwareVersions, useInstallSoftware, useUninstallSoftware } from '../hooks/useSoftware';
import { useBasket } from '../hooks/useBasket';
import { VersionSelector } from '../components/VersionSelector';
import { UninstallDialog } from '../components/UninstallDialog';
import { CategoryBackground } from '../components/CategoryBackground';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const SoftwareDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: software, isLoading } = useSoftware(id || '');
  const { data: versions = [] } = useSoftwareVersions(id || '');
  const installMutation = useInstallSoftware();
  const uninstallMutation = useUninstallSoftware();
  const { add } = useBasket();
  const [selectedVersion, setSelectedVersion] = useState<string>();
  const [password, setPassword] = useState('');
  const [showUninstallDialog, setShowUninstallDialog] = useState(false);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!software) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Software not found</div>
      </div>
    );
  }

  const handleInstall = () => {
    installMutation.mutate({
      software_id: software.id,
      version: selectedVersion || software.latest_version,
      password: password || undefined,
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
      version: selectedVersion || software.latest_version,
    });
  };

  const isInstalled = software.installed;
  const canUpdate = isInstalled && software.installed_info &&
    software.latest_version &&
    software.installed_info.version !== software.latest_version;

  return (
    <CategoryBackground category={software.category}>
      <div className="min-h-screen">
        <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <motion.button
              onClick={() => navigate('/')}
              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-2 font-medium"
              whileHover={{ x: -5 }}
            >
              <FiArrowLeft className="w-5 h-5" />
              Back to Store
            </motion.button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/50 p-8 border border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-start gap-6 mb-6">
              {software.icon_url && (
                <motion.img
                  src={software.icon_url}
                  alt={software.name}
                  className="w-24 h-24 rounded-lg object-cover shadow-md"
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ duration: 0.2 }}
                />
              )}
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {software.name}
                </h1>
                <div className="flex flex-wrap gap-2 mb-4">
                  <motion.span
                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-sm rounded-full font-medium"
                    whileHover={{ scale: 1.05 }}
                  >
                    {software.category}
                  </motion.span>
                  {software.latest_version && (
                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 text-sm rounded-full">
                      v{software.latest_version}
                    </span>
                  )}
                  {isInstalled && (
                    <motion.span
                      className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-sm rounded-full font-medium"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      Installed
                    </motion.span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-gray-700 dark:text-gray-300 mb-6 text-lg">{software.description}</p>

          {versions.length > 0 && (
            <div className="mb-6">
              <VersionSelector
                versions={versions}
                selectedVersion={selectedVersion}
                latestVersion={software.latest_version}
                onVersionChange={setSelectedVersion}
                disabled={isInstalled && !canUpdate}
              />
            </div>
          )}

            {!isInstalled && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sudo Password (optional, for installations requiring elevated privileges)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter sudo password if required"
                />
              </div>
            )}

            <div className="flex gap-3 mb-6">
              {!isInstalled ? (
                <>
                  <motion.button
                    onClick={handleInstall}
                    disabled={installMutation.isPending}
                    className="bg-indigo-600 dark:bg-indigo-500 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:bg-gray-400 transition-colors flex items-center gap-2 font-medium"
                    whileHover={{ scale: installMutation.isPending ? 1 : 1.02 }}
                    whileTap={{ scale: installMutation.isPending ? 1 : 0.98 }}
                  >
                    <FiDownload className="w-5 h-5" />
                    {installMutation.isPending ? 'Installing...' : 'Install'}
                  </motion.button>
                  <motion.button
                    onClick={handleAddToBasket}
                    className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center gap-2 font-medium"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FiShoppingCart className="w-5 h-5" />
                    Add to Basket
                  </motion.button>
                </>
              ) : (
                <>
                  {canUpdate && (
                    <motion.button
                      onClick={handleInstall}
                      disabled={installMutation.isPending}
                      className="bg-yellow-600 dark:bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-700 dark:hover:bg-yellow-600 disabled:bg-gray-400 transition-colors flex items-center gap-2 font-medium"
                      whileHover={{ scale: installMutation.isPending ? 1 : 1.02 }}
                      whileTap={{ scale: installMutation.isPending ? 1 : 0.98 }}
                    >
                      <FiRefreshCw className="w-5 h-5" />
                      {installMutation.isPending ? 'Updating...' : 'Update'}
                    </motion.button>
                  )}
                  <motion.button
                    onClick={handleUninstall}
                    disabled={uninstallMutation.isPending}
                    className="bg-red-600 dark:bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 disabled:bg-gray-400 transition-colors flex items-center gap-2 font-medium"
                    whileHover={{ scale: uninstallMutation.isPending ? 1 : 1.02 }}
                    whileTap={{ scale: uninstallMutation.isPending ? 1 : 0.98 }}
                  >
                    <FiTrash2 className="w-5 h-5" />
                    {uninstallMutation.isPending ? 'Uninstalling...' : 'Uninstall'}
                  </motion.button>
                </>
              )}
            </div>

            <div className="flex gap-4">
              {software.homepage_url && (
                <motion.a
                  href={software.homepage_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-2 font-medium"
                  whileHover={{ x: 5 }}
                >
                  Visit Homepage
                  <FiExternalLink className="w-4 h-4" />
                </motion.a>
              )}

              {software.github_repo && (
                <motion.a
                  href={`https://github.com/${software.github_repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-2 font-medium"
                  whileHover={{ x: 5 }}
                >
                  View on GitHub
                  <FiExternalLink className="w-4 h-4" />
                </motion.a>
              )}
            </div>
          </motion.div>
        </main>

        {showUninstallDialog && (
          <UninstallDialog
            software={software}
            onConfirm={confirmUninstall}
            onCancel={() => setShowUninstallDialog(false)}
          />
        )}
      </div>
    </CategoryBackground>
  );
};
