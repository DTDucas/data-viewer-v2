import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'JSON Data Viewer V2 | DTDucas',
  description:
    'Advanced JSON visualization and analysis tool with schema detection, tree exploration, and metadata insights. Built with Next.js 15 and shadcn/ui by Tran Quang Duong (DTDucas).',
  authors: [{ name: 'Tran Quang Duong (DTDucas)' }],
  keywords: [
    'JSON viewer',
    'JSON visualizer',
    'JSON schema',
    'data analysis',
    'JSON tree',
  ],
};

import { ThemeProvider } from '@/components/theme-provider';

// ...

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute='class'
          defaultTheme='system'
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
