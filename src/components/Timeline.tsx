
'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Note, Profile } from '@/lib/types';
import { NoteCard } from './NoteCard';
import { Composer } from './Composer';
import { FileText } from 'lucide-react';
import { differenceInHours } from 'date-fns';
import { useNotes } from '@/hooks/use-notes';

interface TimelineProps {
  notes: Note[];
  profile: Profile;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onUpdate: (id: string, text: string, mediaUrls?: string[]) => void;
  onShare: (note: Note) => void;
  onRepost: (note: Note) => void;
  onToggleBookmark: (id: string) => void;
}

export function Timeline({
  notes,
  profile,
  onDelete,
  onTogglePin,
  onUpdate,
  onShare,
  onRepost,
  onToggleBookmark,
}: TimelineProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());
  const { allTopics } = useNotes();

  useEffect(() => {
    // Update 'now' every minute to re-evaluate ghost notes without causing too many re-renders
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const handleEdit = (id: string) => {
    setEditingId(id);
  };

  const handleSave = (id: string, text: string, mediaUrls?: string[]) => {
    onUpdate(id, text, mediaUrls);
    setEditingId(null);
  };
  
  const notesWithReposts = useMemo(() => {
    // Filter out expired ghost notes
    const visibleNotes = notes.filter(note => {
        if (!note.isGhost) return true;
        const hoursSinceCreation = differenceInHours(now, new Date(note.createdAt));
        return hoursSinceCreation < 24;
    });

    return visibleNotes.map(note => {
      if (note.repostOfId) {
        const repostedNote = notes.find(n => n.id === note.repostOfId);
        // This is a shallow copy, we are creating a new object to avoid mutation
        // and to add the repostedNote property.
        return { ...note, repostedNote }; 
      }
      return note;
    });
  }, [notes, now]);

  const sortedNotes = useMemo(() => {
    return [...notesWithReposts].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [notesWithReposts]);

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-1">No notes yet</h3>
        <p className="text-muted-foreground text-sm max-w-xs">
          Start writing your thoughts above. They'll appear here in your private timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sortedNotes.map((note, index) => (
        <div
          key={note.id}
          className="animate-fade-in"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          {editingId === note.id ? (
            <Composer
              profile={profile}
              onSubmit={(text, mediaUrls) => handleSave(note.id, text, mediaUrls)}
              initialText={note.text}
              initialMediaUrls={note.mediaUrls}
              isEditing
              onCancel={() => setEditingId(null)}
              allTopics={allTopics}
            />
          ) : (
            <NoteCard
              note={note}
              profile={profile}
              onDelete={onDelete}
              onTogglePin={onTogglePin}
              onEdit={handleEdit}
              onShare={onShare}
              onRepost={onRepost}
              onToggleBookmark={onToggleBookmark}
            />
          )}
        </div>
      ))}
    </div>
  );
}
