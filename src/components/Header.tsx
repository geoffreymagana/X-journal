'use client';

import { NotebookText } from 'lucide-react';
import { SettingsDialog } from './SettingsDialog';
import type { Profile } from '@/lib/types';

interface HeaderProps {
  profile: Profile;
  onUpdateProfile: (profile: Profile | ((p: Profile) => Profile)) => void;
  onExportNotes: () => void;
  onImportNotes: (notes: Note[]) => void;
  onClearNotes: () => void;
}

export function Header({
  profile,
  onUpdateProfile,
  onExportNotes,
  onImportNotes,
  onClearNotes,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between max-w-xl px-4 mx-auto">
        <div className="flex items-center gap-2">
          <NotebookText className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold font-headline">MicroJournal</h1>
        </div>
        <SettingsDialog
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onExportNotes={onExportNotes}
          onImportNotes={onImportNotes}
          onClearNotes={onClearNotes}
        />
      </div>
      <div className="w-full border-b border-border" />
    </header>
  );
}
