'use client';

import { NotebookText } from 'lucide-react';
import { SettingsDialog } from './SettingsDialog';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between max-w-2xl px-4">
        <div className="flex items-center gap-2">
          <NotebookText className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold font-headline">MicroJournal</h1>
        </div>
        <SettingsDialog />
      </div>
      <div className="w-full border-b border-border" />
    </header>
  );
}
