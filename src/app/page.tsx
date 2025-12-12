'use client';

import { Composer } from '@/components/Composer';
import { FAB } from '@/components/FAB';
import { Header } from '@/components/Header';
import { ShareModal } from '@/components/ShareModal';
import { Timeline } from '@/components/Timeline';
import { useNotes } from '@/hooks/use-notes.tsx';
import { useProfile } from '@/hooks/use-profile.tsx';
import type { Note } from '@/lib/types';
import { useState } from 'react';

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
    handleShare,
    shareNote,
    setShareNote,
    repostNote,
    handleRepost,
    handleCancelRepost,
    setRepostNote,
    toggleBookmark,
    allTopics,
  } = useNotes();
  const {
    profile,
    setProfile: updateProfile,
    isLoaded: profileLoaded,
  } = useProfile();

  if (!notesLoaded || !profileLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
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
          allTopics={allTopics}
        />

        <Timeline
          notes={notes}
          profile={profile}
          onDelete={deleteNote}
          onTogglePin={togglePin}
          onUpdate={updateNote}
          onShare={handleShare}
          onRepost={handleRepost}
          onToggleBookmark={toggleBookmark}
        />
      </main>

      <ShareModal
        note={shareNote}
        profile={profile}
        isOpen={!!shareNote}
        onOpenChange={(isOpen) => !isOpen && setShareNote(null)}
      />
      <FAB />
    </div>
  );
}
