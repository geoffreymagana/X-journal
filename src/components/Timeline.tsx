'use client';

import { useMemo } from 'react';
import type { Note, Profile } from '@/lib/types';
import { NoteCard } from './NoteCard';

interface TimelineProps {
  notes: Note[];
  profile: Profile;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onUpdate: (id: string, text: string) => void;
  onShare: (note: Note) => void;
}

export function Timeline({ notes, profile, onDelete, onTogglePin, onUpdate, onShare }: TimelineProps) {
  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [notes]);

  if (notes.length === 0) {
    return (
      <div className="text-center p-16 text-muted-foreground bg-card border rounded-lg">
        <h3 className="font-headline text-lg">Your journal is empty</h3>
        <p>Start writing your first note above!</p>
      </div>
    );
  }

  return (
    <div className="border border-border rounded-lg bg-card card-shadow overflow-hidden">
        {sortedNotes.map(note => (
            <NoteCard 
              key={note.id} 
              note={note} 
              profile={profile}
              onDelete={onDelete}
              onTogglePin={onTogglePin}
              onUpdate={onUpdate}
              onShare={onShare}
            />
        ))}
    </div>
  );
}
