
'use client';

import { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Download, Copy, Check, Loader2 } from 'lucide-react';
import type { Note, Profile } from '@/lib/types';
import { NoteCard } from './NoteCard';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import html2canvas from 'html2canvas';
import { useNotes } from '@/hooks/use-notes';

interface ShareModalProps {
  note: Note | null;
  profile: Profile;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

// We add repostedNote to the Note type for rendering purposes.
type RenderableNote = Note & { repostedNote?: Note };

export function ShareModal({ note, profile, isOpen, onOpenChange }: ShareModalProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { notes } = useNotes();

  const noteToRender = useMemo(() => {
    if (!note) return null;
    if (note.repostOfId) {
      const repostedNote = notes.find((n) => n.id === note.repostOfId);
      return { ...note, repostedNote };
    }
    return note;
  }, [note, notes]);

  const generateImage = useCallback(async () => {
    if (!exportRef.current) return;
    if (!noteToRender) return;

    setIsGenerating(true);
    try {
      // Short delay to ensure styles and images are loaded
      await new Promise((resolve) => setTimeout(resolve, 300));

      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        backgroundColor: null, // transparent background
        useCORS: true,
        allowTaint: true,
        logging: false,
      });

      canvas.toBlob((blob) => {
        if (blob) {
          setImageBlob(blob);
        }
        setIsGenerating(false);
      }, 'image/png');
    } catch (error) {
      console.error('Failed to generate image:', error);
      toast({ title: 'Failed to generate image', variant: 'destructive' });
      setIsGenerating(false);
    }
  }, [noteToRender, toast]);


  useEffect(() => {
    if (isOpen && noteToRender) {
      // Reset state when modal opens
      setImageBlob(null);
      setCopied(false);
      // Timeout to allow the modal to render before generating image
      setTimeout(() => {
        generateImage();
      }, 100);
    }
  }, [isOpen, noteToRender, generateImage]);


  const handleDownload = () => {
    if (!imageBlob || !note) return;

    const url = URL.createObjectURL(imageBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `note-${note.id.slice(0, 8)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Image downloaded!' });
  };

  const handleCopy = async () => {
    if (!imageBlob) return;

    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': imageBlob,
        }),
      ]);
      setCopied(true);
      toast({ title: 'Copied to clipboard!' });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast({ title: 'Failed to copy image', variant: 'destructive'});
    }
  };

  if (!noteToRender) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Note</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview Image */}
          <div className="p-4 bg-muted/50 rounded-lg min-h-[200px] flex items-center justify-center">
            {isGenerating && (
              <div className="flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            )}
            {!isGenerating && imageBlob && (
              <img
                src={URL.createObjectURL(imageBlob)}
                alt="Note preview"
                className="rounded-md w-full animate-fade-in"
              />
            )}
          </div>

          {/* Hidden export container */}
          <div className="fixed -left-[9999px] top-0 p-0 m-0">
            <div
              ref={exportRef}
              className="p-6 w-[600px]"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--secondary)) 100%)',
              }}
            >
              <NoteCard
                note={noteToRender}
                profile={profile}
                isExportMode
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleDownload}
              disabled={isGenerating || !imageBlob}
              className="flex-1"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download
            </Button>
            <Button
              onClick={handleCopy}
              disabled={isGenerating || !imageBlob}
              variant="outline"
              className="flex-1"
            >
              {copied ? (
                <Check className="w-4 h-4 mr-2 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 mr-2" />
              )}
              {copied ? 'Copied!' : 'Copy Image'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
