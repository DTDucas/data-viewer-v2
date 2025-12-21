'use client';

import { parseJSON } from '@/lib/json-utils';
import { Copy, Trash2, Wand2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface JsonInputProps {
  onJsonChange: (data: unknown) => void;
  onError: (error: string) => void;
  externalData?: unknown;
}

export function JsonInput({
  onJsonChange,
  onError,
  externalData,
}: JsonInputProps) {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });

  // Sync with external data changes (e.g. from file load)
  useEffect(() => {
    if (externalData !== null && externalData !== undefined) {
      setInputValue(JSON.stringify(externalData, null, 2));
    }
  }, [externalData]);

  const handleInputChange = (value: string) => {
    setInputValue(value);

    if (!value.trim()) {
      onJsonChange(null);
      return;
    }

    const { data, error } = parseJSON(value);

    if (error) {
      onError(error);
    } else {
      onJsonChange(data);
      onError('');
    }
  };

  const handleClear = () => {
    setInputValue('');
    onJsonChange(null);
    onError('');
    toast.info('Cleared input');
  };

  const handleCopy = () => {
    if (!inputValue) return;
    navigator.clipboard.writeText(inputValue);
    toast.success('Copied to clipboard');
  };

  const handlePrettify = () => {
    try {
      if (!inputValue.trim()) return;
      const parsed = JSON.parse(inputValue);
      const prettified = JSON.stringify(parsed, null, 2);
      setInputValue(prettified);
      handleInputChange(prettified); // Re-validate
      toast.success('Formatted JSON');
    } catch (e) {
      toast.error('Invalid JSON, cannot prettify');
    }
  };

  const updateCursorPosition = () => {
    if (textareaRef.current) {
      const { selectionStart, value } = textareaRef.current;
      const textUpToCursor = value.substring(0, selectionStart);
      const lines = textUpToCursor.split('\n');
      const currentLine = lines.length;
      const currentCol = lines[lines.length - 1].length + 1;
      setCursorPos({ line: currentLine, col: currentCol });
    }
  };

  return (
    <>
      {/* Toolbar */}
      <div className='flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-[#151c2a]'>
        <span className='text-xs font-semibold text-slate-500 dark:text-[#92a4c9] uppercase tracking-wider'>
          Raw Input
        </span>
        <div className='flex gap-2'>
          <button
            onClick={handleClear}
            className='p-1.5 rounded hover:bg-slate-200 dark:hover:bg-panel-dark text-slate-500 dark:text-[#92a4c9] transition-colors'
            title='Clear'
          >
            <Trash2 className='h-[18px] w-[18px]' />
          </button>
          <button
            onClick={handleCopy}
            className='p-1.5 rounded hover:bg-slate-200 dark:hover:bg-panel-dark text-slate-500 dark:text-[#92a4c9] transition-colors'
            title='Copy'
          >
            <Copy className='h-[18px] w-[18px]' />
          </button>
          <button
            onClick={handlePrettify}
            className='flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors ml-2'
          >
            <Wand2 className='h-[16px] w-[16px]' />
            Prettify
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className='flex-1 relative group bg-white dark:bg-background-dark'>
        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyUp={updateCursorPosition}
          onClick={updateCursorPosition}
          className='w-full h-full resize-none border-none bg-transparent p-4 font-mono text-sm leading-6 text-slate-800 dark:text-slate-300 focus:ring-0 focus:outline-none custom-scrollbar'
          placeholder='Paste your JSON here...'
          spellCheck='false'
        />
      </div>

      {/* Status Bar */}
      <div className='px-4 py-1 bg-slate-100 dark:bg-panel-dark border-t border-slate-200 dark:border-border-dark text-[10px] text-slate-500 dark:text-[#92a4c9] flex justify-between'>
        <span>
          Ln {cursorPos.line}, Col {cursorPos.col}
        </span>
        <span>JSON</span>
      </div>
    </>
  );
}
