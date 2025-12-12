'use client';

import { Plus } from 'lucide-react';
import { Button } from './ui/button';
import { useNotes } from '@/hooks/use-notes';

export function FAB() {
  const { setRepostNote } = useNotes();

  const handleClick = () => {
    setRepostNote(null); // Clear any repost state
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Ideally, focus the composer textarea. This is tricky across components.
    // A potential solution would be a shared state/context for focus management.
  };

  return (
    <div className="fixed bottom-20 right-4 md:hidden z-20">
      <Button
        size="icon"
        className="w-14 h-14 rounded-full bg-primary hover:bg-twitter-blue-hover text-primary-foreground shadow-lg"
        onClick={handleClick}
      >
        <Plus className="w-6 h-6" />
      </Button>
    </div>
  );
}
