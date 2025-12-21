'use client';
import { AdvancedFilter } from '@/components/advanced-filter';
import { SchemaViewer } from '@/components/schema-viewer';
import { searchJson } from '@/lib/json-utils';
import {
  CheckCircle,
  ChevronsDown,
  ChevronsUp,
  FileJson,
  Network,
  Search,
  Table as TableIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { JsonTreeNode } from './json-tree-node';
interface JsonTreeViewerProps {
  data: unknown;
  metadata?: {
    sizeFormatted: string;
    keyCount: number;
    depth: number;
  } | null;
}
export function JsonTreeViewer({ data, metadata }: JsonTreeViewerProps) {
  const [expandAllCommand, setExpandAllCommand] = useState<
    { expanded: boolean; timestamp: number } | boolean
  >(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'tree' | 'schema' | 'table'>(
    'tree'
  );
  const [filteredData, setFilteredData] = useState<unknown>(data);
  useEffect(() => {
    setFilteredData(data);
  }, [data]);
  const searchedData = useMemo(() => {
    if (!searchTerm) return filteredData;
    return searchJson(filteredData, searchTerm) ?? {};
  }, [filteredData, searchTerm]);
  const rootEntries = useMemo(() => {
    const targetData = searchedData;
    if (typeof targetData === 'object' && targetData !== null) {
      if (Array.isArray(targetData)) {
        return targetData.map((item, index) => ({
          key: `[${index}]`,
          value: item,
        }));
      }
      return Object.entries(targetData).map(([key, value]) => ({ key, value }));
    }
    return targetData !== null && targetData !== undefined
      ? [{ key: 'root', value: targetData }]
      : [];
  }, [searchedData]);
  const displayEntries = rootEntries;
  return (
    <>
      {/* Tabs & Search */}
      <div className='flex flex-col border-b border-slate-200 dark:border-border-dark bg-white dark:bg-[#151c2a]'>
        <div className='flex items-center justify-between px-4 pt-2'>
          <div className='flex gap-6'>
            <button
              onClick={() => setActiveTab('tree')}
              className={`group flex flex-col items-center justify-center gap-1 pb-2 border-b-2 transition-colors ${
                activeTab === 'tree'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-500 dark:text-[#92a4c9] hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <Network className='h-[20px] w-[20px]' />
              <span className='text-xs font-bold'>Tree View</span>
            </button>
            <button
              onClick={() => setActiveTab('schema')}
              className={`group flex flex-col items-center justify-center gap-1 pb-2 border-b-2 transition-colors ${
                activeTab === 'schema'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-500 dark:text-[#92a4c9] hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <FileJson className='h-[20px] w-[20px]' />
              <span className='text-xs font-bold'>Schema</span>
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`group flex flex-col items-center justify-center gap-1 pb-2 border-b-2 transition-colors ${
                activeTab === 'table'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-500 dark:text-[#92a4c9] hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <TableIcon className='h-[20px] w-[20px]' />
              <span className='text-xs font-bold'>Table View</span>
            </button>
          </div>
          <div className='pb-2'></div>
        </div>
        {/* Filter Bar */}
        <div className='flex items-center gap-2 p-2 px-4 border-t border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-[#111722]'>
          <div className='relative flex-1'>
            <Search className='absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 h-[18px] w-[18px]' />
            <input
              className='w-full h-8 pl-9 pr-3 rounded bg-white dark:bg-[#192233] border border-slate-300 dark:border-border-dark text-xs text-slate-900 dark:text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-slate-400 dark:placeholder:text-slate-600'
              placeholder='Filter keys or values...'
              type='text'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className='flex gap-1'>
            <button
              onClick={() =>
                setExpandAllCommand({ expanded: true, timestamp: Date.now() })
              }
              className='p-1.5 rounded hover:bg-slate-200 dark:hover:bg-[#232f48] text-slate-500 dark:text-[#92a4c9]'
              title='Expand All'
            >
              <ChevronsDown className='h-[18px] w-[18px]' />
            </button>
            <button
              onClick={() =>
                setExpandAllCommand({ expanded: false, timestamp: Date.now() })
              }
              className='p-1.5 rounded hover:bg-slate-200 dark:hover:bg-[#232f48] text-slate-500 dark:text-[#92a4c9]'
              title='Collapse All'
            >
              <ChevronsUp className='h-[18px] w-[18px]' />
            </button>
          </div>
        </div>
      </div>
      {/* Content Area */}
      <div className='flex-1 overflow-auto p-4 custom-scrollbar font-mono text-sm bg-slate-50 dark:bg-background-dark'>
        {activeTab === 'tree' && (
          <div className='flex flex-col gap-1 text-slate-800 dark:text-slate-300'>
            {displayEntries.length > 0 ? (
              displayEntries.map(({ key, value }) => (
                <JsonTreeNode
                  key={key}
                  label={key}
                  value={value}
                  defaultExpanded={expandAllCommand}
                />
              ))
            ) : filteredData ? (
              <div className='p-8 text-center text-slate-500'>
                No results found.
              </div>
            ) : (
              <div className='flex items-center justify-center h-full text-slate-400'>
                Paste JSON to view tree
              </div>
            )}
          </div>
        )}
        {activeTab === 'schema' && <SchemaViewer data={filteredData} />}
        {activeTab === 'table' && (
          <div className='flex flex-col items-center justify-center h-full text-slate-500 gap-4'>
            <TableIcon className='h-16 w-16 opacity-20' />
            <div className='text-xl font-bold'>Table View Coming Soon</div>
            <p className='text-sm opacity-60'>
              We are redesigning the table experience to serve you better.
            </p>
          </div>
        )}
      </div>
      {/* Advanced Filter Panel */}
      <div className='shrink-0'>
        <AdvancedFilter data={data} onFilterApply={setFilteredData} />
      </div>
      {/* Footer / Stats */}
      <div className='px-4 py-1.5 bg-slate-100 dark:bg-panel-dark border-t border-slate-200 dark:border-border-dark text-[11px] text-slate-500 dark:text-[#92a4c9] flex justify-between items-center shrink-0'>
        {data ? (
          <>
            <div className='flex gap-4'>
              <span>Size: {metadata?.sizeFormatted || '0 B'}</span>
              <span>Nodes: {metadata?.keyCount || 0}</span>
              <span>Depth: {metadata?.depth || 0}</span>
            </div>
            <div className='flex items-center gap-1 text-emerald-500'>
              <CheckCircle className='h-[14px] w-[14px]' />
              <span>Valid JSON</span>
            </div>
          </>
        ) : (
          <div className='flex gap-4'>
            <span>Waiting for data...</span>
          </div>
        )}
      </div>
    </>
  );
}
