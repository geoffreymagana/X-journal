'use client';

import { useState, useMemo } from 'react';
import type { Note, Profile } from '@/lib/types';
import { NoteCard } from './NoteCard';
import { Composer } from './Composer';
import { FileText } from 'lucide-react';

interface TimelineProps {
  notes: Note[];
  profile: Profile;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onUpdate: (id: string, text: string, mediaUrl?: string) => void;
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

  const handleEdit = (id: string) => {
    setEditingId(id);
  };

  const handleSave = (id: string, text: string, mediaUrl?: string) => {
    onUpdate(id, text, mediaUrl);
    setEditingId(null);
  };
  
  const notesWithReposts = useMemo(() => {
    return notes.map(note => {
      if (note.repostOfId) {
        const repostedNote = notes.find(n => n.id === note.repostOfId);
        // This is a shallow copy, we are creating a new object to avoid mutation
        // and to add the repostedNote property.
        return { ...note, repostedNote }; 
      }
      return note;
    });
  }, [notes]);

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
              onSubmit={(text, mediaUrl) => handleSave(note.id, text, mediaUrl)}
              initialText={note.text}
              initialMediaUrl={note.mediaUrl}
              isEditing
              onCancel={() => setEditingId(null)}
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
