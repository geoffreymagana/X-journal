'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useNotes } from '@/hooks/use-notes';
import { useProfile } from '@/hooks/use-profile';
import { Timeline } from '@/components/Timeline';
import { Header } from '@/components/Header';
import { Hash, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TopicPage() {
  const params = useParams();
  const router = useRouter();
  const topic = typeof params.topic === 'string' ? decodeURIComponent(params.topic) : '';

  const { notes, deleteNote, togglePin, updateNote, handleShare, handleRepost, toggleBookmark, isLoaded: notesLoaded } = useNotes();
  const { profile, isLoaded: profileLoaded } = useProfile();

  const topicNotes = useMemo(() => {
    if (!topic) return [];
    return notes.filter(note => note.topics?.includes(topic));
  }, [notes, topic]);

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
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-9 w-9">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </Button>
          <Hash className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">{topic}</h1>
        </div>

        {topicNotes.length > 0 ? (
          <Timeline
            notes={topicNotes}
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
            <h3 className="text-lg font-medium text-foreground mb-1">No notes for this topic</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Write a new note with #{topic} or @{topic} to add it here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
