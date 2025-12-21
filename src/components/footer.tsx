'use client';

import { Github, Heart, Linkedin, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className='w-full border-t border-slate-200 dark:border-border-dark bg-white dark:bg-[#151c2a] py-6 px-4 md:px-8 mt-auto'>
      <div className='max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4'>
        {/* Author & Project Info */}
        <div className='flex flex-col gap-1 items-center md:items-start text-center md:text-left'>
          <div className='font-bold text-sm text-slate-800 dark:text-slate-200'>
            JSON Data Viewer V2
          </div>
          <div className='text-xs text-slate-500 dark:text-slate-400'>
            Developed by{' '}
            <span className='font-semibold text-primary'>
              Tran Quang Duong (DTDucas)
            </span>
          </div>
          <div className='text-[10px] text-slate-400'>
            &copy; {new Date().getFullYear()} DTDucas. Open Source Software.
          </div>
        </div>

        {/* Links & Socials */}
        <div className='flex gap-4'>
          <a
            href='https://github.com/dtducas'
            target='_blank'
            rel='noreferrer'
            className='p-2 rounded-full bg-slate-100 dark:bg-[#1c2533] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors'
            title='GitHub'
          >
            <Github className='h-4 w-4' />
          </a>
          <a
            href='mailto:baymax.contact@gmail.com'
            className='p-2 rounded-full bg-slate-100 dark:bg-[#1c2533] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors'
            title='Email Me'
          >
            <Mail className='h-4 w-4' />
          </a>
          <a
            href='https://www.linkedin.com/in/dtducas/'
            target='_blank'
            rel='noreferrer'
            className='p-2 rounded-full bg-slate-100 dark:bg-[#1c2533] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors'
            title='LinkedIn'
          >
            <Linkedin className='h-4 w-4' />
          </a>
        </div>

        {/* Sponsor / Support */}
        <a
          href='https://github.com/sponsors/dtducas'
          target='_blank'
          rel='noreferrer'
          className='group flex items-center gap-2 px-4 py-2 rounded-full bg-pink-50 dark:bg-pink-900/20 border border-pink-200 dark:border-pink-800 text-pink-600 dark:text-pink-400 hover:bg-pink-100 dark:hover:bg-pink-900/30 transition-all text-xs font-semibold'
        >
          <Heart className='h-3 w-3 fill-current group-hover:scale-110 transition-transform' />
          <span>Sponsor / Support</span>
        </a>
      </div>
    </footer>
  );
}
