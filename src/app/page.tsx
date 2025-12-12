
'use client';

import { useState } from 'react';
import type { Note } from '@/lib/types';
import { useNotes } from '@/hooks/use-notes.tsx';
import { useProfile } from '@/hooks/use-profile.tsx';
import { useTheme } from 'next-themes';
import { Header } from '@/components/Header';
import { Composer } from '@/components/Composer';
import { Timeline } from '@/components/Timeline';
import { ShareModal } from '@/components/ShareModal';

export default function Home() {
  const {
    notes,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    clearAllNotes,
    exportNotes,
    importNotes,
    isLoaded: notesLoaded,
  } = useNotes();
  const { profile, setProfile: updateProfile, isLoaded: profileLoaded } = useProfile();
  const { theme, setTheme } = useTheme();

  const [shareNote, setShareNote] = useState<Note | null>(null);
  const [repostNote, setRepostNote] = useState<Note | null>(null);

  const handleShare = (note: Note) => {
    setShareNote(note);
  };

  const handleRepost = (note: Note) => {
    setRepostNote(note);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleCancelRepost = () => {
    setRepostNote(null);
  }

  const onToggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  if (!notesLoaded || !profileLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        profile={profile}
        onUpdateProfile={updateProfile}
        onExportNotes={exportNotes}
        onImportNotes={importNotes}
        onClearNotes={clearAllNotes}
      />

      <main className="max-w-xl mx-auto px-4 py-6 space-y-6">
        <Composer
          profile={profile}
          onSubmit={addNote}
          repostOf={repostNote ?? undefined}
          onCancelRepost={handleCancelRepost}
        />

        <Timeline
          notes={notes}
          profile={profile}
          onDelete={deleteNote}
          onTogglePin={togglePin}
          onUpdate={updateNote}
          onShare={handleShare}
          onRepost={handleRepost}
        />
      </main>

      <ShareModal
        note={shareNote}
        profile={profile}
        isOpen={!!shareNote}
        onOpenChange={(isOpen) => !isOpen && setShareNote(null)}
      />
    </div>
  );
}
