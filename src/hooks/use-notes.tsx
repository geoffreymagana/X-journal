
'use client';

import { useCallback, useState, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Note } from '@/lib/types';
import { useLocalStorage } from './use-local-storage';
import { useToast } from './use-toast';

const extractTopics = (text: string): string[] => {
  if (!text) return [];
  const regex = /([#@])(\w+)/g;
  const matches = text.match(regex);
  if (!matches) return [];
  // Return unique topics without the prefix
  return [...new Set(matches.map(match => match.substring(1)))];
}

export function useNotes() {
  const [notes, setNotes, isLoaded] = useLocalStorage<Note[]>('microjournal-notes', []);
  const { toast } = useToast();

  const [shareNote, setShareNote] = useState<Note | null>(null);
  const [repostNote, setRepostNote] = useState<Note | null>(null);

  const allTopics = useMemo(() => {
    const topics = new Set<string>();
    notes.forEach(note => {
      note.topics?.forEach(topic => topics.add(topic));
    });
    return Array.from(topics).sort();
  }, [notes]);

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


  const addNote = useCallback((text: string, mediaUrls?: string[], repostOfId?: string, isGhost?: boolean) => {
    const newNote: Note = {
      id: uuidv4(),
      text,
      createdAt: new Date().toISOString(),
      pinned: false,
      mediaUrls,
      repostOfId,
      bookmarked: false,
      topics: extractTopics(text),
      isGhost,
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
  }, [setNotes]);

  const updateNote = useCallback((id: string, text: string, mediaUrls?: string[]) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, text, mediaUrls, editedAt: new Date().toISOString(), topics: extractTopics(text) } : note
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
  
  const toggleBookmark = useCallback((id:string) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, bookmarked: !note.bookmarked } : note
      )
    );
    const isBookmarked = notes.find(n => n.id === id)?.bookmarked;
    toast({ title: isBookmarked ? "Bookmark removed" : "Note bookmarked" });
  }, [setNotes, notes, toast]);

  const importNotes = useCallback((newNotes: Note[]) => {
    if (Array.isArray(newNotes) && newNotes.every(n => n.id && n.createdAt)) {
      // Add bookmarked and topics property if it's missing
      const sanitizedNotes = newNotes.map(n => ({
        ...n, 
        mediaUrls: n.mediaUrls || (n.mediaUrl ? [n.mediaUrl] : []),
        bookmarked: n.bookmarked || false,
        topics: n.topics || extractTopics(n.text || '')
      }));
      setNotes(sanitizedNotes);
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
  
  return { 
    notes, 
    addNote, 
    updateNote, 
    deleteNote, 
    togglePin, 
    importNotes, 
    clearAllNotes, 
    exportNotes, 
    isLoaded,
    shareNote,
    setShareNote,
    handleShare,
    repostNote,
    setRepostNote,
    handleRepost,
    handleCancelRepost,
    toggleBookmark,
    allTopics,
  };
}
