'use client';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { TYPE_COLORS, TYPE_LABELS } from '@/lib/constants';
import { JsonMetadata } from '@/lib/json-utils';
import { BarChart3, HardDrive, KeyRound, Layers } from 'lucide-react';
interface JsonMetadataProps {
  metadata: JsonMetadata;
}
export function JsonMetadataDisplay({ metadata }: JsonMetadataProps) {
  const totalTypes = Object.values(metadata.typeDistribution).reduce(
    (a, b) => a + b,
    0
  );
  return (
    <Card className='border-slate-800 bg-slate-950/50 p-4 backdrop-blur-sm'>
      <h3 className='mb-4 flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent'>
        <BarChart3 className='h-4 w-4 text-purple-400' />
        <span className='bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent'>
          Metadata
        </span>
      </h3>
      <div className='space-y-4'>
        {/* Size */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2 text-sm text-slate-400'>
            <HardDrive className='h-4 w-4' />
            <span>Size</span>
          </div>
          <Badge variant='secondary' className='bg-slate-800 text-slate-100'>
            {metadata.sizeFormatted}
          </Badge>
        </div>
        {/* Depth */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2 text-sm text-slate-400'>
            <Layers className='h-4 w-4' />
            <span>Depth</span>
          </div>
          <Badge variant='secondary' className='bg-slate-800 text-slate-100'>
            {metadata.depth}
          </Badge>
        </div>
        {/* Key Count */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2 text-sm text-slate-400'>
            <KeyRound className='h-4 w-4' />
            <span>Total Keys</span>
          </div>
          <Badge variant='secondary' className='bg-slate-800 text-slate-100'>
            {metadata.keyCount}
          </Badge>
        </div>
        {/* Type Distribution */}
        <div className='space-y-2 border-t border-slate-800 pt-4'>
          <div className='text-xs font-medium text-slate-400'>
            Type Distribution
          </div>
          <div className='space-y-2'>
            {Object.entries(metadata.typeDistribution).map(([type, count]) => {
              if (count === 0) return null;
              const percentage =
                totalTypes > 0 ? (count / totalTypes) * 100 : 0;
              return (
                <div key={type} className='space-y-1'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='flex items-center gap-1.5 text-slate-300'>
                      <div
                        className='h-2 w-2 rounded-full'
                        style={{
                          backgroundColor:
                            TYPE_COLORS[type as keyof typeof TYPE_COLORS],
                        }}
                      />
                      {TYPE_LABELS[type as keyof typeof TYPE_LABELS]}
                    </span>
                    <span className='text-slate-400'>
                      {count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className='h-1.5 overflow-hidden rounded-full bg-slate-800'>
                    <div
                      className='h-full rounded-full transition-all duration-300'
                      style={{
                        width: `${percentage}%`,
                        backgroundColor:
                          TYPE_COLORS[type as keyof typeof TYPE_COLORS],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
