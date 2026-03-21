import { useCallback } from 'react';
import { motion } from 'framer-motion';

/**
 * @param {Object} props
 * @param {string} props.label - e.g. "Your resume" or "Target job description"
 * @param {string} props.accept - accepted MIME types
 * @param {File|null} props.file
 * @param {(file: File) => void} props.onFileSelect
 * @param {() => void} props.onClear
 */
export default function FileDropzone({ label, accept, file, onFileSelect, onClear }) {
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-accent/10', 'border-accent');
    e.currentTarget.classList.remove('border-dashed');
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-accent/10', 'border-accent');
    e.currentTarget.classList.add('border-dashed');
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.currentTarget.classList.remove('bg-accent/10', 'border-accent');
      e.currentTarget.classList.add('border-dashed');
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) onFileSelect(droppedFile);
    },
    [onFileSelect]
  );

  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = (e) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) onFileSelect(selectedFile);
    };
    input.click();
  }, [accept, onFileSelect]);

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex-1">
      <label className="block text-sm font-medium text-text-base mb-2" style={{ fontFamily: 'var(--font-display)' }}>
        {label}
      </label>

      {!file ? (
        <motion.div
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          role="button"
          tabIndex={0}
          aria-label={`Upload ${label}`}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
          className="border-2 border-dashed border-primary/40 rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-surface/50 transition-all duration-200"
        >
          <svg className="mx-auto mb-3" width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <rect x="8" y="10" width="32" height="28" rx="4" stroke="#EA580C" strokeWidth="2" fill="none" />
            <path d="M24 20v12M18 26l6-6 6 6" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="text-sm text-text-muted">
            <span className="font-medium text-primary">Click to upload</span> or drag & drop
          </p>
          <p className="text-xs text-text-hint mt-1">.pdf, .docx, .txt</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="border-2 border-success/40 rounded-xl p-6 bg-success-bg/30"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 12l2 2 4-4" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="12" r="10" stroke="#15803D" strokeWidth="2" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-text-base">{file.name}</p>
                <p className="text-xs text-text-hint">{formatSize(file.size)}</p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="w-8 h-8 rounded-full bg-white hover:bg-red-50 flex items-center justify-center text-text-hint hover:text-red-500 transition-colors border border-border/50"
              aria-label={`Remove ${file.name}`}
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
