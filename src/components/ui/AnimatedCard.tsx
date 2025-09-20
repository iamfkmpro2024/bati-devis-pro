'use client';

import { ReactNode } from 'react';

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function AnimatedCard({ children, className = '', hover = true }: AnimatedCardProps) {
  return (
    <div 
      className={`
        bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700
        transition-all duration-300 ease-in-out
        ${hover ? 'hover:shadow-lg hover:scale-[1.02] hover:-translate-y-1' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}