'use client';

import { useNotes } from '@/hooks/use-notes.tsx';
import { useProfile } from '@/hooks/use-profile.tsx';
import { Timeline } from '@/components/Timeline';
import { Header } from '@/components/Header';
import { useMemo } from 'react';
import { BookMarked } from 'lucide-react';
import { FAB } from '@/components/FAB';

export default function BookmarksPage() {
  const { notes, deleteNote, togglePin, updateNote, handleShare, handleRepost, toggleBookmark, isLoaded: notesLoaded } =
    useNotes();
  const { profile, isLoaded: profileLoaded } = useProfile();

  const bookmarkedNotes = useMemo(() => {
    return notes.filter((note) => note.bookmarked);
  }, [notes]);

  if (!notesLoaded || !profileLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Header profile={profile} />

      <main className="max-w-xl mx-auto px-4 py-6">
        {bookmarkedNotes.length > 0 ? (
          <Timeline
            notes={bookmarkedNotes}
            profile={profile}
            onDelete={deleteNote}
            onTogglePin={togglePin}
            onUpdate={updateNote}
            onShare={handleShare}
            onRepost={handleRepost}
            onToggleBookmark={toggleBookmark}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <BookMarked className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">No bookmarks yet</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              You can bookmark notes to save them for later. They'll appear here.
            </p>
          </div>
        )}
      </main>

      <FAB />
    </div>
  );
}
