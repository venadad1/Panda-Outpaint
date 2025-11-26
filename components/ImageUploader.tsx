import React, { useCallback, useState } from 'react';
import { Upload, AlertCircle, FileImage } from 'lucide-react';

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  currentFile: File | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, currentFile }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file (PNG, JPEG, WebP).");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("File size exceeds 12MB limit.");
      return;
    }
    onFileSelect(file);
  };

  const onDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files[0]);
    }
  };

  return (
    <div className="w-full mb-6">
      <div
        className={`relative group flex flex-col items-center justify-center w-full h-64 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
        ${dragActive ? 'border-brand-500 bg-brand-50 scale-[1.02]' : 'border-slate-300 bg-white hover:border-brand-400 hover:bg-slate-50'}
        ${currentFile ? 'border-solid border-brand-200' : ''}
        `}
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={handleChange}
          accept="image/png, image/jpeg, image/webp"
        />
        
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4 pointer-events-none">
          {currentFile ? (
            <>
               <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3 shadow-sm">
                  <FileImage size={32} />
               </div>
               <p className="text-sm text-slate-900 font-semibold truncate max-w-[200px]">{currentFile.name}</p>
               <p className="text-xs text-slate-500 mt-1">{(currentFile.size / 1024 / 1024).toFixed(2)} MB</p>
               <p className="mt-4 text-xs text-brand-600 font-medium bg-brand-50 px-3 py-1 rounded-full">Click or drop to replace</p>
            </>
          ) : (
            <>
              <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 transition-colors ${dragActive ? 'bg-brand-200 text-brand-700' : 'bg-slate-100 text-slate-400 group-hover:bg-brand-100 group-hover:text-brand-600'}`}>
                <Upload size={32} strokeWidth={1.5} />
              </div>
              <p className="mb-2 text-sm text-slate-700 font-medium">
                <span className="font-bold text-brand-600">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-slate-500">
                PNG, JPG or WebP (Max 12MB)
                <br />
                <span className="italic text-slate-400">Square 1:1 images work best</span>
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-sm text-red-700">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
