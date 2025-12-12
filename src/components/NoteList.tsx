'use client';

import { useMemo } from 'react';
import { useNotes } from '@/hooks/use-notes';
import { NoteCard } from './NoteCard';
import { AnimatePresence, motion } from 'framer-motion';

export function NoteList() {
  const { notes } = useNotes();

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [notes]);

  if (notes.length === 0) {
    return (
      <div className="text-center p-16 text-muted-foreground bg-card">
        <h3 className="font-headline text-lg">Your journal is empty</h3>
        <p>Start writing your first note above!</p>
      </div>
    );
  }

  return (
    <div>
        {sortedNotes.map(note => (
            <NoteCard key={note.id} note={note} />
        ))}
    </div>
  );
}
