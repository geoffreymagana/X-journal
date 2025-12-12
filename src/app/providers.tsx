'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { ProfileProvider } from '@/hooks/use-profile.tsx';
import { NotesProvider } from '@/hooks/use-notes.tsx';
import { Toaster } from '@/components/ui/toaster';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ProfileProvider>
        <NotesProvider>
          {children}
          <Toaster />
        </NotesProvider>
      </ProfileProvider>
    </ThemeProvider>
  );
}
