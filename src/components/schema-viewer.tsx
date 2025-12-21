'use client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { analyzeSchema, JsonSchema } from '@/lib/json-utils';
import { ChevronDown, ChevronRight, FileJson } from 'lucide-react';
import { useState } from 'react';
interface SchemaViewerProps {
  data: unknown;
}
function SchemaNode({
  schema,
  name,
  depth = 0,
  isLast = false,
}: {
  schema: JsonSchema;
  name: string;
  depth?: number;
  isLast?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const isExpandable = schema.type === 'object' || schema.type === 'array';
  return (
    <div className='flex flex-col'>
      <div
        className='flex items-center hover:bg-slate-100 dark:hover:bg-[#192233] border-b border-slate-100 dark:border-slate-800/50 py-1.5 cursor-pointer relative group'
        onClick={() => isExpandable && setIsExpanded(!isExpanded)}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        {/* Expand/Collapse Button */}
        {isExpandable ? (
          <span className='text-slate-400 mr-1'>
            {isExpanded ? (
              <ChevronDown className='h-4 w-4' />
            ) : (
              <ChevronRight className='h-4 w-4' />
            )}
          </span>
        ) : (
          <span className='w-5' />
        )}
        <span className='font-medium text-sky-600 dark:text-sky-400 mr-2'>
          {name}
        </span>
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${
            schema.type === 'string'
              ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
              : schema.type === 'number'
              ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20'
              : schema.type === 'boolean'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20'
              : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
          }`}
        >
          {schema.type}
        </span>
        {schema.description && (
          <span className='ml-4 text-xs text-slate-400 italic truncate max-w-[200px]'>
            {schema.description}
          </span>
        )}
      </div>
      {isExpandable && isExpanded && (
        <div className='flex flex-col'>
          {schema.type === 'object' &&
            schema.properties &&
            Object.entries(schema.properties).map(
              ([key, propSchema], index, arr) => (
                <SchemaNode
                  key={key}
                  schema={propSchema}
                  name={key}
                  depth={depth + 1}
                  isLast={index === arr.length - 1}
                />
              )
            )}
          {schema.type === 'array' && schema.items && (
            <SchemaNode
              schema={schema.items}
              name='items'
              depth={depth + 1}
              isLast={true}
            />
          )}
        </div>
      )}
    </div>
  );
}
export function SchemaViewer({ data }: SchemaViewerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  if (!data) {
    return (
      <div className='flex h-full items-center justify-center text-slate-400'>
        <div className='text-center'>
          <FileJson className='mx-auto mb-2 h-12 w-12 text-slate-600' />
          <p className='text-lg font-medium'>No schema generated</p>
        </div>
      </div>
    );
  }
  const schema = analyzeSchema(data);
  return (
    <div className='flex h-full flex-col overflow-hidden'>
      <ScrollArea className='flex-1 h-full'>
        <div className='p-4 font-mono text-sm pb-20'>
          <div className='flex flex-col border-t border-slate-200 dark:border-slate-800'>
            <SchemaNode schema={schema} name='root' />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
