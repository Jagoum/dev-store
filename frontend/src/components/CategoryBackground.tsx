import React from 'react';

interface CategoryBackgroundProps {
  category: string;
  children: React.ReactNode;
}

const categoryGradients: Record<string, string> = {
  web_dev: 'from-blue-500/20 via-cyan-500/20 to-teal-500/20 dark:from-blue-600/10 dark:via-cyan-600/10 dark:to-teal-600/10',
  mobile_dev: 'from-purple-500/20 via-pink-500/20 to-rose-500/20 dark:from-purple-600/10 dark:via-pink-600/10 dark:to-rose-600/10',
  devops: 'from-orange-500/20 via-red-500/20 to-amber-500/20 dark:from-orange-600/10 dark:via-red-600/10 dark:to-amber-600/10',
  data_science: 'from-green-500/20 via-emerald-500/20 to-lime-500/20 dark:from-green-600/10 dark:via-emerald-600/10 dark:to-lime-600/10',
  game_dev: 'from-violet-500/20 via-fuchsia-500/20 to-purple-500/20 dark:from-violet-600/10 dark:via-fuchsia-600/10 dark:to-purple-600/10',
  desktop_dev: 'from-indigo-500/20 via-blue-500/20 to-cyan-500/20 dark:from-indigo-600/10 dark:via-blue-600/10 dark:to-cyan-600/10',
  tools: 'from-gray-500/20 via-slate-500/20 to-zinc-500/20 dark:from-gray-600/10 dark:via-slate-600/10 dark:to-zinc-600/10',
  other: 'from-gray-400/20 via-gray-500/20 to-gray-600/20 dark:from-gray-700/10 dark:via-gray-600/10 dark:to-gray-500/10',
};

export const CategoryBackground: React.FC<CategoryBackgroundProps> = ({
  category,
  children,
}) => {
  const gradient = categoryGradients[category] || categoryGradients.other;

  return (
    <div className="relative min-h-screen">
      {/* Animated gradient background */}
      <div
        className={`fixed inset-0 bg-gradient-to-br ${gradient} transition-all duration-500`}
      />
      
      {/* Pattern overlay */}
      <div className="fixed inset-0 opacity-5 dark:opacity-10">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>
      
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
