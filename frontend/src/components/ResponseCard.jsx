import React, { useState } from 'react';
import { Copy, Check, Download, FileJson, FileText, CheckCircle2 } from 'lucide-react';

export default function ResponseCard({ answer, classification, extractedJson, loading }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = extractedJson 
      ? JSON.stringify(extractedJson, null, 2) 
      : answer;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!extractedJson) return;
    const blob = new Blob([JSON.stringify(extractedJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `extracted_${classification?.toLowerCase().replace(/\s+/g, '_') || 'doc'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getBadgeStyle = (type) => {
    const lower = type?.toLowerCase() || '';
    if (lower.includes('aadhaar')) {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    } else if (lower.includes('pan')) {
      return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    } else if (lower.includes('license')) {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    } else if (lower.includes('marks')) {
      return 'bg-violet-500/10 text-violet-400 border-violet-500/30';
    } else if (lower.includes('statement')) {
      return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    } else if (lower.includes('bill')) {
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    } else if (lower.includes('insurance') || lower.includes('policy')) {
      return 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30';
    } else if (lower.includes('form')) {
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    }
    return 'bg-slate-700/20 text-slate-300 border-slate-700/30';
  };

  // Light-weight Markdown Parser for presentation formatting
  const parseMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, i) => {
      let formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-100">$1</strong>');
      
      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={i} className="text-sm font-semibold text-violet-300 mt-3 mb-1" dangerouslySetInnerHTML={{ __html: formattedLine.replace('### ', '') }} />;
      }
      if (line.startsWith('## ')) {
        const title = line.replace('## ', '').trim();
        const isSpecialSection = /short|detailed|key/i.test(title);
        return (
          <h3 
            key={i} 
            className={`text-sm font-bold uppercase tracking-wider mt-5 mb-2.5 pb-1.5 border-b ${
              isSpecialSection 
                ? 'text-violet-400 border-violet-500/25' 
                : 'text-slate-200 border-slate-800'
            }`} 
            dangerouslySetInnerHTML={{ __html: formattedLine.replace('## ', '') }} 
          />
        );
      }
      if (line.startsWith('# ')) {
        return <h2 key={i} className="text-base font-bold text-white mt-5 mb-3" dangerouslySetInnerHTML={{ __html: formattedLine.replace('# ', '') }} />;
      }
      
      // Unordered list items
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const cleanContent = formattedLine.trim().substring(2);
        return (
          <li key={i} className="ml-5 list-disc text-sm text-slate-300 mb-1 leading-relaxed" dangerouslySetInnerHTML={{ __html: cleanContent }} />
        );
      }
      
      // Empty lines
      if (!line.trim()) {
        return <div key={i} className="h-2" />;
      }

      // Standard paragraphs
      return (
        <p key={i} className="text-sm text-slate-300 leading-relaxed mb-2" dangerouslySetInnerHTML={{ __html: formattedLine }} />
      );
    });
  };

  return (
    <div className="w-full h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          AI Analysis Results
        </h3>
        
        {classification && (
          <div className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${getBadgeStyle(classification)}`}>
            {classification}
          </div>
        )}
      </div>

      <div className="flex-1 glass-card rounded-3xl p-5 shadow-xl flex flex-col min-h-[350px] relative overflow-hidden">
        {loading ? (
          <div className="flex-1 flex flex-col justify-center items-center gap-4 py-10 animate-pulse">
            <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-violet-500 animate-spin" />
            <div className="flex flex-col items-center gap-1.5 w-2/3">
              <div className="h-4 bg-slate-800 rounded-md w-full shimmer-element" />
              <div className="h-4 bg-slate-800 rounded-md w-5/6 shimmer-element" />
              <div className="h-4 bg-slate-800 rounded-md w-4/6 shimmer-element" />
            </div>
            <span className="text-xs text-slate-500 tracking-wider uppercase font-medium mt-2">
              Processing document...
            </span>
          </div>
        ) : !answer && !extractedJson ? (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-8">
            <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-2xl mb-4">
              <FileText className="w-10 h-10 text-slate-600" />
            </div>
            <p className="text-slate-400 text-sm font-semibold">No active analysis</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
              Upload a document and ask a question or run a quick action to start document analysis.
            </p>
          </div>
        ) : (
          <div className="flex flex-col h-full flex-1">
            {/* Top Toolbar */}
            <div className="flex justify-end gap-2 border-b border-slate-850 pb-3 mb-4 flex-shrink-0">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/40 hover:bg-slate-800/50 border border-slate-800/80 hover:border-slate-700/80 rounded-xl text-xs text-slate-300 cursor-pointer transition-all"
                title="Copy contents"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {extractedJson && (
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/40 hover:bg-slate-800/50 border border-slate-800/80 hover:border-slate-700/80 rounded-xl text-xs text-slate-300 cursor-pointer transition-all"
                  title="Download JSON file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download JSON</span>
                </button>
              )}
            </div>

            {/* Response contents */}
            <div className="flex-1 overflow-y-auto pr-1">
              {extractedJson ? (
                <div className="flex flex-col gap-4 animate-fade-in">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2">
                    <FileJson className="w-4 h-4 text-violet-400" />
                    <span>Structured Fields</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {Object.entries(extractedJson).map(([key, val]) => (
                      <div
                        key={key}
                        className="p-3.5 bg-slate-900/45 border border-white/5 rounded-xl flex flex-col gap-1 hover:border-violet-500/10 transition-colors"
                      >
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                          {key.replace('_', ' ')}
                        </span>
                        <span className={`text-sm font-medium ${val ? 'text-slate-200' : 'text-slate-600 italic font-normal'}`}>
                          {val || 'Not present / detected'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <details className="group border border-slate-850 rounded-xl overflow-hidden bg-slate-950/40">
                      <summary className="px-4 py-2.5 text-xs text-slate-400 font-semibold cursor-pointer select-none hover:bg-slate-900/30 flex justify-between items-center transition-colors">
                        <span>Show Raw JSON payload</span>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono group-open:hidden">View</span>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono hidden group-open:inline">Hide</span>
                      </summary>
                      <pre className="p-4 overflow-x-auto text-xs text-violet-300/90 font-mono leading-relaxed bg-slate-950/80 border-t border-slate-850">
                        {JSON.stringify(extractedJson, null, 2)}
                      </pre>
                    </details>
                  </div>
                </div>
              ) : (
                <div className="prose prose-invert max-w-none animate-fade-in">
                  {parseMarkdown(answer)}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
