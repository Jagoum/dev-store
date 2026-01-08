import React from 'react';
import { VersionInfo } from '../services/api';

interface VersionSelectorProps {
  versions: VersionInfo[];
  selectedVersion?: string;
  latestVersion?: string;
  onVersionChange: (version: string) => void;
  disabled?: boolean;
}

export const VersionSelector: React.FC<VersionSelectorProps> = ({
  versions,
  selectedVersion,
  latestVersion,
  onVersionChange,
  disabled = false,
}) => {
  const displayVersions = versions.length > 0 ? versions : [
    { version: latestVersion || 'latest', is_stable: true }
  ];

  return (
    <div className="mb-4">
      <label htmlFor="version" className="block text-sm font-medium text-gray-700 mb-1">
        Version
      </label>
      <select
        id="version"
        value={selectedVersion || latestVersion || 'latest'}
        onChange={(e) => onVersionChange(e.target.value)}
        disabled={disabled}
        className="block w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 sm:text-sm p-3 border bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 disabled:bg-gray-100 dark:disabled:bg-gray-700 transition-all"
      >
        {displayVersions.map((v) => (
          <option key={v.version} value={v.version}>
            {v.version} {v.is_stable ? '' : '(pre-release)'}
          </option>
        ))}
      </select>
    </div>
  );
};
