
'use client';

import { createContext, useContext, ReactNode, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Note } from '@/lib/types';
import { useLocalStorage } from './use-local-storage';
import { useToast } from './use-toast';

type NotesContextType = {
  notes: Note[];
  addNote: (text: string) => void;
  updateNote: (id: string, text: string) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  importNotes: (notes: Note[]) => void;
  clearAllNotes: () => void;
};

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useLocalStorage<Note[]>('microjournal-notes', []);
  const { toast } = useToast();

  const addNote = useCallback((text: string) => {
    const newNote: Note = {
      id: uuidv4(),
      text,
      createdAt: new Date().toISOString(),
      pinned: false,
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
  }, [setNotes]);

  const updateNote = useCallback((id: string, text: string) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, text, editedAt: new Date().toISOString() } : note
      )
    );
    toast({ title: "Note updated" });
  }, [setNotes, toast]);

  const deleteNote = useCallback((id: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
    toast({ title: "Note deleted", variant: "destructive" });
  }, [setNotes, toast]);

  const togglePin = useCallback((id: string) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    );
  }, [setNotes]);

  const importNotes = useCallback((newNotes: Note[]) => {
    // A simple validation for imported notes
    if (Array.isArray(newNotes) && newNotes.every(n => n.id && n.text && n.createdAt)) {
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
  
  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, togglePin, importNotes, clearAllNotes }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
}
