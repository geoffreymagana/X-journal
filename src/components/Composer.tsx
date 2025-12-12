
'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, X } from 'lucide-react';
import type { Profile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';

const CHARACTER_LIMIT = 280;

interface ComposerProps {
  profile: Profile;
  onSubmit: (text: string, mediaUrl?: string) => void;
  initialText?: string;
  initialMediaUrl?: string;
  isEditing?: boolean;
  onCancel?: () => void;
}

export function Composer({
  profile,
  onSubmit,
  initialText = '',
  initialMediaUrl = '',
  isEditing = false,
  onCancel,
}: ComposerProps) {
  const [text, setText] = useState(initialText);
  const [mediaUrl, setMediaUrl] = useState(initialMediaUrl);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();


  useEffect(() => {
    setText(initialText);
    setMediaUrl(initialMediaUrl);
  }, [initialText, initialMediaUrl]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const handleSubmit = () => {
    if ((text.trim() || mediaUrl) && text.length <= CHARACTER_LIMIT) {
      onSubmit(text, mediaUrl);
      if (!isEditing) {
        setText('');
        setMediaUrl('');
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape' && onCancel) {
      onCancel();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newText = e.target.value;

    // Only apply auto-formatting if the change is small (i.e., not a paste)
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
    <div className="bg-card rounded-lg p-4 card-shadow">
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
            className="w-full bg-transparent text-card-foreground placeholder:text-muted-foreground resize-none outline-none text-lg leading-relaxed min-h-[80px]"
            rows={1}
            autoFocus={isEditing}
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
                accept="image/*,video/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              <span
                className={cn(
                  'text-sm font-medium transition-colors',
                  isOverLimit && 'text-destructive',
                  isNearLimit && 'text-muted-foreground'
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
                disabled={(!text.trim() && !mediaUrl) || isOverLimit}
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
