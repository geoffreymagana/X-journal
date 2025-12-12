'use client';

import { useMemo } from 'react';
import { Header } from '@/components/Header';
import { useNotes } from '@/hooks/use-notes';
import { useProfile } from '@/hooks/use-profile';
import Link from 'next/link';
import { MessageSquarePlus, Hash, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function TopicsPage() {
  const { allTopics, isLoaded: notesLoaded } = useNotes();
  const { profile, isLoaded: profileLoaded } = useProfile();
  const router = useRouter();

  const sortedTopics = useMemo(() => {
    return allTopics.sort((a, b) => a.localeCompare(b));
  }, [allTopics]);

  if (!notesLoaded || !profileLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header profile={profile} />
      <main className="max-w-xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-6">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-9 w-9">
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Button>
            <MessageSquarePlus className="w-6 h-6 text-foreground" />
            <h1 className="text-2xl font-bold text-foreground">Topics</h1>
        </div>

        {sortedTopics.length > 0 ? (
          <div className="space-y-4">
            {sortedTopics.map(topic => (
              <Link href={`/topics/${topic}`} key={topic}>
                <div className="bg-card px-6 py-4 rounded-lg card-shadow hover:card-shadow-hover transition-shadow flex items-center gap-3">
                  <Hash className="w-5 h-5 text-muted-foreground" />
                  <span className="font-medium text-card-foreground">{topic}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (

          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <MessageSquarePlus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">No topics yet</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Create topics in your notes using #hashtags or @mentions. They'll appear here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
