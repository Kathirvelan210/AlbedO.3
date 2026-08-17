import React from 'react';
import { Link } from 'react-router-dom';
import { IconMap } from './Icons';

export default function ToolCard({ tool }) {
  const { name, description, category, route, icon } = tool;
  
  // Resolve Lucide icon component dynamically from string
  const LucideIcon = IconMap[icon] || IconMap.HelpCircle;

  const categoryLabels = {
    developer: 'Developer',
    student: 'Student',
    utility: 'Utility',
    text: 'Text',
    color: 'Color',
    image: 'Image',
    file: 'File',
    career: 'Career'
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:border-blue-500 dark:hover:border-blue-500/80 hover:shadow-md hover:shadow-blue-500/5 transition-all duration-150 group">
      <div className="flex items-start gap-4 mb-3">
        <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-150">
          <LucideIcon className="w-5 h-5" />
        </div>
        <div>
          <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            {categoryLabels[category] || category}
          </span>
          <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mt-0.5">
            {name}
          </h3>
        </div>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-5 flex-grow">
        {description}
      </p>
      <div>
        <Link
          to={route}
          className="w-full btn-secondary text-xs py-2 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-650 dark:hover:text-white dark:hover:border-blue-650 hover:border-blue-600 transition-colors"
        >
          Open Tool
        </Link>
      </div>
    </div>
  );
}
