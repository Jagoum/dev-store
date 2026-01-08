import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart } from 'react-icons/fi';
import { useSoftwareList } from '../hooks/useSoftware';
import { CategoryFilter } from '../components/CategoryFilter';
import { SoftwareList } from '../components/SoftwareList';
import { Basket } from '../components/Basket';
import { ThemeToggle } from '../components/ThemeToggle';
import { CategoryBackground } from '../components/CategoryBackground';
import { useBasket } from '../hooks/useBasket';

export const Home: React.FC = () => {
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [showBasket, setShowBasket] = useState(false);
  const { data: software = [], isLoading } = useSoftwareList(category || undefined, search || undefined);
  const { items: basketItems } = useBasket();

  return (
    <CategoryBackground category={category || 'other'}>
      <div className="min-h-screen">
        <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <motion.h1
                className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                Developer Store
              </motion.h1>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <motion.button
                  onClick={() => setShowBasket(!showBasket)}
                  className="relative bg-indigo-600 dark:bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiShoppingCart className="w-5 h-5" />
                  <span>Basket</span>
                  {basketItems.length > 0 && (
                    <motion.span
                      className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      {basketItems.length}
                    </motion.span>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <motion.div
              className={showBasket ? 'lg:col-span-3' : 'lg:col-span-4'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <motion.input
                  type="text"
                  placeholder="Search software..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 sm:text-sm p-3 border bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 mb-4 transition-all"
                  whileFocus={{ scale: 1.01 }}
                />
                <CategoryFilter
                  selectedCategory={category}
                  onCategoryChange={setCategory}
                />
              </div>
              <SoftwareList software={software} isLoading={isLoading} />
            </motion.div>

            <AnimatePresence>
              {showBasket && (
                <motion.div
                  className="lg:col-span-1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Basket />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </CategoryBackground>
  );
};
