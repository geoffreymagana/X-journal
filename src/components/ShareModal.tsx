'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Download, Loader2 } from 'lucide-react';
import type { Note, Profile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { VerifiedBadge } from './VerifiedBadge';
import Image from 'next/image';
import { useTheme } from 'next-themes';

interface ShareModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  note: Note | null;
  profile: Profile;
}

const NoteCardForExport = ({ note, profile, theme }: { note: Note, profile: Profile, theme: string | undefined }) => {
  if (!note) return null;
  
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
    <div className={`w-[600px] p-12 ${theme === 'dark' ? 'dark bg-background' : 'bg-card'}`}>
        <div className="flex space-x-6">
          <div className="flex-shrink-0">
             <Image
                src={profile.avatarUrl}
                alt={profile.displayName}
                width={96}
                height={96}
                className="rounded-full"
                data-ai-hint="profile avatar"
              />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold font-headline">{profile.displayName}</span>
              {profile.verified && <VerifiedBadge className="h-8 w-8" />}
            </div>
            <span className="text-2xl text-muted-foreground">@{profile.username}</span>
          </div>
        </div>
        <p className="whitespace-pre-wrap text-4xl mt-6 leading-tight">{note.text}</p>
        <p className="text-2xl text-muted-foreground mt-8">{formattedTimestamp}</p>
    </div>
  );
};


export function ShareModal({ isOpen, onOpenChange, note, profile }: ShareModalProps) {
  const { toast } = useToast();
  const exportRef = useRef<HTMLDivElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { theme } = useTheme();

  const generateImage = useCallback(async () => {
    if (!exportRef.current || isGenerating || !note) return;
    setIsGenerating(true);
    setPreviewImage(null);
    
    // Allow time for component to render with correct theme
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme === 'dark' ? 'hsl(222.2 84% 4.9%)' : 'hsl(0 0% 100%)',
      });
      setPreviewImage(canvas.toDataURL('image/png'));
    } catch (error) {
      console.error('Error generating image:', error);
      toast({
        title: 'Error Generating Image',
        description: 'Could not generate the note screenshot. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, toast, theme, note]);
  
  useEffect(() => {
    if(isOpen) {
        generateImage();
    }
  }, [isOpen, generateImage]);

  const handleDownload = () => {
    if (!previewImage || !note) return;
    const link = document.createElement('a');
    link.href = previewImage;
    link.download = `microjournal-note-${note.id}.png`;
    link.click();
    toast({ title: 'Image downloaded!' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Share Note</DialogTitle>
          <DialogDescription>
            Preview your shareable image. Click download to save it.
          </DialogDescription>
        </DialogHeader>
        
        <div className="fixed -left-[9999px] top-0">
          <div ref={exportRef}>
            {note && <NoteCardForExport note={note} profile={profile} theme={theme} />}
          </div>
        </div>

        <div className="my-4 p-4 bg-muted/50 rounded-lg flex items-center justify-center min-h-[300px]">
          {isGenerating && (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p>Generating preview...</p>
            </div>
          )}
          {previewImage && (
            <img
              src={previewImage}
              alt="Note preview"
              className="max-w-full h-auto rounded-md shadow-lg"
            />
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleDownload} disabled={isGenerating || !previewImage}>
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
