import React, { useRef, useState, useEffect } from 'react';
import { 
  Upload, FileText, Image as ImageIcon, X, AlertCircle, 
  ChevronLeft, ChevronRight, Loader2
} from 'lucide-react';

export default function DocumentUpload({ 
  onFileSelect, selectedFile, previewUrl, onClear, 
  pageCount, pageThumbnails, activePreviewIndex, setActivePreviewIndex,
  loading, processingStatus 
}) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState('');
  const [clientPageCount, setClientPageCount] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!selectedFile) {
      setClientPageCount(null);
      setError('');
    }
  }, [selectedFile]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const detectPdfPageCount = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = function() {
        const text = reader.result;
        const matches = text.match(/\/Type\s*\/Pages\s*\/Count\s*(\d+)/) || text.match(/\/Count\s*(\d+)\s*\/Type\s*\/Pages/);
        if (matches && matches[1]) {
          resolve(parseInt(matches[1], 10));
        } else {
          const countMatches = [...text.matchAll(/\/Count\s+(\d+)/g)];
          if (countMatches.length > 0) {
            const lastCount = parseInt(countMatches[countMatches.length - 1][1], 10);
            resolve(lastCount || 1);
          } else {
            resolve(1);
          }
        }
      };
      reader.readAsText(file.slice(0, 1024 * 1024));
    });
  };

  const validateAndProcessFile = async (file) => {
    setError('');
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Unsupported file type. Please upload a PDF, JPG, PNG, or JPEG file.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('File size too large. Please upload a file smaller than 15MB.');
      return;
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      try {
        const pages = await detectPdfPageCount(file);
        if (pages > 15) {
          setError(`Document has ${pages} pages. The maximum allowed limit is 15 pages.`);
          return;
        }
        setClientPageCount(pages);
      } catch (err) {
        console.error("Error reading page count:", err);
      }
    } else {
      setClientPageCount(1);
    }

    onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePrevPage = (e) => {
    e.stopPropagation();
    if (activePreviewIndex > 0) {
      setActivePreviewIndex(activePreviewIndex - 1);
    }
  };

  const handleNextPage = (e) => {
    e.stopPropagation();
    const maxIndex = (pageCount || clientPageCount || 1) - 1;
    if (activePreviewIndex < maxIndex) {
      setActivePreviewIndex(activePreviewIndex + 1);
    }
  };

  const isPdf = selectedFile?.type === 'application/pdf' || selectedFile?.name.toLowerCase().endsWith('.pdf');
  const displayPages = pageCount || clientPageCount || 1;
  const hasThumbnails = pageThumbnails && pageThumbnails.length > 0;

  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">
        Upload Document
      </h3>

      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
          className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 group ${
            isDragActive
              ? 'border-violet-500 bg-violet-950/20 shadow-[0_0_20px_rgba(139,92,246,0.15)]'
              : 'border-slate-800 bg-slate-900/30 hover:border-slate-700 hover:bg-slate-900/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleChange}
          />

          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
            <div className="p-4 rounded-full bg-slate-800/80 mb-4 transition-all duration-300 group-hover:bg-violet-500/10 group-hover:scale-110">
              <Upload className="w-8 h-8 text-slate-400 group-hover:text-violet-400 transition-colors" />
            </div>
            <p className="mb-2 text-sm text-slate-200">
              <span className="font-semibold text-violet-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
              PDF, PNG, JPG, JPEG (Max 15 pages)
            </p>
          </div>

          {error && (
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-300 text-xs animate-fade-in" onClick={(e) => e.stopPropagation()}>
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden shadow-xl animate-fade-in relative flex flex-col">
          {/* Action Overlay */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            disabled={loading}
            className="absolute top-3 right-3 p-2 bg-slate-950/70 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-white/5 hover:border-red-500/30 rounded-xl backdrop-blur-md transition-all z-20 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Remove file"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Central Image/PDF preview display */}
          <div className="relative flex items-center justify-center bg-slate-950/50 h-64 border-b border-slate-800/50 select-none group/preview">
            {loading && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10 animate-fade-in">
                <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
                <span className="text-xs text-slate-300 font-medium">
                  {processingStatus || "Processing document..."}
                </span>
                {isPdf && clientPageCount && (
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    Pages Detected: {clientPageCount}
                  </span>
                )}
                <div className="w-40 h-1 bg-slate-800 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 animate-pulse w-full" />
                </div>
              </div>
            )}

            {isPdf ? (
              hasThumbnails ? (
                <img
                  src={pageThumbnails[activePreviewIndex]}
                  alt={`Page ${activePreviewIndex + 1}`}
                  className="max-h-full max-w-full object-contain p-2 animate-fade-in"
                />
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl animate-pulse">
                    <FileText className="w-12 h-12 text-red-400" />
                  </div>
                  <span className="text-xs text-slate-400 font-medium">
                    Rendering PDF Pages...
                  </span>
                </div>
              )
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt="Document Preview"
                className="max-h-full max-w-full object-contain p-2"
              />
            ) : hasThumbnails ? (
              <img
                src={pageThumbnails[0]}
                alt="Document Preview"
                className="max-h-full max-w-full object-contain p-2"
              />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
              </div>
            )}

            {/* Page navigation controls overlay */}
            {isPdf && displayPages > 1 && !loading && (
              <>
                <button
                  onClick={handlePrevPage}
                  disabled={activePreviewIndex === 0}
                  className={`absolute left-3 p-1.5 rounded-lg border bg-slate-950/80 border-slate-800 text-slate-300 hover:text-white transition-all z-10 ${
                    activePreviewIndex === 0 
                      ? 'opacity-20 cursor-not-allowed' 
                      : 'hover:bg-slate-900 cursor-pointer hover:scale-105 active:scale-95'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <button
                  onClick={handleNextPage}
                  disabled={activePreviewIndex === displayPages - 1}
                  className={`absolute right-3 p-1.5 rounded-lg border bg-slate-950/80 border-slate-800 text-slate-300 hover:text-white transition-all z-10 ${
                    activePreviewIndex === displayPages - 1 
                      ? 'opacity-20 cursor-not-allowed' 
                      : 'hover:bg-slate-900 cursor-pointer hover:scale-105 active:scale-95'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="absolute bottom-3 px-3 py-1 bg-slate-950/80 border border-slate-800/80 text-[10px] font-bold tracking-widest text-slate-400 rounded-lg">
                  PAGE {activePreviewIndex + 1} OF {displayPages}
                </div>
              </>
            )}
          </div>

          {/* Interactive Multi-page Thumbnail Scrollbar */}
          {isPdf && displayPages > 1 && hasThumbnails && !loading && (
            <div className="p-3 bg-slate-950/40 border-b border-slate-800/20">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
                Document Pages
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                {pageThumbnails.map((thumb, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePreviewIndex(idx)}
                    className={`relative w-12 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 cursor-pointer transition-all duration-300 hover:scale-105 ${
                      activePreviewIndex === idx
                        ? 'border-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.3)] ring-1 ring-violet-500/20'
                        : 'border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <img src={thumb} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 bg-black/75 rounded text-[8px] font-semibold text-slate-300">
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* File details footer */}
          <div className="p-4 bg-slate-900/20 border-t border-slate-800/10 flex items-center justify-between">
            <div className="flex flex-col max-w-[80%]">
              <span className="text-sm font-medium text-slate-200 truncate" title={selectedFile.name}>
                {selectedFile.name}
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                {formatFileSize(selectedFile.size)} {isPdf ? `· ${displayPages} pages` : ''}
              </span>
            </div>
            <div className="px-2.5 py-1 bg-slate-800/60 rounded-lg border border-slate-700/30">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {isPdf ? 'PDF' : selectedFile.name.split('.').pop().toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
