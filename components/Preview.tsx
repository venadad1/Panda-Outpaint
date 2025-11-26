import React from 'react';
import { Download, Copy, ExternalLink, Maximize2 } from 'lucide-react';

interface PreviewProps {
  originalUrl: string | null;
  resultUrl: string | null;
  isGenerating: boolean;
  originalDim: { width: number; height: number } | null;
  targetDim: { width: number; height: number };
}

export const Preview: React.FC<PreviewProps> = ({ 
  originalUrl, 
  resultUrl, 
  isGenerating, 
  originalDim,
  targetDim
}) => {

  const handleDownload = () => {
    if (!resultUrl) return;
    const link = document.createElement('a');
    link.href = resultUrl;
    link.download = `panda-outpaint-${targetDim.width}x${targetDim.height}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    if (!resultUrl) return;
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      alert('Image copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy', err);
      alert('Failed to copy to clipboard');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Original Preview */}
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center justify-between">
            Original
            {originalDim && <span className="text-xs font-normal text-slate-400">{originalDim.width} × {originalDim.height}</span>}
          </h3>
          <div className="aspect-square bg-slate-100 rounded-xl overflow-hidden border border-slate-200 relative flex items-center justify-center">
            {originalUrl ? (
              <img src={originalUrl} alt="Original" className="max-w-full max-h-full object-contain shadow-sm" />
            ) : (
              <div className="text-slate-300 text-sm">No image uploaded</div>
            )}
          </div>
        </div>

        {/* Result Preview */}
        <div className="flex flex-col gap-2">
           <h3 className="text-sm font-semibold text-slate-700 flex items-center justify-between">
            Outpaint Result
            <span className="text-xs font-normal text-slate-400">{targetDim.width} × {targetDim.height}</span>
          </h3>
          <div className={`aspect-square bg-slate-100 rounded-xl overflow-hidden border border-slate-200 relative flex items-center justify-center
            ${isGenerating ? 'ring-4 ring-brand-100 ring-opacity-50 animate-pulse' : ''}
          `}>
            {isGenerating ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
                <p className="text-brand-600 text-sm font-medium animate-pulse">Painting canvas...</p>
              </div>
            ) : resultUrl ? (
              <img src={resultUrl} alt="Result" className="max-w-full max-h-full object-contain shadow-md" />
            ) : (
              <div className="text-slate-300 text-sm">Waiting for generation...</div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      {resultUrl && !isGenerating && (
        <div className="bg-white p-4 rounded-xl border border-brand-100 shadow-sm flex flex-wrap gap-3 items-center justify-between animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="text-sm text-slate-600">
              <span className="font-medium text-brand-700">Success!</span> Image generated at {targetDim.width}x{targetDim.height}
           </div>
           <div className="flex items-center gap-2">
             <button onClick={() => window.open(resultUrl, '_blank')} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-brand-600 transition-colors" title="Open in new tab">
               <ExternalLink size={18} />
             </button>
             <button onClick={handleCopy} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-brand-600 transition-colors" title="Copy image">
               <Copy size={18} />
             </button>
             <button 
              onClick={handleDownload}
              className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-brand-200 active:scale-95"
            >
               <Download size={16} />
               Download PNG
             </button>
           </div>
        </div>
      )}
    </div>
  );
};
