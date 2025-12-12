'use client';

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import type { Profile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const CHARACTER_LIMIT = 280;

interface ComposerProps {
  profile: Profile;
  onSubmit: (text: string) => void;
  initialText?: string;
  isEditing?: boolean;
  onCancel?: () => void;
}

export function Composer({
  profile,
  onSubmit,
  initialText = '',
  isEditing = false,
  onCancel,
}: ComposerProps) {
  const [text, setText] = useState(initialText);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const handleSubmit = () => {
    if (text.trim() && text.length <= CHARACTER_LIMIT) {
      onSubmit(text);
      if (!isEditing) {
        setText('');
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

    // Auto-capitalize first letter
    if (newText.length === 1) {
      newText = newText.charAt(0).toUpperCase();
    }

    // Auto-capitalize and space after a period
    newText = newText.replace(/\.\s*(\w)/g, (match, p1) => `. ${p1.toUpperCase()}`);
    
    // Auto-space after a period if followed by a non-space
    newText = newText.replace(/\.(?!\s|$)/g, '. ');

    // Auto-space after a comma
    newText = newText.replace(/,(?!\s)/g, ', ');

    setText(newText);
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

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'text-sm font-medium transition-colors',
                  isOverLimit && 'text-destructive',
                  isNearLimit && 'text-muted-foreground',
                  !isOverLimit && !isNearLimit && 'text-muted-foreground'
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
                disabled={!text.trim() || isOverLimit}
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
