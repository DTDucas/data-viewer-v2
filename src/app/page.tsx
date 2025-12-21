'use client';

import { Footer } from '@/components/footer';
import { JsonInput } from '@/components/json-input';
import { JsonTreeViewer } from '@/components/json-tree-viewer';
import { Button } from '@/components/ui/button';
import { loadFromIndexedDB, saveToIndexedDB } from '@/lib/indexed-db';
import { analyzeJSON } from '@/lib/json-utils';
import {
  Code2,
  Loader2, // Add Loader2
  Moon,
  Save,
  Sun,
  Upload,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export default function Home() {
  const [jsonData, setJsonData] = useState<unknown>(null);
  const [error, setError] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // New Loading State
  const { theme, setTheme } = useTheme();

  // Resizing State
  const [leftPaneWidth, setLeftPaneWidth] = useState(40); // Percentage
  const [isResizing, setIsResizing] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  // Load cached data on mount and set isClient
  useEffect(() => {
    setIsClient(true);
    const loadData = async () => {
      try {
        const cached = await loadFromIndexedDB();
        if (cached) {
          setJsonData(cached);
          toast.success('Loaded saved session');
        }
      } catch (err) {
        console.error('Failed to load cache:', err);
      }
    };
    loadData();
  }, []);

  // Save to IndexedDB when data changes
  useEffect(() => {
    if (jsonData) {
      const saveData = async () => {
        try {
          await saveToIndexedDB(jsonData);
          // Optional: toast.success('Saved'); // Too noisy if auto-save
        } catch (err) {
          console.error('Failed to save:', err);
          toast.error('Failed to save session');
        }
      };
      saveData();
    }
  }, [jsonData]);

  const startResizing = useCallback(() => {
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing && mainRef.current) {
        const dimensions = mainRef.current.getBoundingClientRect();
        const newWidth =
          ((mouseMoveEvent.clientX - dimensions.left) / dimensions.width) * 100;

        if (newWidth > 20 && newWidth < 80) {
          setLeftPaneWidth(newWidth);
        }
      }
    },
    [isResizing]
  );

  useEffect(() => {
    window.addEventListener('mousemove', resize);
    window.addEventListener('mouseup', stopResizing);
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [resize, stopResizing]);

  const metadata = jsonData ? analyzeJSON(jsonData) : null;

  const handleSave = () => {
    if (!jsonData) {
      toast.error('No data to save');
      return;
    }

    try {
      const jsonString = JSON.stringify(jsonData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('File saved successfully');
    } catch (err) {
      toast.error('Failed to save file');
    }
  };

  const handleFileUpload = () => {
    document.getElementById('hidden-file-upload')?.click();
  };

  const onFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      toast.error('Please upload a valid JSON file');
      return;
    }

    setIsLoading(true); // Start processing

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      try {
        const parsed = JSON.parse(content);
        setJsonData(parsed);
        setError('');
        toast.success('File loaded successfully');
      } catch (err) {
        toast.error('Invalid JSON file');
      } finally {
        setIsLoading(false); // End processing
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className='bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-white flex flex-col min-h-screen'>
      {/* Fullscreen Editor View */}
      <div className='h-screen flex flex-col w-full relative'>
        {/* Header */}
        <header className='flex items-center justify-between whitespace-nowrap border-b border-solid border-slate-200 dark:border-border-dark bg-white dark:bg-background-dark px-6 py-3 shrink-0 z-20'>
          <div className='flex items-center gap-4'>
            <div className='size-8 flex items-center justify-center rounded bg-primary/10 text-primary'>
              <Code2 className='h-6 w-6' />
            </div>
            <div>
              <h2 className='text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]'>
                JSON Data Viewer
              </h2>
              <p className='text-xs text-slate-500 font-medium'>
                by Tran Quang Duong (DTDucas) &lt;baymax.contact@gmail.com&gt;
              </p>
            </div>
          </div>
          <div className='flex gap-3'>
            <Button
              onClick={handleFileUpload}
              className='flex items-center justify-center rounded-lg h-9 px-4 bg-primary hover:bg-blue-600 transition-colors text-white text-sm font-bold shadow-sm'
            >
              <Upload className='mr-2 h-[18px] w-[18px]' />
              <span className='truncate'>Load File</span>
            </Button>
            <input
              id='hidden-file-upload'
              type='file'
              accept='.json'
              className='hidden'
              onChange={onFileUpload}
            />

            <Button
              variant='ghost'
              onClick={handleSave}
              className='flex items-center justify-center rounded-lg h-9 px-4 bg-slate-100 dark:bg-panel-dark hover:bg-slate-200 dark:hover:bg-[#2f3e5e] transition-colors text-slate-700 dark:text-white text-sm font-bold border border-slate-200 dark:border-transparent'
            >
              <Save className='mr-2 h-[18px] w-[18px]' />
              <span className='truncate'>Save</span>
            </Button>

            <div className='w-px h-9 bg-slate-200 dark:bg-border-dark mx-1'></div>

            <Button
              variant='ghost'
              size='icon'
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className='flex items-center justify-center rounded-lg size-9 bg-slate-100 dark:bg-panel-dark hover:bg-slate-200 dark:hover:bg-[#2f3e5e] transition-colors text-slate-700 dark:text-white'
            >
              {isClient && theme === 'dark' ? (
                <Sun className='h-5 w-5' />
              ) : (
                <Moon className='h-5 w-5' />
              )}
            </Button>
          </div>
        </header>

        {/* Main Workspace */}
        <main
          ref={mainRef}
          className={`flex flex-1 overflow-hidden relative ${
            isResizing ? 'cursor-col-resize select-none' : ''
          }`}
        >
          {/* Left Pane: Raw Input */}
          <section
            className='flex flex-col h-full border-r border-slate-200 dark:border-border-dark bg-white dark:bg-background-dark min-w-[300px]'
            style={{ width: `${leftPaneWidth}%` }}
          >
            <JsonInput
              onJsonChange={setJsonData}
              onError={setError}
              externalData={jsonData}
            />
          </section>

          {/* Resizer Handle */}
          <div
            onMouseDown={startResizing}
            className='w-[4px] cursor-col-resize hover:bg-primary transition-colors bg-slate-200 dark:bg-black z-10 active:bg-primary'
          />

          {/* Right Pane: Parsed Viewer */}
          <section className='flex flex-col flex-1 h-full min-w-[300px] bg-slate-50 dark:bg-background-dark relative'>
            {isLoading ? (
              <div className='flex h-full items-center justify-center'>
                <Loader2 className='h-8 w-8 animate-spin text-primary' />
                <span className='ml-2 text-slate-500 font-medium'>
                  Processing large file...
                </span>
              </div>
            ) : (
              <JsonTreeViewer data={jsonData} metadata={metadata} />
            )}
          </section>
        </main>
      </div>

      <Footer />
    </div>
  );
}
