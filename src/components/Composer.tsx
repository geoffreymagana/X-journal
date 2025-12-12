
'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, X, Ghost } from 'lucide-react';
import type { Note, Profile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { NoteCard } from './NoteCard';

const CHARACTER_LIMIT = 280;

interface ComposerProps {
  profile: Profile;
  onSubmit: (text: string, mediaUrl?: string, repostOfId?: string, isGhost?: boolean) => void;
  initialText?: string;
  initialMediaUrl?: string;
  isEditing?: boolean;
  onCancel?: () => void;
  repostOf?: Note;
  onCancelRepost?: () => void;
}

export function Composer({
  profile,
  onSubmit,
  initialText = '',
  initialMediaUrl = '',
  isEditing = false,
  onCancel,
  repostOf,
  onCancelRepost,
}: ComposerProps) {
  const [text, setText] = useState(initialText);
  const [mediaUrl, setMediaUrl] = useState(initialMediaUrl);
  const [isGhost, setIsGhost] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setText(initialText);
    setMediaUrl(initialMediaUrl);
  }, [initialText, initialMediaUrl]);
  
  useEffect(() => {
    if (repostOf && textareaRef.current) {
       textareaRef.current.focus();
    }
  }, [repostOf]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const handleSubmit = () => {
    if ((text.trim() || mediaUrl || repostOf) && text.length <= CHARACTER_LIMIT) {
      onSubmit(text, mediaUrl, repostOf?.id, isGhost);
      if (!isEditing) {
        setText('');
        setMediaUrl('');
        setIsGhost(false);
        onCancelRepost?.();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      if (isEditing && onCancel) {
        onCancel();
      } else if (repostOf && onCancelRepost) {
        onCancelRepost();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newText = e.target.value;

    const isTyping = Math.abs(newText.length - text.length) <= 2;

    if (isTyping) {
      if (newText.length === 1 && !text) {
        newText = newText.charAt(0).toUpperCase();
      }
      newText = newText.replace(/\.\s*(\w)/g, (match, p1) => `. ${p1.toUpperCase()}`);
      newText = newText.replace(/\.(?!\s|$)/g, '. ');
      newText = newText.replace(/,(?!\s)/g, ', ');
    }
    setText(newText);
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024 * 5) { // 5MB limit
      toast({ title: 'Image must be less than 5MB', variant: 'destructive' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setMediaUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const remaining = CHARACTER_LIMIT - text.length;
  const isOverLimit = remaining < 0;
  const isNearLimit = remaining <= 20 && remaining >= 0;

  return (
    <div className={cn("bg-card rounded-lg p-4 card-shadow transition-all", isGhost && "border-dashed border-2 border-muted-foreground")}>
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
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="What's on your mind?"
            className={cn("w-full bg-transparent text-card-foreground placeholder:text-muted-foreground resize-none outline-none text-lg leading-relaxed min-h-[80px]", isGhost && "text-muted-foreground")}
            rows={1}
            autoFocus={isEditing || !!repostOf}
          />

          {mediaUrl && (
            <div className="mt-3 relative">
              <Image
                src={mediaUrl}
                alt="Selected media"
                width={500}
                height={500}
                className="rounded-lg object-cover w-full h-auto max-h-80"
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/75 text-white h-8 w-8"
                onClick={() => setMediaUrl('')}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          {repostOf && (
            <div className="mt-3 border border-border rounded-lg p-3 relative">
               <NoteCard
                  note={repostOf}
                  profile={profile}
                  isEmbedded
               />
               {onCancelRepost && (
                <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-1 right-1 bg-black/50 hover:bg-black/75 text-white h-6 w-6"
                    onClick={onCancelRepost}
                >
                    <X className="w-4 h-4" />
                </Button>
               )}
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground h-8 w-8"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon className="w-5 h-5" />
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
               <Button
                variant="ghost"
                size="icon"
                className={cn("text-muted-foreground h-8 w-8", isGhost && "text-primary bg-primary/10")}
                onClick={() => setIsGhost(!isGhost)}
              >
                <Ghost className="w-5 h-5" />
              </Button>

              <span
                className={cn(
                  'text-sm font-medium transition-colors',
                  isOverLimit ? 'text-destructive' : isNearLimit ? 'text-muted-foreground' : 'text-transparent'
                )}
              >
                {remaining}
              </span>
              {isOverLimit && (
                <span className="text-xs text-destructive">Too long!</span>
              )}
            </div>

            <div className="flex gap-2">
              {isEditing && onCancel && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onCancel}
                  className="text-muted-foreground"
                >
                  Cancel
                </Button>
              )}
              <Button
                onClick={handleSubmit}
                disabled={(!text.trim() && !mediaUrl && !repostOf) || isOverLimit}
                size="sm"
                className="bg-primary hover:bg-twitter-blue-hover text-primary-foreground rounded-full px-4 btn-hover-lift"
              >
                <Send className="w-4 h-4 mr-2" />
                {isEditing ? 'Save' : 'Post'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
