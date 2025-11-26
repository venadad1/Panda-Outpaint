import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Preview } from './components/Preview';
import { AspectRatioKey, OutpaintState } from './types';
import { RATIO_OPTIONS, EXAMPLE_PROMPTS } from './constants';
import { generateOutpaint } from './services/geminiService';
import { Wand2, Info, Palette, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<OutpaintState>({
    file: null,
    imagePreviewUrl: null,
    originalDimensions: null,
    selectedRatio: AspectRatioKey.RATIO_16_9,
    customDimensions: { width: 1600, height: 900 },
    prompt: '',
    favorBlue: false,
    isGenerating: false,
    resultUrl: null,
    error: null
  });

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (state.imagePreviewUrl) URL.revokeObjectURL(state.imagePreviewUrl);
      // We do not revoke resultUrl if it's base64, but if we changed to blobs we should.
    };
  }, [state.imagePreviewUrl]);

  const handleFileSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    
    // Get dimensions
    const img = new Image();
    img.onload = () => {
      setState(prev => ({
        ...prev,
        file,
        imagePreviewUrl: url,
        originalDimensions: { width: img.width, height: img.height },
        resultUrl: null,
        error: null
      }));
    };
    img.src = url;
  };

  const handleGenerate = async () => {
    if (!state.file) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null, resultUrl: null }));

    try {
      let targetW = 0;
      let targetH = 0;

      if (state.selectedRatio === AspectRatioKey.CUSTOM) {
        targetW = state.customDimensions.width;
        targetH = state.customDimensions.height;
      } else {
        targetW = RATIO_OPTIONS[state.selectedRatio].width;
        targetH = RATIO_OPTIONS[state.selectedRatio].height;
      }

      const resultBase64 = await generateOutpaint({
        file: state.file,
        targetWidth: targetW,
        targetHeight: targetH,
        prompt: state.prompt,
        favorBlue: state.favorBlue
      });

      setState(prev => ({
        ...prev,
        isGenerating: false,
        resultUrl: resultBase64
      }));

    } catch (err) {
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err instanceof Error ? err.message : 'Unknown error occurred'
      }));
    }
  };

  const currentTargetDim = state.selectedRatio === AspectRatioKey.CUSTOM 
    ? state.customDimensions 
    : RATIO_OPTIONS[state.selectedRatio];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50 flex flex-col font-sans text-slate-900">
      <Header />
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Controls */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Upload Section */}
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-brand-100">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 bg-brand-100 text-brand-600 rounded-full text-xs">1</span>
                Upload Image
              </h2>
              <ImageUploader 
                onFileSelect={handleFileSelect} 
                currentFile={state.file} 
              />
            </section>

            {/* Settings Section */}
            <section className={`bg-white p-6 rounded-2xl shadow-sm border border-brand-100 transition-opacity duration-300 ${!state.file ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 bg-brand-100 text-brand-600 rounded-full text-xs">2</span>
                Configuration
              </h2>

              {/* Aspect Ratio */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Target Aspect Ratio</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(AspectRatioKey).map((key) => (
                    <button
                      key={key}
                      onClick={() => setState(p => ({ ...p, selectedRatio: key }))}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border transition-all
                        ${state.selectedRatio === key 
                          ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-200' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-brand-300 hover:bg-brand-50'}
                      `}
                    >
                      {key === AspectRatioKey.CUSTOM ? 'Custom' : key}
                    </button>
                  ))}
                </div>
                
                {state.selectedRatio !== AspectRatioKey.CUSTOM ? (
                   <div className="mt-2 text-xs text-slate-400 text-right">
                     Output: {RATIO_OPTIONS[state.selectedRatio].width} × {RATIO_OPTIONS[state.selectedRatio].height}px
                   </div>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Width (px)</label>
                      <input 
                        type="number" 
                        value={state.customDimensions.width}
                        onChange={(e) => setState(p => ({...p, customDimensions: {...p.customDimensions, width: parseInt(e.target.value) || 1000}}))}
                        className="w-full border border-slate-200 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-brand-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Height (px)</label>
                      <input 
                        type="number" 
                        value={state.customDimensions.height}
                        onChange={(e) => setState(p => ({...p, customDimensions: {...p.customDimensions, height: parseInt(e.target.value) || 1000}}))}
                        className="w-full border border-slate-200 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-brand-400 outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Prompt Input */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-slate-700">Outpainting Prompt</label>
                  <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Optional</span>
                </div>
                
                <div className="space-y-3">
                   {/* Mode Hint */}
                   <div className="flex items-center gap-2 text-xs text-slate-500 bg-brand-50/50 p-2 rounded-lg border border-brand-100">
                     <Info size={14} className="text-brand-500" />
                     {state.prompt.trim().length === 0 
                        ? "Natural Extension Mode: Scene will continue automatically." 
                        : "Prompted Mode: Generation guided by your text."}
                   </div>

                  <textarea
                    value={state.prompt}
                    onChange={(e) => setState(p => ({ ...p, prompt: e.target.value }))}
                    placeholder="Describe what to fill in the empty space..."
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm min-h-[100px] focus:ring-2 focus:ring-brand-400 outline-none resize-none shadow-inner"
                  />
                  
                  {/* Example Prompts */}
                  <select 
                    className="w-full text-xs text-slate-500 border border-slate-200 rounded-lg p-2 bg-slate-50"
                    onChange={(e) => {
                      if(e.target.value) setState(p => ({...p, prompt: e.target.value}));
                    }}
                    value=""
                  >
                    <option value="" disabled>✨ Select an example prompt...</option>
                    {EXAMPLE_PROMPTS.map((p, i) => (
                      <option key={i} value={p}>{p.substring(0, 50)}...</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Blue Bias */}
              <div className="mb-8">
                <label className="flex items-center gap-3 p-3 border border-brand-100 rounded-xl cursor-pointer hover:bg-brand-50 transition-colors group">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${state.favorBlue ? 'bg-brand-600 border-brand-600' : 'bg-white border-slate-300'}`}>
                    {state.favorBlue && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={state.favorBlue} 
                    onChange={(e) => setState(p => ({...p, favorBlue: e.target.checked}))} 
                  />
                  <div className="flex-1">
                    <span className="block text-sm font-medium text-slate-700 group-hover:text-brand-700">Favor Blue Tones</span>
                    <span className="block text-xs text-slate-400">Adds bias for cool, cyan & azure palettes</span>
                  </div>
                  <Palette size={18} className="text-brand-400" />
                </label>
              </div>

              {/* Action Button */}
              <button
                onClick={handleGenerate}
                disabled={state.isGenerating}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-brand-200 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]
                  ${state.isGenerating ? 'bg-slate-400 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700 hover:shadow-xl hover:shadow-brand-300'}
                `}
              >
                {state.isGenerating ? (
                   'Processing...' 
                ) : (
                  <>
                    <Wand2 size={20} />
                    Generate Outpaint
                  </>
                )}
              </button>

              {state.error && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-start gap-2">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  {state.error}
                </div>
              )}

            </section>
          </div>
          
          {/* RIGHT COLUMN: Previews */}
          <div className="lg:col-span-8">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-brand-100 h-full">
               <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 bg-brand-100 text-brand-600 rounded-full text-xs">3</span>
                    Result Preview
                  </h2>
                  {state.resultUrl && <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded uppercase">Completed</span>}
               </div>

               <Preview 
                 originalUrl={state.imagePreviewUrl}
                 resultUrl={state.resultUrl}
                 isGenerating={state.isGenerating}
                 originalDim={state.originalDimensions}
                 targetDim={currentTargetDim}
               />

               {/* Footer/Help inside card */}
               <div className="mt-8 pt-6 border-t border-slate-100">
                 <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tips for best results</h4>
                 <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500">
                   <li className="flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
                     Start with a high-quality 1:1 square image (1024x1024).
                   </li>
                   <li className="flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
                     Use the "Blue Bias" toggle for atmospheric landscapes.
                   </li>
                   <li className="flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
                     Keep prompts descriptive but focus on the *extension*.
                   </li>
                   <li className="flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
                     Processing takes 5-10 seconds depending on complexity.
                   </li>
                 </ul>
               </div>
            </section>
          </div>

        </div>
      </main>

      {/* Sticky Mobile Footer (Only visual if needed, but keeping clean for now) */}
    </div>
  );
};

export default App;
