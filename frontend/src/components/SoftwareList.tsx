import React from 'react';
import { motion } from 'framer-motion';
import { Software } from '../services/api';
import { SoftwareCard } from './SoftwareCard';
import { LoadingSpinner } from './LoadingSpinner';
import { FiSearch } from 'react-icons/fi';

interface SoftwareListProps {
  software: Software[];
  isLoading?: boolean;
}

export const SoftwareList: React.FC<SoftwareListProps> = ({ software, isLoading }) => {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (software.length === 0) {
    return (
      <motion.div
        className="flex flex-col justify-center items-center h-64"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <FiSearch className="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-lg">No software found</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Try adjusting your search or filters</p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {software.map((item, index) => (
        <SoftwareCard key={item.id} software={item} index={index} />
      ))}
    </div>
  );
};
