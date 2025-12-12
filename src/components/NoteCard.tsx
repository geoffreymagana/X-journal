
'use client';

import { format, formatDistanceToNowStrict } from 'date-fns';
import {
  MoreHorizontal,
  Share2,
  Trash2,
  Pin,
  PinOff,
  Pencil,
  Repeat,
  Bookmark,
  Clock,
} from 'lucide-react';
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
import Link from 'next/link';

const LinkifiedText = ({ text }: { text: string }) => {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
  const topicRegex = /([#@])(\w+)/g;

  const parts = text.split(topicRegex).filter(Boolean);

  return (
    <>
      {parts.map((part, i) => {
        if (part && part.match(urlRegex)) {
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
        if (part && part.match(/^([#@])(\w+)$/)) {
          const topic = part.substring(1);
          return (
            <Link key={i} href={`/topics/${topic}`} onClick={(e) => e.stopPropagation()}>
              <span className="text-primary hover:underline">{part}</span>
            </Link>
          );
        }
        return part;
      })}
    </>
  );
};


// We add repostedNote to the Note type for rendering purposes.
type RenderableNote = Note & { repostedNote?: Note };

interface NoteCardProps {
  note: RenderableNote;
  profile: Profile;
  onDelete?: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onEdit?: (id: string) => void;
  onShare?: (note: Note) => void;
  onRepost?: (note: Note) => void;
  onToggleBookmark?: (id: string) => void;
  isExportMode?: boolean;
  isEmbedded?: boolean;
}

export function NoteCard({
  note,
  profile,
  onDelete,
  onTogglePin,
  onEdit,
  onShare,
  onRepost,
  onToggleBookmark,
  isExportMode = false,
  isEmbedded = false,
}: NoteCardProps) {
  const formattedDate = format(new Date(note.createdAt), 'MMM d, yyyy · HH:mm');

  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  const canPerformActions =
    !isExportMode &&
    !isEmbedded &&
    onDelete &&
    onTogglePin &&
    onEdit &&
    onShare &&
    onRepost &&
    onToggleBookmark;
    
  const timeRemaining = note.isGhost ? formatDistanceToNowStrict(new Date(note.createdAt), { addSuffix: true }).replace('in', 'disappears in') : '';


  const mainCardContent = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-1 min-w-0 flex-wrap"
          onClick={stopPropagation}
        >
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

        {canPerformActions && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-accent"
                onClick={stopPropagation}
              >
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40"
              onClick={stopPropagation}
            >
              <DropdownMenuItem onClick={() => onToggleBookmark(note.id)}>
                <Bookmark className="mr-2 h-4 w-4" />
                {note.bookmarked ? 'Unbookmark' : 'Bookmark'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onShare(note)}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onRepost(note)}>
                <Repeat className="mr-2 h-4 w-4" />
                Repost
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
        <p className={cn("mt-2 leading-relaxed whitespace-pre-wrap break-words", note.isGhost ? "text-muted-foreground" : "text-card-foreground")}>
          <LinkifiedText text={note.text} />
        </p>
      )}

      {note.mediaUrls && note.mediaUrls.length > 0 && (
        <div className={cn(
          "mt-3 grid gap-2",
          note.mediaUrls.length > 1 ? "grid-cols-2" : "grid-cols-1",
        )} onClick={stopPropagation}>
          {note.mediaUrls.map((url) => (
            <div key={url} className="relative">
              <Image
                src={url}
                alt="Note media"
                width={500}
                height={500}
                className="rounded-lg object-cover w-full h-auto border border-border aspect-square"
                data-ai-hint="note image"
              />
            </div>
          ))}
        </div>
      )}

      {note.repostedNote && (
        <div
          className="mt-3 border border-border rounded-lg"
          onClick={stopPropagation}
        >
          <NoteCard note={note.repostedNote} profile={profile} isEmbedded />
        </div>
      )}
      
      {note.isGhost && !isEmbedded && (
        <div className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          <span>{timeRemaining}</span>
        </div>
      )}


      {canPerformActions && (
        <div
          className="flex justify-around items-center mt-4 -ml-2"
          onClick={stopPropagation}
        >
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-green-500/80 hover:bg-green-500/10"
            onClick={() => onRepost(note)}
          >
            <Repeat className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-blue-500/80 hover:bg-blue-500/10"
            onClick={() => onEdit(note.id)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'text-muted-foreground hover:text-yellow-500/80 hover:bg-yellow-500/10',
              note.pinned && 'text-yellow-500'
            )}
            onClick={() => onTogglePin(note.id)}
          >
            <Pin className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'text-muted-foreground hover:text-purple-500/80 hover:bg-purple-500/10',
              note.bookmarked && 'text-purple-500'
            )}
            onClick={() => onToggleBookmark(note.id)}
          >
            <Bookmark className="h-4 w-4" fill={note.bookmarked ? 'currentColor' : 'transparent'} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-primary/80 hover:bg-primary/10"
            onClick={() => onShare(note)}
          >
            <Share2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive/80 hover:bg-destructive/10"
            onClick={() => onDelete(note.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}

      {note.editedAt && !isExportMode && !note.isGhost && (
        <p className="mt-2 text-xs text-muted-foreground">
          Edited {format(new Date(note.editedAt), 'MMM d, yyyy · HH:mm')}
        </p>
      )}
    </>
  );

  return (
    <article
      className={cn(
        'bg-card transition-all duration-200',
        note.isGhost && !isEmbedded && 'border-dashed border-2 border-muted-foreground',
        !isEmbedded && 'rounded-lg p-4',
        !isExportMode && !isEmbedded && 'card-shadow hover:card-shadow-hover',
        isExportMode && 'export-shadow',
        note.pinned && !isExportMode && !isEmbedded && 'ring-2 ring-primary/20'
      )}
    >
      <div className="flex gap-3">
        {!isEmbedded && (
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
        )}

        {isEmbedded ? (
          <div className="p-3 w-full">{mainCardContent}</div>
        ) : (
          <div className="flex-1 min-w-0">{mainCardContent}</div>
        )}
      </div>
    </article>
  );
}

    