import React from 'react';
import { motion } from 'framer-motion';
import { FiFilter } from 'react-icons/fi';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'web_dev', label: 'Web Development' },
  { value: 'mobile_dev', label: 'Mobile Development' },
  { value: 'devops', label: 'DevOps' },
  { value: 'data_science', label: 'Data Science' },
  { value: 'game_dev', label: 'Game Development' },
  { value: 'desktop_dev', label: 'Desktop Development' },
  { value: 'tools', label: 'Tools' },
  { value: 'other', label: 'Other' },
];

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onCategoryChange,
}) => {
  return (
    <motion.div
      className="mb-6"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
        <FiFilter className="w-4 h-4" />
        Filter by Category
      </label>
      <motion.select
        id="category"
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="block w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 sm:text-sm p-3 border bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-all"
        whileFocus={{ scale: 1.01 }}
      >
        {categories.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </motion.select>
    </motion.div>
  );
};
