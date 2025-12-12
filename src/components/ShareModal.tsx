'use client';

import { useRef, useState, useEffect } from 'react';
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

interface ShareModalProps {
  note: Note | null;
  profile: Profile;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ShareModal({ note, profile, isOpen, onOpenChange }: ShareModalProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && note && exportRef.current) {
      generateImage();
    }
    return () => {
      setImageBlob(null);
      setCopied(false);
    };
  }, [isOpen, note]);

  const generateImage = async () => {
    if (!exportRef.current) return;

    setIsGenerating(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 100));

      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
        allowTaint: true,
        logging: false,
      });

      canvas.toBlob((blob) => {
        if (blob) {
          setImageBlob(blob);
        }
        setIsGenerating(false);
      }, 'image/png', 1.0);
    } catch (error) {
      console.error('Failed to generate image:', error);
      toast({ title: 'Failed to generate image', variant: 'destructive' });
      setIsGenerating(false);
    }
  };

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

  if (!note) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onOpenChange(false)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Note</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview Image */}
          {isGenerating && <div className="flex items-center justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div> }
          {!isGenerating && imageBlob && (
            <div className='p-4 bg-muted/50 rounded-lg'>
              <img src={URL.createObjectURL(imageBlob)} className="rounded-md w-full" />
            </div>
          )}

          {/* Hidden export container */}
          <div className="fixed -left-[9999px] top-0">
            <div
              ref={exportRef}
              className="p-6 rounded-xl w-[600px]"
              style={{
                background: 'linear-gradient(135deg, hsl(210 20% 98%) 0%, hsl(210 30% 95%) 100%)',
              }}
            >
              <NoteCard
                note={note}
                profile={profile}
                onDelete={() => {}}
                onTogglePin={() => {}}
                onEdit={() => {}}
                onShare={() => {}}
                isExportMode
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleDownload}
              disabled={isGenerating || !imageBlob}
              className="flex-1 bg-primary hover:bg-twitter-blue-hover"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download PNG
            </Button>
            <Button
              onClick={handleCopy}
              disabled={isGenerating || !imageBlob}
              variant="outline"
              className="flex-1"
            >
              {copied ? (
                <Check className="w-4 h-4 mr-2" />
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
