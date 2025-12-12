'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/use-profile.tsx';
import { useNotes } from '@/hooks/use-notes.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const CHAR_LIMIT = 280;

export function NoteComposer() {
  const [text, setText] = useState('');
  const { profile } = useProfile();
  const { addNote } = useNotes();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      addNote(text);
      setText('');
    }
  };

  const charCount = text.length;
  const progress = (charCount / CHAR_LIMIT) * 100;

  return (
    <div className="p-4 border-b border-border bg-card">
      <form onSubmit={handleSubmit} className="flex items-start space-x-4">
        <Avatar className="h-12 w-12">
            <Image
                src={profile.avatarUrl}
                alt={profile.displayName}
                width={48}
                height={48}
                className="rounded-full"
                data-ai-hint="profile avatar"
              />
          <AvatarFallback>{profile.displayName.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's happening?"
            className="w-full resize-none border-0 p-0 shadow-none focus-visible:ring-0 text-lg"
            rows={3}
          />
          <div className="mt-4 flex items-center justify-between">
            <div className="relative h-5 w-5">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 20 20">
                <circle
                  className="text-muted"
                  strokeWidth="2"
                  stroke="currentColor"
                  fill="transparent"
                  r="8"
                  cx="10"
                  cy="10"
                />
                <circle
                  className={progress > 100 ? 'text-destructive' : 'text-primary'}
                  strokeWidth="2"
                  strokeDasharray={`${progress * 2 * Math.PI * 8 / 100}, ${2 * Math.PI * 8}`}
                  stroke="currentColor"
                  fill="transparent"
                  r="8"
                  cx="10"
                  cy="10"
                />
              </svg>
              {progress > 80 && (
                <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold ${progress > 100 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {CHAR_LIMIT - charCount}
                </span>
                )}
            </div>

            <Button type="submit" disabled={!text.trim() || charCount > CHAR_LIMIT} className={cn("rounded-full font-bold", "btn-hover-lift")}>
              Post
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
