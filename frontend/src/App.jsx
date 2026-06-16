import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  History, AlertCircle, Sparkles, Trash2, Layers, Cpu, ShieldCheck, 
  Database, MessageSquareCode
} from 'lucide-react';
import DocumentUpload from './components/DocumentUpload';
import ActionButtons from './components/ActionButtons';
import QuestionPanel from './components/QuestionPanel';
import ResponseCard from './components/ResponseCard';

const API_BASE_URL = 'http://127.0.0.1:8000';

export default function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [processingStatus, setProcessingStatus] = useState('');
  const [error, setError] = useState(null);

  // AI Response states
  const [answer, setAnswer] = useState(null);
  const [classification, setClassification] = useState(null);
  const [extractedJson, setExtractedJson] = useState(null);
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);

  // PDF page states
  const [pageCount, setPageCount] = useState(null);
  const [pageThumbnails, setPageThumbnails] = useState([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);

  // Session History State
  const [history, setHistory] = useState([]);
  const [viewingHistoryId, setViewingHistoryId] = useState(null);

  // Load history on start
  useEffect(() => {
    const saved = localStorage.getItem('bharatdoc_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history:", e);
      }
    }
  }, []);

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    setError(null);
    setViewingHistoryId(null);
    
    // Clear previous results & reset PDF page states
    setAnswer(null);
    setClassification(null);
    setExtractedJson(null);
    setSuggestedQuestions([]);
    setPageCount(null);
    setPageThumbnails([]);
    setActivePreviewIndex(0);

    // Generate preview URL for standard images
    const isPdf = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
    
    // Auto-extract and classify document on upload
    autoExtractAndClassify(selectedFile);
  };

  const handleClear = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setAnswer(null);
    setClassification(null);
    setExtractedJson(null);
    setSuggestedQuestions([]);
    setPageCount(null);
    setPageThumbnails([]);
    setActivePreviewIndex(0);
    setViewingHistoryId(null);
    setError(null);
  };

  const saveToHistory = (docName, actionLabel, result) => {
    const newItem = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      docName,
      actionLabel,
      classification: result.classification || classification,
      answer: result.answer || null,
      extractedJson: result.extractedJson || null,
      suggestedQuestions: result.suggestedQuestions || [],
      pageCount: result.pageCount || pageCount,
      pageThumbnails: result.pageThumbnails || pageThumbnails
    };
    
    const updatedHistory = [newItem, ...history.slice(0, 9)];
    setHistory(updatedHistory);
    localStorage.setItem('bharatdoc_history', JSON.stringify(updatedHistory));
    setViewingHistoryId(newItem.id);
  };

  const loadHistoryItem = (item) => {
    setViewingHistoryId(item.id);
    setAnswer(item.answer);
    setClassification(item.classification);
    setExtractedJson(item.extractedJson);
    setSuggestedQuestions(item.suggestedQuestions || []);
    setPageCount(item.pageCount || null);
    setPageThumbnails(item.pageThumbnails || []);
    setActivePreviewIndex(0);
    
    // Mock file details to keep workspace active
    setFile({ name: item.docName, size: 0, type: item.pageThumbnails.length > 1 ? 'application/pdf' : 'image/png' });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('bharatdoc_history');
    setViewingHistoryId(null);
  };

  // Automatic extraction upon successful file upload
  const autoExtractAndClassify = async (selectedFile) => {
    setLoading(true);
    setActiveAction('classify');
    setProcessingStatus("Uploading & validating document...");
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      setProcessingStatus("Analyzing document pages and running OCR...");
      const response = await axios.post(`${API_BASE_URL}/extract`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const { extracted_data, suggested_questions, page_count, pages } = response.data;
      
      setClassification(extracted_data.document_type);
      setExtractedJson(extracted_data);
      setSuggestedQuestions(suggested_questions);
      setPageCount(page_count);
      setPageThumbnails(pages);
      setActivePreviewIndex(0);
      
      saveToHistory(selectedFile.name, 'Document Analyzed', {
        classification: extracted_data.document_type,
        extractedJson: extracted_data,
        suggestedQuestions: suggested_questions,
        pageCount: page_count,
        pageThumbnails: pages
      });

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to auto-analyze document. Verify the backend is running.');
      setFile(null);
      setPreviewUrl(null);
    } finally {
      setLoading(false);
      setActiveAction(null);
      setProcessingStatus('');
    }
  };

  // Handles preset smart actions (Summarize, Explain Simply, etc.)
  const handleSmartAction = async (actionKey) => {
    if (!file) return;
    setLoading(true);
    setActiveAction(actionKey);
    setError(null);

    // Clear display card results first to trigger loader
    setAnswer(null);
    setExtractedJson(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      if (actionKey === 'extract' || actionKey === 'classify') {
        setProcessingStatus("Compiling structured database records...");
        const response = await axios.post(`${API_BASE_URL}/extract`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        const { extracted_data, suggested_questions, page_count, pages } = response.data;
        setClassification(extracted_data.document_type);
        setExtractedJson(extracted_data);
        setSuggestedQuestions(suggested_questions);
        setPageCount(page_count);
        setPageThumbnails(pages);

        saveToHistory(file.name, actionKey === 'extract' ? 'JSON Extraction' : 'Identify Type', {
          classification: extracted_data.document_type,
          extractedJson: extracted_data,
          suggestedQuestions: suggested_questions,
          pageCount: page_count,
          pageThumbnails: pages
        });
      } else {
        let promptText = '';
        let label = '';
        if (actionKey === 'summarize') {
          setProcessingStatus("Summarizing document contents...");
          promptText = `Generate a summary of the uploaded document with exactly three sections:

## Short Summary
Provide a concise 1-2 sentence overview of the document's type, purpose, and key entities.

## Detailed Summary
Provide a detailed explanation of the document's contents, page-by-page structure, dates, and intent.

## Key Points
Provide a bulleted list of the most critical facts, numbers, dates, values, or warning warnings found.

Format cleanly using Markdown.`;
          label = 'Summary';
        } else if (actionKey === 'explain') {
          setProcessingStatus("Simplifying complex terms...");
          promptText = 'Explain this document in very simple terms, as if explaining to a teenager. Remove all dense legal/financial jargon, and summarize its core meaning.';
          label = 'Simplified Explanation';
        } else if (actionKey === 'important') {
          setProcessingStatus("Searching for critical details...");
          promptText = 'Detect and list all important warnings, deadlines, identity numbers, cash/bank details, signature validations, and high-priority dates across all pages.';
          label = 'Important Highlights';
        }

        formData.append('question', promptText);
        const response = await axios.post(`${API_BASE_URL}/ask`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        const { answer: apiAnswer } = response.data;
        setAnswer(apiAnswer);

        saveToHistory(file.name, label, {
          answer: apiAnswer,
          suggestedQuestions: suggestedQuestions
        });
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Smart action execution failed. Please verify your connection.');
    } finally {
      setLoading(false);
      setActiveAction(null);
      setProcessingStatus('');
    }
  };

  // Handles custom multi-lingual QA input
  const handleCustomQuestion = async (questionText) => {
    if (!file || !questionText) return;
    setLoading(true);
    setError(null);
    setProcessingStatus("Scanning pages to answer query...");
    
    // Reset output panels to display loader
    setAnswer(null);
    setExtractedJson(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('question', questionText);

    try {
      const response = await axios.post(`${API_BASE_URL}/ask`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const { answer: apiAnswer } = response.data;
      setAnswer(apiAnswer);

      saveToHistory(file.name, `Q: "${questionText.slice(0, 15)}..."`, {
        answer: apiAnswer,
        suggestedQuestions: suggestedQuestions
      });

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Question analysis failed. Please try again.');
    } finally {
      setLoading(false);
      setProcessingStatus('');
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col md:flex-row bg-[#030712] overflow-x-hidden">
      
      {/* Decorative Blur Backdrops */}
      <div className="glow-indigo top-[-100px] left-[-100px] w-[600px] h-[600px] z-0 pointer-events-none" />
      <div className="glow-violet top-[40%] right-[-100px] w-[500px] h-[500px] z-0 pointer-events-none" />
      <div className="glow-emerald bottom-[-100px] left-[20%] w-[550px] h-[550px] z-0 pointer-events-none" />

      {/* Left History Sidebar */}
      <aside className="w-full md:w-[280px] shrink-0 border-b md:border-b-0 md:border-r border-slate-900 bg-slate-950/70 backdrop-blur-xl flex flex-col z-10 relative">
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-600 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.35)] relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 opacity-50" />
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-base font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              BharatDoc AI
            </h1>
            <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mt-0.5">
              Indian Document Copilot
            </span>
          </div>
        </div>

        {/* Saved Session Interactions list */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between text-slate-400">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
              <History className="w-4 h-4 text-slate-400" />
              <span>Recent Activity</span>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-[10px] text-slate-500 hover:text-red-400 font-medium transition-colors flex items-center gap-1 px-1 py-0.5 rounded cursor-pointer"
                title="Clear history"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-8 h-8 rounded-lg bg-slate-900/60 border border-slate-800/80 flex items-center justify-center text-slate-600 mb-2">
                <History className="w-4 h-4" />
              </div>
              <p className="text-slate-500 text-xs font-medium">No recent activity</p>
              <p className="text-[10px] text-slate-600 mt-1 max-w-[180px]">
                Analysis outcomes and questions will appear here for quick recall.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => loadHistoryItem(item)}
                  className={`text-left p-3 rounded-xl border transition-all duration-300 flex flex-col gap-1.5 cursor-pointer ${
                    viewingHistoryId === item.id
                      ? 'bg-violet-950/20 border-violet-500/30 text-white'
                      : 'bg-slate-900/20 hover:bg-slate-900/50 border-slate-900 hover:border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[10px] font-bold text-violet-400 font-mono tracking-widest uppercase">
                      {item.actionLabel}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">{item.timestamp}</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-200 truncate w-full">
                    {item.docName}
                  </span>
                  {item.classification && (
                    <span className="text-[9px] bg-slate-800/80 border border-slate-700/30 text-slate-400 px-2 py-0.5 rounded self-start mt-0.5 uppercase tracking-wider font-semibold">
                      {item.classification}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Info Banner */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/90 text-xs text-slate-500 flex flex-col gap-2.5">
          <div className="flex gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Documents are processed securely via the Gemini 2.5 Flash Vision engine.
            </p>
          </div>
          <div className="flex gap-2">
            <Cpu className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Supports multi-page PDFs up to 15 pages with Order preservation.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col z-10">
        {/* Top Navigation */}
        <header className="h-16 px-6 border-b border-slate-900 bg-slate-950/30 backdrop-blur-md flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Database className="w-4 h-4 text-slate-400" />
            <span>Workspace:</span>
            <span className="font-mono text-slate-300 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {file ? file.name : "Ready"}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="https://ai.google.dev" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-1 bg-violet-950/20 hover:bg-violet-950/40 border border-violet-800/30 hover:border-violet-700/30 text-slate-300 hover:text-slate-100 rounded-xl text-xs transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>Gemini Vision 2.5</span>
            </a>
          </div>
        </header>

        {/* Workspace Body */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto flex flex-col gap-6">
          
          {/* Welcome Intro Section */}
          {!file && (
            <div className="glass-card rounded-3xl p-8 mb-4 border border-violet-500/10 shadow-2xl relative overflow-hidden animate-fade-in">
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full filter blur-3xl pointer-events-none" />
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)] shrink-0">
                  <MessageSquareCode className="w-7 h-7 text-white" />
                </div>
                <div className="flex flex-col">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    Welcome to BharatDoc AI Copilot (PDF Support Enabled)
                  </h2>
                  <p className="text-sm text-slate-400 mt-1.5 leading-relaxed max-w-2xl">
                    Deploy AI-driven document scanning and visual OCR directly in your browser. Upload Indian IDs (PAN, Aadhaar) or multi-page PDFs (up to 15 pages). Navigate pages interactively with the thumbnail slider, and get structured JSON, presets, or ask questions in <span className="text-violet-400 font-bold">English, Hindi, or Kannada</span>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-2xl flex items-start gap-3 text-red-300 text-sm animate-fade-in relative z-10">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="font-semibold">Document Error</span>
                <span className="mt-0.5 text-red-400">{error}</span>
              </div>
            </div>
          )}

          {/* Grid Layout: Left Column (40%) and Right Column (60%) */}
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 lg:gap-8 items-start">
            
            {/* Left Side: Upload & Presets (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="glass-card rounded-3xl p-5 shadow-lg flex flex-col gap-4">
                <DocumentUpload 
                  onFileSelect={handleFileSelect} 
                  selectedFile={file} 
                  previewUrl={previewUrl}
                  onClear={handleClear}
                  pageCount={pageCount}
                  pageThumbnails={pageThumbnails}
                  activePreviewIndex={activePreviewIndex}
                  setActivePreviewIndex={setActivePreviewIndex}
                  loading={loading && activeAction === 'classify'}
                  processingStatus={processingStatus}
                />
              </div>

              <div className="glass-card rounded-3xl p-5 shadow-lg flex flex-col gap-4">
                <ActionButtons 
                  onAction={handleSmartAction} 
                  disabled={!file || loading} 
                  activeAction={activeAction}
                />
              </div>
            </div>

            {/* Right Side: Response & Questioning (6 cols) */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <ResponseCard 
                answer={answer} 
                classification={classification}
                extractedJson={extractedJson}
                loading={loading && activeAction !== 'classify'}
              />

              <QuestionPanel 
                onAsk={handleCustomQuestion} 
                disabled={!file} 
                loading={loading && !activeAction} 
                suggestedQuestions={suggestedQuestions}
              />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
