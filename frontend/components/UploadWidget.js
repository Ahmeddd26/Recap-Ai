'use client';

import { useCallback, useState } from 'react';

export default function UploadWidget({ file, onFileSelected }) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e, active) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(active);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) onFileSelected(dropped);
    },
    [onFileSelected]
  );

  return (
    <label
      onDragEnter={(e) => handleDrag(e, true)}
      onDragOver={(e) => handleDrag(e, true)}
      onDragLeave={(e) => handleDrag(e, false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 text-center cursor-pointer transition-colors ${
        dragActive ? 'border-signal-500 bg-signal-50' : 'border-paper-line bg-paper-raised hover:border-ink/25'
      }`}
    >
      <input
        type="file"
        accept="audio/*,video/*"
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && onFileSelected(e.target.files[0])}
      />
      <div className="h-14 w-14 rounded-full bg-signal-50 flex items-center justify-center mb-5">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="text-signal-600">
          <path d="M11 15V3M11 3L6 8M11 3l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {file ? (
        <>
          <p className="text-sm font-medium text-ink">{file.name}</p>
          <p className="mt-1 text-xs text-ink-muted font-mono">{(file.size / (1024 * 1024)).toFixed(1)} MB — click to replace</p>
        </>
      ) : (
        <>
          <p className="text-sm font-medium text-ink">Drag and drop your recording here</p>
          <p className="mt-1 text-xs text-ink-muted">or click to browse — MP3, MP4, WAV, M4A</p>
        </>
      )}
    </label>
  );
}
