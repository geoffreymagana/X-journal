'use client';

import { useRef } from 'react';
import { Cog, Upload, Download, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ThemeToggle } from './ThemeToggle';
import type { Note, Profile } from '@/lib/types';

interface SettingsDialogProps {
  profile: Profile;
  onUpdateProfile: (profile: Profile | ((p: Profile) => Profile)) => void;
  onExportNotes: () => void;
  onImportNotes: (notes: Note[]) => void;
  onClearNotes: () => void;
}

export function SettingsDialog({
  profile,
  onUpdateProfile,
  onExportNotes,
  onImportNotes,
  onClearNotes,
}: SettingsDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result;
        if (typeof content === 'string') {
          const importedData = JSON.parse(content);
          if (Array.isArray(importedData)) {
            onImportNotes(importedData as Note[]);
          } else {
             toast({ title: "Import failed", description: "JSON file is not an array of notes.", variant: "destructive" });
          }
        }
      } catch (error) {
        toast({ title: "Import failed", description: "Could not parse JSON file.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
  };
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Cog className="h-5 w-5" />
          <span className="sr-only">Settings</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Settings</DialogTitle>
          <DialogDescription>
            Customize your profile and manage your notes.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="displayName" className="text-right">Display Name</Label>
            <Input id="displayName" value={profile.displayName} onChange={(e) => onUpdateProfile(p => ({ ...p, displayName: e.target.value }))} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="username" className="text-right">Username</Label>
            <Input id="username" value={profile.username} onChange={(e) => onUpdateProfile(p => ({ ...p, username: e.target.value }))} className="col-span-3" />
          </div>
          <div className="flex items-center space-x-2 justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="verified-switch">Verified Badge</Label>
              <p className="text-xs text-muted-foreground">Show a verified badge next to your name.</p>
            </div>
            <Switch id="verified-switch" checked={profile.verified} onCheckedChange={(checked) => onUpdateProfile(p => ({ ...p, verified: checked }))} />
          </div>
          <div className="flex items-center space-x-2 justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label>Theme</Label>
              <p className="text-xs text-muted-foreground">Select your preferred color theme.</p>
            </div>
            <ThemeToggle />
          </div>
          <div className="space-y-2 rounded-lg border p-4">
            <Label>Data Management</Label>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" /> Import JSON
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".json" className="hidden" />
              <Button variant="outline" size="sm" onClick={onExportNotes}>
                <Download className="mr-2 h-4 w-4" /> Export JSON
              </Button>
            </div>
          </div>
           <div className="space-y-2 rounded-lg border border-destructive/50 p-4">
             <Label className="text-destructive">Danger Zone</Label>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" >
                  <Trash2 className="mr-2 h-4 w-4" /> Clear All Notes
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all your notes.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onClearNotes}>Continue</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
