import React, { useState, useEffect } from 'react';
import { Send, Sparkles, HelpCircle, Languages } from 'lucide-react';

export default function QuestionPanel({ onAsk, disabled, loading, suggestedQuestions }) {
  const [question, setQuestion] = useState('');
  const maxChars = 250;

  useEffect(() => {
    if (disabled) {
      setQuestion('');
    }
  }, [disabled]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || disabled || loading) return;
    onAsk(question.trim());
    setQuestion('');
  };

  const handleSuggestionClick = (q) => {
    if (disabled || loading) return;
    onAsk(q);
  };

  return (
    <div className="w-full glass-card rounded-2xl p-5 shadow-lg flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-violet-400" />
          <h3 className="text-sm font-semibold text-slate-200">
            Ask Copilot
          </h3>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800/40 rounded-lg border border-slate-700/30 text-slate-400 text-xs">
          <Languages className="w-3.5 h-3.5 text-violet-400" />
          <span>English · हिंदी · ಕನ್ನಡ</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="relative w-full">
        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value.slice(0, maxChars))}
          placeholder={
            disabled
              ? "Upload a document first to ask questions..."
              : "Ask a question (e.g. 'What is the date of birth?' or 'यह किसका पैन कार्ड है?')..."
          }
          disabled={disabled || loading}
          className="w-full pr-14 pl-4 py-3.5 glass-input rounded-xl text-sm leading-relaxed placeholder:text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />

        <div className="absolute right-3.5 bottom-3.5 flex items-center gap-3">
          <span className="text-[10px] text-slate-500 font-mono">
            {question.length}/{maxChars}
          </span>
          <button
            type="submit"
            disabled={!question.trim() || disabled || loading}
            className={`p-2 rounded-lg transition-all duration-300 flex items-center justify-center ${
              !question.trim() || disabled || loading
                ? 'bg-slate-800/40 text-slate-600 cursor-not-allowed border border-transparent'
                : 'bg-violet-600 text-white hover:bg-violet-50 hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(124,58,237,0.4)] border border-violet-500/20'
            }`}
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </form>

      {!disabled && suggestedQuestions && suggestedQuestions.length > 0 && (
        <div className="flex flex-col gap-2 mt-1">
          <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Suggested Questions</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSuggestionClick(q)}
                disabled={loading}
                className="text-left text-xs bg-slate-900/50 hover:bg-slate-800/70 border border-slate-800/60 hover:border-slate-700/60 text-slate-300 hover:text-slate-100 px-3 py-1.5 rounded-xl cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
