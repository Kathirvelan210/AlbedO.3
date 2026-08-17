import React from 'react';

export default function AdSlot({ type = 'content' }) {
  // In development/V1, we render clean, styled placeholders that don't distract users.
  // If advertising is turned off or not configured, this could return null.
  const showPlaceholder = true;

  if (!showPlaceholder) return null;

  const typeStyles = {
    top: "w-full max-w-4xl mx-auto h-[90px] mb-6",
    content: "w-full my-6 min-h-[100px] max-w-3xl mx-auto",
    sidebar: "w-full sticky top-24 min-h-[250px] max-w-[300px]",
    bottom: "w-full max-w-4xl mx-auto h-[90px] mt-8"
  };

  return (
    <div className={`ad-slot-container ${typeStyles[type] || typeStyles.content} flex items-center justify-center`}>
      <div className="w-full h-full flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-gray-300 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30 text-gray-400 dark:text-gray-600 transition-colors duration-150">
        <span className="text-[10px] uppercase font-mono tracking-widest text-gray-300 dark:text-gray-700">Advertisement</span>
        <span className="text-[9px] font-mono mt-0.5">{type} slot</span>
      </div>
    </div>
  );
}
