import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart, FiTrash2, FiDownload, FiFileText, FiCopy } from 'react-icons/fi';
import { useBasket } from '../hooks/useBasket';
import { BasketItem } from './BasketItem';

export const Basket: React.FC = () => {
  const {
    items,
    remove,
    clear,
    install,
    generateScript,
    isInstalling,
    isGeneratingScript,
    installResult,
    scriptResult,
  } = useBasket();
  const [showScriptDialog, setShowScriptDialog] = useState(false);
  const [password, setPassword] = useState('');

  const handleInstall = () => {
    const basketItems = items.map((item) => ({
      software_id: item.software_id,
      version: item.version === 'latest' ? undefined : item.version,
    }));
    install({ items: basketItems, password });
  };

  const handleGenerateScript = () => {
    const basketItems = items.map((item) => ({
      software_id: item.software_id,
      version: item.version === 'latest' ? undefined : item.version,
    }));
    generateScript({ items: basketItems });
    setShowScriptDialog(true);
  };

  const handleDownloadScript = () => {
    if (!scriptResult) return;

    const extension = scriptResult.extension;
    const filename = `install-dev-tools.${extension}`;
    const blob = new Blob([scriptResult.script], {
      type: scriptResult.mime_type,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowScriptDialog(false);
  };

  const handleCopyScript = () => {
    if (!scriptResult) return;
    navigator.clipboard.writeText(scriptResult.script);
    // You could add a toast notification here
  };

  if (items.length === 0) {
    return (
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/50 p-6 border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <FiShoppingCart className="w-5 h-5" />
          Basket
        </h2>
        <div className="flex flex-col items-center justify-center py-8">
          <FiShoppingCart className="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Your basket is empty</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/50 p-6 border border-gray-200 dark:border-gray-700"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <FiShoppingCart className="w-5 h-5" />
          Basket ({items.length})
        </h2>
        <motion.button
          onClick={() => clear()}
          className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors flex items-center gap-1"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiTrash2 className="w-4 h-4" />
          Clear All
        </motion.button>
      </div>

      <div className="mb-4 space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {items.map((item, index) => (
            <BasketItem key={item.software_id} item={item} onRemove={remove} index={index} />
          ))}
        </AnimatePresence>
      </div>

      {installResult && (
        <motion.div
          className={`mb-4 p-4 rounded-lg ${
            installResult.success
              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
              : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
          }`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="font-semibold">
            {installResult.success ? 'Installation Complete' : 'Installation Failed'}
          </p>
          <p className="text-sm">
            {installResult.succeeded} succeeded, {installResult.failed} failed
          </p>
        </motion.div>
      )}

      <div className="mb-4">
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

      <div className="flex gap-3">
        <motion.button
          onClick={handleInstall}
          disabled={isInstalling}
          className="flex-1 bg-indigo-600 dark:bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2 font-medium"
          whileHover={{ scale: isInstalling ? 1 : 1.02 }}
          whileTap={{ scale: isInstalling ? 1 : 0.98 }}
        >
          <FiDownload className="w-4 h-4" />
          {isInstalling ? 'Installing...' : 'Install All'}
        </motion.button>
        <motion.button
          onClick={handleGenerateScript}
          disabled={isGeneratingScript}
          className="flex-1 bg-gray-600 dark:bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2 font-medium"
          whileHover={{ scale: isGeneratingScript ? 1 : 1.02 }}
          whileTap={{ scale: isGeneratingScript ? 1 : 0.98 }}
        >
          <FiFileText className="w-4 h-4" />
          {isGeneratingScript ? 'Generating...' : 'Generate Script'}
        </motion.button>
      </div>

      <AnimatePresence>
        {showScriptDialog && scriptResult && (
          <motion.div
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowScriptDialog(false)}
          >
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-2xl w-full mx-4 border border-gray-200 dark:border-gray-700"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
                Installation Script Generated
              </h3>
              <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-lg overflow-auto max-h-96 text-sm mb-4 text-gray-800 dark:text-gray-200">
                {scriptResult.script}
              </pre>
              <div className="flex gap-3 justify-end">
                <motion.button
                  onClick={() => setShowScriptDialog(false)}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Close
                </motion.button>
                <motion.button
                  onClick={handleDownloadScript}
                  className="px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Download Script
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
