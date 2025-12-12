
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Image as ImageIcon, X, Ghost, AtSign, Film } from 'lucide-react';
import type { Note, Profile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { NoteCard } from './NoteCard';
import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { ScrollArea } from './ui/scroll-area';
import { GiphyPicker } from './GiphyPicker';

const CHARACTER_LIMIT = 280;

interface ComposerProps {
  profile: Profile;
  onSubmit: (text: string, mediaUrls?: string[], repostOfId?: string, isGhost?: boolean) => void;
  initialText?: string;
  initialMediaUrls?: string[];
  isEditing?: boolean;
  onCancel?: () => void;
  repostOf?: Note;
  onCancelRepost?: () => void;
  allTopics?: string[];
}

export function Composer({
  profile,
  onSubmit,
  initialText = '',
  initialMediaUrls = [],
  isEditing = false,
  onCancel,
  repostOf,
  onCancelRepost,
  allTopics = [],
}: ComposerProps) {
  const [text, setText] = useState(initialText);
  const [mediaUrls, setMediaUrls] = useState<string[]>(initialMediaUrls);
  const [isGhost, setIsGhost] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [topicQuery, setTopicQuery] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing) {
      setText(initialText);
      setMediaUrls(initialMediaUrls);
    }
  }, [isEditing, initialText, initialMediaUrls]);
  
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
    if ((text.trim() || mediaUrls.length > 0 || repostOf) && text.length <= CHARACTER_LIMIT) {
      onSubmit(text, mediaUrls, repostOf?.id, isGhost);
      if (!isEditing) {
        setText('');
        setMediaUrls([]);
        setIsGhost(false);
        setTopicQuery(null);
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
      if (topicQuery !== null) {
        setTopicQuery(null);
      } else if (isEditing && onCancel) {
        onCancel();
      } else if (repostOf && onCancelRepost) {
        onCancelRepost();
      }
    }
  };

  const checkForTopic = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = textarea.value.substring(0, cursorPos);
    const topicMatch = textBeforeCursor.match(/([#@])(\w+)$/);

    if (topicMatch) {
      setTopicQuery(topicMatch[2].toLowerCase());
    } else {
      setTopicQuery(null);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newText = e.target.value;

    const isTyping = newText.length > text.length;
    const isPasting = newText.length - text.length > 1;

    if (isTyping && !isPasting) {
        // Auto-capitalize sentences
        if (text.length === 0) {
            newText = newText.charAt(0).toUpperCase() + newText.slice(1);
        } else {
            const lastChar = text.slice(-2);
            if (['. ', '! ', '? '].includes(lastChar)) {
                newText = text + newText.slice(text.length).charAt(0).toUpperCase() + newText.slice(text.length + 1);
            }
        }
        
        // Add space after punctuation
        newText = newText.replace(/([.,])(?=[^\s])/g, '$1 ');
    }
    setText(newText);
    checkForTopic();
  };

  const handleTopicSelect = (topic: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = textarea.value.substring(0, cursorPos);
    const topicMatch = textBeforeCursor.match(/([#@])(\w+)$/);
    
    if (topicMatch) {
      const topicPrefix = topicMatch[1];
      const query = topicMatch[2];
      const newText = 
        text.substring(0, cursorPos - query.length) +
        topic +
        text.substring(cursorPos);
      setText(newText + ' ');
      setTopicQuery(null);
      
      setTimeout(() => {
        const newCursorPos = cursorPos - query.length + topic.length + 1;
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    }
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    if (mediaUrls.length + files.length > 10) {
      toast({ title: 'You can upload a maximum of 10 images.', variant: 'destructive' });
      return;
    }

    Array.from(files).forEach(file => {
      if (file.size > 1024 * 1024 * 5) { // 5MB limit
        toast({ title: `Image ${file.name} is larger than 5MB.`, variant: 'destructive' });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setMediaUrls(prev => [...prev, event.target?.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSelectGif = (gifUrl: string) => {
    if (mediaUrls.length < 10) {
        setMediaUrls(prev => [...prev, gifUrl]);
    } else {
        toast({ title: 'You can upload a maximum of 10 images.', variant: 'destructive' });
    }
  };
  
  const removeImage = (urlToRemove: string) => {
    setMediaUrls(prev => prev.filter(url => url !== urlToRemove));
  };

  const remaining = CHARACTER_LIMIT - text.length;
  const isOverLimit = remaining < 0;
  const isNearLimit = remaining <= 20 && remaining >= 0;

  const filteredTopics = topicQuery
    ? allTopics.filter(t => t.toLowerCase().includes(topicQuery))
    : [];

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
          <Popover open={topicQuery !== null && filteredTopics.length > 0}>
            <PopoverAnchor>
              <textarea
                ref={textareaRef}
                value={text}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onClick={checkForTopic}
                onKeyUp={(e) => ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && checkForTopic()}
                placeholder="What's on your mind?"
                className={cn("w-full bg-transparent text-card-foreground placeholder:text-muted-foreground resize-none outline-none text-lg leading-relaxed min-h-[80px]", isGhost && "text-muted-foreground")}
                rows={1}
                autoFocus={isEditing || !!repostOf}
              />
            </PopoverAnchor>
            <PopoverContent className="w-64 p-1">
              <ScrollArea className="max-h-48">
                <div className="space-y-1">
                  {filteredTopics.map(topic => (
                    <button
                      key={topic}
                      onMouseDown={(e) => { e.preventDefault(); handleTopicSelect(topic); }}
                      className="w-full text-left p-2 rounded-md hover:bg-accent text-sm flex items-center gap-2"
                    >
                      <AtSign className="w-4 h-4 text-muted-foreground"/>
                      {topic}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>

          {mediaUrls.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {mediaUrls.map((url) => (
                <div key={url} className="relative">
                  <Image
                    src={url}
                    alt="Selected media"
                    width={250}
                    height={250}
                    className="rounded-lg object-cover w-full h-full aspect-square"
                    unoptimized={url.endsWith('.gif')}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-1 right-1 bg-black/50 hover:bg-black/75 text-white h-6 w-6"
                    onClick={() => removeImage(url)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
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
                disabled={mediaUrls.length >= 10}
              >
                <ImageIcon className="w-5 h-5" />
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                multiple
              />
              <GiphyPicker onSelectGif={handleSelectGif}>
                 <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground h-8 w-8"
                    disabled={mediaUrls.length >= 10}
                  >
                    <Film className="w-5 h-5" />
                 </Button>
              </GiphyPicker>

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
                disabled={(!text.trim() && mediaUrls.length === 0 && !repostOf) || isOverLimit}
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
