'use client';

import { FileText } from 'lucide-react';
import type { Profile, Note } from '@/lib/types';
import { SettingsDialog } from './SettingsDialog';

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
    <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="w-4 h-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">MicroJournal</h1>
        </div>

        <SettingsDialog
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onExportNotes={onExportNotes}
          onImportNotes={onImportNotes}
          onClearNotes={onClearNotes}
        />
      </div>
    </header>
  );
}
