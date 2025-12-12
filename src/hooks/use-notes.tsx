
'use client';

import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Note } from '@/lib/types';
import { useLocalStorage } from './use-local-storage';
import { useToast } from './use-toast';

export function useNotes() {
  const [notes, setNotes, isLoaded] = useLocalStorage<Note[]>('microjournal-notes', []);
  const { toast } = useToast();

  const addNote = useCallback((text: string, mediaUrl?: string, repostOfId?: string) => {
    const newNote: Note = {
      id: uuidv4(),
      text,
      createdAt: new Date().toISOString(),
      pinned: false,
      mediaUrl,
      repostOfId,
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
  }, [setNotes]);

  const updateNote = useCallback((id: string, text: string, mediaUrl?: string) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, text, mediaUrl, editedAt: new Date().toISOString() } : note
      )
    );
    toast({ title: "Note updated" });
  }, [setNotes, toast]);

  const deleteNote = useCallback((id: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
    toast({ title: "Note deleted", variant: "destructive" });
  }, [setNotes, toast]);

  const togglePin = useCallback((id:string) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    );
  }, [setNotes]);

  const importNotes = useCallback((newNotes: Note[]) => {
    if (Array.isArray(newNotes) && newNotes.every(n => n.id && n.createdAt)) {
      setNotes(newNotes);
      toast({ title: "Notes imported successfully!" });
    } else {
      toast({ title: "Import failed", description: "Invalid JSON file format.", variant: "destructive" });
    }
  }, [setNotes, toast]);

  const clearAllNotes = useCallback(() => {
    setNotes([]);
    toast({ title: "All notes cleared", variant: "destructive" });
  }, [setNotes, toast]);

  const exportNotes = useCallback(() => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(notes, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = 'microjournal-notes.json';
    link.click();
    toast({ title: 'Notes exported!' });
  }, [notes, toast]);
  
  return { notes, addNote, updateNote, deleteNote, togglePin, importNotes, clearAllNotes, exportNotes, isLoaded };
}
