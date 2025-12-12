'use client';

import { Header } from '@/components/Header';
import { NoteComposer } from '@/components/NoteComposer';
import { NoteList } from '@/components/NoteList';

export default function Home() {
  return (
    <div className="flex flex-col items-center w-full min-h-screen">
      <Header />
      <main className="w-full max-w-2xl px-4 py-6">
        <div className="w-full border-x border-b border-border">
          <NoteComposer />
          <NoteList />
        </div>
      </main>
    </div>
  );
}
