import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-brand-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-brand-100 rounded-full flex items-center justify-center text-2xl shadow-inner shadow-brand-200">
            🐼
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Panda Outpaint</h1>
            <p className="text-xs text-brand-600 font-medium">Format Mani Edition</p>
          </div>
        </div>
        <div className="hidden sm:block">
          <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-semibold rounded-full border border-brand-200">
            v1.0.0 Beta
          </span>
        </div>
      </div>
    </header>
  );
};
