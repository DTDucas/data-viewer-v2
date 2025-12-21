'use client';

// @ts-ignore
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { GoogleGenAI } from '@google/genai';
import _ from 'lodash';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Play,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface AdvancedFilterProps {
  data: unknown;
  onFilterApply: (filteredData: unknown) => void;
}

type AIProvider = 'openai' | 'gemini' | 'anthropic' | 'grok' | 'deep seek';

const PROVIDERS: { id: AIProvider; name: string; models: string[] }[] = [
  {
    id: 'openai',
    name: 'OpenAI (GPT)',
    models: ['gpt-4o', 'gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'],
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    models: [
      'gemini-3-pro',
      'gemini-3-flash',
      'gemini-2.5-pro',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.5-pro-tts',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
    ],
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    models: [
      'claude-3-5-sonnet-20240620',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
    ],
  },
  {
    id: 'grok',
    name: 'xAI Grok',
    models: ['grok-beta'],
  },
  {
    id: 'deep seek',
    name: 'DeepSeek',
    models: ['deepseek-chat', 'deepseek-coder'],
  },
];

export function AdvancedFilter({ data, onFilterApply }: AdvancedFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [code, setCode] = useState('return _.filter(data, item => true);');

  // AI Settings
  const [provider, setProvider] = useState<AIProvider>('openai');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load Settings
  useEffect(() => {
    const savedProvider =
      (localStorage.getItem('ai_provider') as AIProvider) || 'openai';
    setProvider(savedProvider);
    setModel(
      localStorage.getItem(`ai_model_${savedProvider}`) ||
        PROVIDERS.find((p) => p.id === savedProvider)?.models[0] ||
        ''
    );
    setApiKey(localStorage.getItem(`ai_key_${savedProvider}`) || '');
  }, []);

  // Save Settings on Change
  const handleProviderChange = (val: AIProvider) => {
    setProvider(val);
    localStorage.setItem('ai_provider', val);

    // Load config for new provider
    const defaultModel = PROVIDERS.find((p) => p.id === val)?.models[0] || '';
    const savedModel = localStorage.getItem(`ai_model_${val}`);
    const savedKey = localStorage.getItem(`ai_key_${val}`);

    setModel(savedModel || defaultModel);
    setApiKey(savedKey || '');
  };

  const handleSaveSettings = () => {
    localStorage.setItem(`ai_model_${provider}`, model);
    localStorage.setItem(`ai_key_${provider}`, apiKey);
    setShowSettings(false);
    toast.success('Settings saved for ' + provider);
  };

  const handleRunFilter = () => {
    setError(null);
    try {
      const filterFn = new Function('data', '_', code);
      const result = filterFn(data, _);
      onFilterApply(result);
      toast.success('Filter applied successfully');
    } catch (err: any) {
      console.error('Filter execution error:', err);
      setError(err.message);
      toast.error('Filter failed: ' + err.message);
    }
  };

  const generateCode = async () => {
    if (!apiKey) {
      toast.error(`Please set API Key for ${provider}`);
      setShowSettings(true);
      return;
    }
    if (!prompt) return;

    setIsGenerating(true);
    setError(null);

    try {
      let generatedCode = '';
      const systemPrompt =
        "You are a JavaScript data filtering expert. Return ONLY the function body code. The code must have a return statement. The input data is available as 'data'. Lodash is available as '_'. Example: return _.filter(data, i => i.active);";
      const userPrompt = `Write a filter logic for: ${prompt}. \n\nData structure sample: ${
        typeof data === 'object'
          ? JSON.stringify(
              Array.isArray(data) ? data.slice(0, 1) : data,
              null,
              2
            ).slice(0, 500)
          : 'unknown'
      }`;

      if (provider === 'gemini') {
        const ai = new GoogleGenAI({ apiKey });
        // content can be a string in the new SDK
        const response = await ai.models.generateContent({
          model: model,
          contents: systemPrompt + '\n' + userPrompt,
        });
        generatedCode = response.text || '';
      } else {
        // ... existing logic for others ...
        let url = '';
        let headers: any = { 'Content-Type': 'application/json' };
        let body: any = {};

        if (provider === 'openai') {
          url = 'https://api.openai.com/v1/chat/completions';
          headers['Authorization'] = `Bearer ${apiKey}`;
          body = {
            model: model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          };
        } else if (provider === 'anthropic') {
          url = 'https://api.anthropic.com/v1/messages';
          headers['x-api-key'] = apiKey;
          headers['anthropic-version'] = '2023-06-01';
          headers['anthropic-dangerous-direct-browser-access'] = 'true';
          body = {
            model: model,
            system: systemPrompt,
            messages: [{ role: 'user', content: userPrompt }],
            max_tokens: 1024,
          };
        }

        if (!url) throw new Error('Provider implementation pending.');

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(
            `AI Error (${response.status}): ${errText.slice(0, 100)}`
          );
        }

        const json = await response.json();

        if (provider === 'openai') {
          generatedCode = json.choices[0].message.content;
        } else if (provider === 'anthropic') {
          generatedCode = json.content[0].text;
        }
      }

      generatedCode = generatedCode
        .replace(/```javascript|```js|```/g, '')
        .trim();
      setCode(generatedCode);
      toast.success('Code generated!');
    } catch (err: any) {
      setError(err.message);
      toast.error('Generation failed: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className='border-t border-slate-200 dark:border-border-dark bg-white dark:bg-[#151c2a]'>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className='flex items-center justify-between px-4 py-2 hover:bg-slate-50 dark:hover:bg-[#1c2533] transition-colors'>
          <CollapsibleTrigger asChild>
            <Button
              variant='ghost'
              size='sm'
              className='gap-2 p-0 hover:bg-transparent text-slate-600 dark:text-slate-400 font-semibold'
            >
              {isOpen ? (
                <ChevronDown className='h-4 w-4' />
              ) : (
                <ChevronUp className='h-4 w-4' />
              )}
              Advanced Filter & AI
              {!isOpen && code !== 'return _.filter(data, item => true);' && (
                <span className='w-2 h-2 rounded-full bg-purple-500 ml-1' />
              )}
            </Button>
          </CollapsibleTrigger>

          {isOpen && (
            <div className='flex gap-2'>
              <Button
                variant='ghost'
                size='icon'
                className='h-6 w-6'
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className='h-4 w-4 text-slate-500' />
              </Button>
            </div>
          )}
        </div>

        <CollapsibleContent>
          <div className='p-4 pt-0 space-y-4'>
            {/* AI / Settings Section */}
            {showSettings && (
              <div className='p-3 bg-slate-50 dark:bg-[#111722] rounded-md border border-slate-200 dark:border-border-dark space-y-3 animate-in slide-in-from-top-2'>
                <div className='flex gap-4'>
                  <div className='flex-1 space-y-1'>
                    <label className='text-xs font-medium text-slate-500'>
                      Provider
                    </label>
                    <Select
                      value={provider}
                      onValueChange={(v) =>
                        handleProviderChange(v as AIProvider)
                      }
                    >
                      <SelectTrigger className='h-8'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROVIDERS.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='flex-1 space-y-1'>
                    <label className='text-xs font-medium text-slate-500'>
                      Model
                    </label>
                    <Select value={model} onValueChange={setModel}>
                      <SelectTrigger className='h-8 w-full'>
                        <SelectValue placeholder='Select model' />
                      </SelectTrigger>
                      <SelectContent>
                        {PROVIDERS.find((p) => p.id === provider)?.models.map(
                          (m) => (
                            <SelectItem key={m} value={m}>
                              {m}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='space-y-1'>
                  <label className='text-xs font-medium text-slate-500'>
                    API Key
                  </label>
                  <div className='flex gap-2'>
                    <input
                      type='password'
                      className='flex-1 h-8 px-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm'
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder='sk-...'
                    />
                    <Button size='sm' onClick={handleSaveSettings}>
                      Save
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* AI Prompt */}
            <div className='flex gap-2 items-start'>
              <div className='relative flex-1'>
                <Sparkles className='absolute left-2.5 top-2.5 h-4 w-4 text-purple-500' />
                <input
                  className='w-full h-9 pl-9 pr-3 rounded bg-slate-50 dark:bg-[#111722] border border-slate-200 dark:border-border-dark text-sm focus:ring-1 focus:ring-purple-500 outline-none'
                  placeholder={`Ask ${
                    PROVIDERS.find((p) => p.id === provider)?.name ?? 'AI'
                  } to filter... (e.g. 'Show active users')`}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && generateCode()}
                />
              </div>
              <Button
                size='sm'
                onClick={generateCode}
                disabled={isGenerating}
                className='bg-purple-600 hover:bg-purple-700 text-white shrink-0'
              >
                {isGenerating ? (
                  <div className='animate-spin h-4 w-4 border-2 border-white/50 border-t-white rounded-full mr-2' />
                ) : (
                  <Bot className='h-4 w-4 mr-2' />
                )}
                Generate
              </Button>
            </div>

            {/* Editor & Actions */}
            <div className='flex gap-4 items-start'>
              <div className='flex-1 relative'>
                <Textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className='font-mono text-xs h-[120px] bg-slate-900 text-green-400 border-slate-700 resize-none p-3 leading-relaxed w-full'
                />
                {error && (
                  <div className='absolute bottom-2 left-2 right-2 text-[10px] text-red-500 bg-red-950/90 p-1.5 rounded border border-red-900'>
                    {error}
                  </div>
                )}
              </div>

              <div className='flex flex-col gap-2'>
                <Button
                  size='sm'
                  className='bg-emerald-600 hover:bg-emerald-700 text-white w-full'
                  onClick={handleRunFilter}
                >
                  <Play className='h-4 w-4 mr-2' />
                  Run
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => {
                    setCode('return _.filter(data, item => true);');
                    setError(null);
                    onFilterApply(data);
                  }}
                >
                  <Trash2 className='h-4 w-4 mr-2' />
                  Clear
                </Button>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
