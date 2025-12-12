'use client';

import { FileText, Bookmark, MessageSquarePlus } from 'lucide-react';
import type { Profile, Note } from '@/lib/types';
import { SettingsDialog } from './SettingsDialog';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useNotes } from '@/hooks/use-notes';
import { useProfile } from '@/hooks/use-profile';
import { Button } from './ui/button';

interface HeaderProps {
  profile: Profile;
  onUpdateProfile?: (profile: Profile | ((p: Profile) => Profile)) => void;
  onExportNotes?: () => void;
  onImportNotes?: (notes: Note[]) => void;
  onClearNotes?: () => void;
}

export function Header({
  profile,
  onUpdateProfile,
  onExportNotes,
  onImportNotes,
  onClearNotes,
}: HeaderProps) {
  const pathname = usePathname();
  const { setProfile: updateProfile } = useProfile();
  const notesHook = useNotes();


  const navItems = [
    { href: '/', label: 'Home', icon: FileText },
    { href: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  ];
  return (
    <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="w-4 h-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">X Journal</h1>
        </div>

        <nav className="hidden md:flex items-center justify-center gap-4">
            {navItems.map(item => (
                <Link key={item.href} href={item.href} className={cn("text-sm font-medium transition-colors", pathname === item.href ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                    {item.label}
                </Link>
            ))}
        </nav>

        <div className="hidden md:flex flex-1 justify-end items-center gap-2">
           <Link href="/topics">
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground"
              >
              <MessageSquarePlus className="h-5 w-5" />
              <span className="sr-only">Topics</span>
            </Button>
           </Link>
          <SettingsDialog
            profile={profile}
            onUpdateProfile={onUpdateProfile || updateProfile}
            onExportNotes={onExportNotes || notesHook.exportNotes}
            onImportNotes={onImportNotes || notesHook.importNotes}
            onClearNotes={onClearNotes || notesHook.clearAllNotes}
          />
        </div>
      </div>
    </header>
  );
}
