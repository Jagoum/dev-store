import React from 'react';
import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { BasketItem as BasketItemType } from '../services/api';

interface BasketItemProps {
  item: BasketItemType;
  onRemove: (softwareId: string) => void;
  index?: number;
}

export const BasketItem: React.FC<BasketItemProps> = ({ item, onRemove, index = 0 }) => {
  return (
    <motion.div
      className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 flex items-center justify-between border border-gray-200 dark:border-gray-600"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      whileHover={{ scale: 1.02, backgroundColor: 'rgba(99, 102, 241, 0.1)' }}
    >
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100">{item.name}</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
        <div className="mt-2 flex gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">Version: {item.version}</span>
          {item.installation_method && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Method: {item.installation_method}
            </span>
          )}
        </div>
      </div>
      <motion.button
        onClick={() => onRemove(item.software_id)}
        className="ml-4 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors p-1"
        title="Remove from basket"
        whileHover={{ scale: 1.2, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
      >
        <FiX className="w-5 h-5" />
      </motion.button>
    </motion.div>
  );
};
