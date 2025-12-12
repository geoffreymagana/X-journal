'use client';

import { useState } from 'react';
import Image from 'next/image';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Pin, PinOff, Share2, Pencil, Trash2, MoreHorizontal } from 'lucide-react';

import type { Note } from '@/lib/types';
import { useProfile } from '@/hooks/use-profile.tsx';
import { useNotes } from '@/hooks/use-notes.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VerifiedBadge } from './VerifiedBadge';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ShareModal } from './ShareModal';

interface NoteCardProps {
  note: Note;
}

export function NoteCard({ note }: NoteCardProps) {
  const { profile } = useProfile();
  const { deleteNote, togglePin } = useNotes();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const timestamp = formatDistanceToNow(parseISO(note.createdAt), { addSuffix: true });
  const formattedTimestamp = new Date(note.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }) + ' · ' + new Date(note.createdAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  return (
    <>
      <div className="flex space-x-4 p-4 border-b border-border bg-card hover:bg-secondary/50 transition-colors duration-200">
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
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-bold font-headline hover:underline">{profile.displayName}</span>
              {profile.verified && <VerifiedBadge />}
              <span className="text-muted-foreground">@{profile.username}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground hover:underline" title={formattedTimestamp}>{timestamp}</span>
              {note.pinned && <Pin className="h-4 w-4 text-muted-foreground ml-2" />}
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => togglePin(note.id)}>
                  {note.pinned ? <PinOff className="mr-2 h-4 w-4" /> : <Pin className="mr-2 h-4 w-4" />}
                  <span>{note.pinned ? 'Unpin' : 'Pin'}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsShareModalOpen(true)}>
                  <Share2 className="mr-2 h-4 w-4" />
                  <span>Share</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="whitespace-pre-wrap text-base mt-1">{note.text}</p>
        </div>
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your note.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteNote(note.id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ShareModal
        isOpen={isShareModalOpen}
        onOpenChange={setIsShareModalOpen}
        note={note}
      />
    </>
  );
}
