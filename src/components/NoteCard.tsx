
'use client';

import { format } from 'date-fns';
import { MoreHorizontal, Share2, Trash2, Pin, PinOff, Pencil } from 'lucide-react';
import type { Note, Profile } from '@/lib/types';
import { VerifiedBadge } from './VerifiedBadge';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import Image from 'next/image';

const LinkifiedText = ({ text }: { text: string }) => {
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
  const parts = text.split(urlRegex);

  return (
    <>
      {parts.map((part, i) => {
        if (part.match(urlRegex)) {
          const href = part.startsWith('www.') ? `https:// ${part}` : part;
          return (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </a>
          );
        }
        return part;
      })}
    </>
  );
};


interface NoteCardProps {
  note: Note;
  profile: Profile;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onEdit: (id: string) => void;
  onShare: (note: Note) => void;
  isExportMode?: boolean;
}

export function NoteCard({
  note,
  profile,
  onDelete,
  onTogglePin,
  onEdit,
  onShare,
  isExportMode = false,
}: NoteCardProps) {
  const formattedDate = format(new Date(note.createdAt), "MMM d, yyyy · HH:mm");

  return (
    <article
      className={cn(
        'bg-card rounded-lg p-4 transition-all duration-200',
        !isExportMode && 'card-shadow hover:card-shadow-hover',
        isExportMode && 'export-shadow',
        note.pinned && !isExportMode && 'ring-2 ring-primary/20'
      )}
    >
      <div className="flex gap-3">
        <Avatar className="w-12 h-12 text-base">
          {profile.avatarUrl ? (
            <AvatarImage
              src={profile.avatarUrl}
              alt={profile.displayName}
              width={48}
              height={48}
              data-ai-hint="profile avatar"
            />
          ) : null}
          <AvatarFallback>{profile.displayName.charAt(0)}</AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0 flex-wrap">
              <span className="font-semibold text-card-foreground truncate">
                {profile.displayName}
              </span>
              {profile.verified && <VerifiedBadge className="flex-shrink-0" />}
              <span className="text-muted-foreground text-sm truncate">
                @{profile.username}
              </span>
              <span className="text-muted-foreground text-sm">·</span>
              <time className="text-muted-foreground text-sm whitespace-nowrap">
                {formattedDate}
              </time>
              {note.pinned && !isExportMode && (
                <Pin className="w-3 h-3 text-primary ml-1 flex-shrink-0" />
              )}
            </div>

            {!isExportMode && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-accent"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => onShare(note)}>
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit(note.id)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onTogglePin(note.id)}>
                    {note.pinned ? (
                      <>
                        <PinOff className="mr-2 h-4 w-4" />
                        Unpin
                      </>
                    ) : (
                      <>
                        <Pin className="mr-2 h-4 w-4" />
                        Pin
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(note.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {note.text && (
            <p className="mt-2 text-card-foreground leading-relaxed whitespace-pre-wrap break-words">
              <LinkifiedText text={note.text} />
            </p>
          )}

          {note.mediaUrl && (
            <div className="mt-3">
              <Image
                src={note.mediaUrl}
                alt="Note media"
                width={500}
                height={500}
                className="rounded-lg object-cover w-full h-auto border border-border"
                data-ai-hint="note image"
              />
            </div>
          )}

          {note.editedAt && !isExportMode && (
            <p className="mt-2 text-xs text-muted-foreground">
              Edited {format(new Date(note.editedAt), "MMM d, yyyy · HH:mm")}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
