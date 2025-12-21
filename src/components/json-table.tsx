'use client';
import { getJsonType } from '@/lib/json-utils';
import type { ColDef } from 'ag-grid-community';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useTheme } from 'next-themes';
import { useMemo } from 'react';
ModuleRegistry.registerModules([AllCommunityModule]);
interface JsonTableProps {
  data: unknown;
}
export function JsonTable({ data }: JsonTableProps) {
  const { theme } = useTheme();
  const type = getJsonType(data);
  const cellRenderer = (params: any) => {
    const value = params.value;
    const valType = getJsonType(value);
    if (value === null || value === undefined)
      return <span className='text-slate-400'>null</span>;
    if (valType === 'object' || valType === 'array') {
      return (
        <span className='text-slate-500 font-mono text-xs'>
          {JSON.stringify(value)}
        </span>
      );
    }
    if (valType === 'string')
      return (
        <span className='text-emerald-600 dark:text-emerald-400 font-mono text-xs'>
          {String(value)}
        </span>
      );
    if (valType === 'number')
      return (
        <span className='text-amber-600 dark:text-amber-400 font-mono text-xs'>
          {String(value)}
        </span>
      );
    if (valType === 'boolean')
      return (
        <span className='text-rose-600 dark:text-rose-400 font-bold font-mono text-xs'>
          {String(value)}
        </span>
      );
    return <span className='font-mono text-xs'>{String(value)}</span>;
  };
  const { rowData, columnDefs } = useMemo(() => {
    if (Array.isArray(data)) {
      if (data.length === 0) return { rowData: [], columnDefs: [] };
      const sample = data.slice(0, 50);
      const allKeys = Array.from(
        new Set(
          sample.flatMap((item) =>
            typeof item === 'object' && item !== null ? Object.keys(item) : []
          )
        )
      );
      if (
        allKeys.length === 0 &&
        data.some((item) => typeof item !== 'object')
      ) {
        return {
          rowData: data.map((val, idx) => ({ index: idx, value: val })),
          columnDefs: [
            {
              field: 'index',
              headerName: 'Index',
              width: 100,
              pinned: 'left' as const,
            },
            {
              field: 'value',
              headerName: 'Value',
              flex: 1,
              cellRenderer: cellRenderer,
            },
          ],
        };
      }
      const cols: ColDef[] = [
        {
          headerName: '#',
          valueGetter: 'node.rowIndex + 1',
          width: 70,
          pinned: 'left' as const,
          filter: false,
          sortable: false,
        },
        ...allKeys.map((key) => ({
          field: key,
          headerName: key,
          filter: true,
          sortable: true,
          resizable: true,
          cellRenderer: cellRenderer,
          minWidth: 100,
        })),
      ];
      return { rowData: data, columnDefs: cols };
    }
    if (typeof data === 'object' && data !== null) {
      const rows = Object.entries(data).map(([k, v]) => ({ key: k, value: v }));
      return {
        rowData: rows,
        columnDefs: [
          {
            field: 'key',
            headerName: 'Key',
            width: 200,
            pinned: 'left' as const,
            fontWeight: 'bold',
            cellStyle: { fontWeight: 600 },
          },
          {
            field: 'value',
            headerName: 'Value',
            flex: 1,
            cellRenderer: cellRenderer,
          },
        ],
      };
    }
    return { rowData: [], columnDefs: [] };
  }, [data]);
  const themeClass =
    theme === 'dark' ? 'ag-theme-quartz-dark' : 'ag-theme-quartz';
  if (!data)
    return <div className='p-8 text-center text-slate-400'>No data</div>;
  return (
    <div
      className={`h-full w-full ${themeClass}`}
      style={{ minHeight: '400px' }}
    >
      <AgGridReact
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={{
          sortable: true,
          filter: true,
          resizable: true,
          floatingFilter: true,
        }}
        pagination={true}
        paginationPageSize={50}
        paginationPageSizeSelector={[20, 50, 100, 500]}
        rowSelection={'multiple'}
        enableCellTextSelection={true}
        ensureDomOrder={true}
      />
    </div>
  );
}
