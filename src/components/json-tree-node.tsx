'use client';
import { getJsonType } from '@/lib/json-utils';
import { ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
interface JsonTreeNodeProps {
  label: string;
  value: unknown;
  isLast?: boolean;
  defaultExpanded?: { expanded: boolean; timestamp: number } | boolean;
}
const RENDER_LIMIT = 100;
export function JsonTreeNode({
  label,
  value,
  isLast = false,
  defaultExpanded = false,
}: JsonTreeNodeProps) {
  const initialExpanded =
    typeof defaultExpanded === 'object'
      ? defaultExpanded.expanded
      : defaultExpanded;
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  useEffect(() => {
    if (typeof defaultExpanded === 'object') {
      setIsExpanded(defaultExpanded.expanded);
    } else {
      setIsExpanded(defaultExpanded);
    }
  }, [defaultExpanded]);
  const [showAll, setShowAll] = useState(false);
  const type = getJsonType(value);
  const isExpandable = type === 'object' || type === 'array';
  const itemCount =
    type === 'object'
      ? Object.keys(value as object).length
      : type === 'array'
      ? (value as unknown[]).length
      : 0;
  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = JSON.stringify(value, null, 2);
    navigator.clipboard.writeText(text);
    toast.success('Copied value');
  };
  const renderValue = () => {
    if (type === 'string') {
      return (
        <span className='text-emerald-600 dark:text-emerald-400'>
          &quot;{String(value)}&quot;
        </span>
      );
    }
    if (type === 'number') {
      return (
        <span className='text-amber-600 dark:text-amber-400'>
          {String(value)}
        </span>
      );
    }
    if (type === 'boolean') {
      return (
        <span className='text-rose-600 dark:text-rose-400 font-bold'>
          {String(value)}
        </span>
      );
    }
    if (type === 'null') {
      return <span className='text-slate-500 italic'>null</span>;
    }
    return null;
  };
  const entries = isExpandable
    ? type === 'object'
      ? Object.entries(value as object)
      : (value as unknown[])
    : [];
  const totalItems = entries?.length || 0;
  const visibleItems = showAll ? entries : entries?.slice(0, RENDER_LIMIT);
  const hasMore = totalItems > RENDER_LIMIT && !showAll;
  return (
    <div className='flex flex-col'>
      <div
        className={`flex items-center hover:bg-slate-100 dark:hover:bg-[#192233] border-b border-slate-100 dark:border-slate-800/50 rounded px-1 -ml-1 cursor-pointer group py-0.5`}
        onClick={() => isExpandable && setIsExpanded(!isExpanded)}
      >
        {/* Expand Icon */}
        {isExpandable ? (
          <span className='text-slate-400 -ml-1.5 mr-0.5 select-none'>
            {isExpanded ? (
              <ChevronDown className='h-4 w-4' />
            ) : (
              <ChevronRight className='h-4 w-4' />
            )}
          </span>
        ) : (
          <span className='w-0' />
        )}
        {/* Key */}
        <span
          className={`text-sky-600 dark:text-sky-400 ${
            !isExpandable ? 'ml-0' : ''
          }`}
        >
          &quot;{label}&quot;
        </span>
        <span className='text-slate-400 mx-1'>:</span>
        {/* Value Preview or Start Bracket */}
        {isExpandable ? (
          <>
            <span className='text-slate-400'>
              {type === 'array' ? '[' : '{'}
            </span>
            {!isExpanded && (
              <>
                <span className='text-slate-500 mx-1 text-xs tracking-tight'>
                  ...
                </span>
                <span className='text-slate-400'>
                  {type === 'array' ? ']' : '}'}
                </span>
                <span className='text-xs bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-1.5 rounded ml-2'>
                  {itemCount} {type === 'array' ? 'items' : 'keys'}
                </span>
              </>
            )}
            {isExpanded && (
              <span className='text-xs bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-1.5 rounded ml-2 opacity-50'>
                {itemCount} {type === 'array' ? 'items' : 'keys'}
              </span>
            )}
          </>
        ) : (
          renderValue()
        )}
        {/* Comma */}
        {!isLast && (!isExpandable || !isExpanded) && (
          <span className='text-slate-400'>,</span>
        )}
        {/* Actions */}
        <button
          onClick={handleCopy}
          className='ml-auto opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-opacity'
          title='Copy'
        >
          <Copy className='h-3 w-3' />
        </button>
      </div>
      {/* Children */}
      {isExpandable && isExpanded && (
        <div className='pl-4 border-l border-slate-200 dark:border-slate-800 ml-1.5 flex flex-col gap-0.5'>
          {type === 'object' &&
            (visibleItems as [string, unknown][]).map(([key, val], index) => (
              <JsonTreeNode
                key={key}
                label={key}
                value={val}
                isLast={index === totalItems - 1}
                defaultExpanded={defaultExpanded}
              />
            ))}
          {type === 'array' &&
            (visibleItems as unknown[]).map((item, index) => (
              <JsonTreeNode
                key={index}
                label={String(index)}
                value={item}
                isLast={index === totalItems - 1}
                defaultExpanded={defaultExpanded}
              />
            ))}
          {/* Show More Button */}
          {hasMore && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowAll(true);
              }}
              className='flex items-center gap-2 text-xs text-slate-500 hover:text-primary py-1 px-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded w-max'
            >
              <span>... {totalItems - RENDER_LIMIT} more items</span>
              <span className='underline'>Show All</span>
            </button>
          )}
        </div>
      )}
      {/* Closing Bracket */}
      {isExpandable && isExpanded && (
        <div className='hover:bg-slate-100 dark:hover:bg-[#192233] rounded px-1 -ml-1 w-max'>
          <span className='text-slate-400'>{type === 'array' ? ']' : '}'}</span>
          {!isLast && <span className='text-slate-400'>,</span>}
        </div>
      )}
    </div>
  );
}
