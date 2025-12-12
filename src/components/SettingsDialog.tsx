'use client';

import { useState, useRef } from 'react';
import { Settings, Upload, Trash2, Download, FileUp, Moon, Sun, Cog } from 'lucide-react';
import type { Profile, Note } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { ScrollArea } from './ui/scroll-area';


interface SettingsDialogProps {
  profile: Profile;
  onUpdateProfile: (profile: Profile | ((p: Profile) => Profile)) => void;
  onExportNotes: () => void;
  onImportNotes: (notes: Note[]) => void;
  onClearNotes: () => void;
  trigger?: React.ReactNode;
}

export function SettingsDialog({
  profile,
  onUpdateProfile,
  onExportNotes,
  onImportNotes,
  onClearNotes,
  trigger
}: SettingsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const { theme, setTheme } = useTheme();

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      toast({ title: 'Image must be less than 1MB', variant: 'destructive' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      onUpdateProfile(p => ({ ...p, avatarUrl: event.target?.result as string }));
      toast({ title: 'Avatar updated!' });
    };
    reader.readAsDataURL(file);
  };
  
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result;
        if (typeof content === 'string') {
          const importedData = JSON.parse(content);
          if (Array.isArray(importedData)) {
            onImportNotes(importedData as Note[]);
            toast({ title: "Notes imported successfully!" });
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

  const handleClear = () => {
    onClearNotes();
    toast({ title: 'All notes cleared', variant: "destructive" });
  };
  
  const onToggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
            <Button
            variant="ghost"
            size="sm"
            className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground"
            >
            <Cog className="h-5 w-5" />
            <span className="sr-only">Settings</span>
            </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[80vh]">
          <div className="space-y-6 p-6">
            {/* Profile Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-foreground">Profile</h3>

              <div className="flex items-center gap-4">
                <Avatar className="w-24 h-24 text-2xl">
                  {profile.avatarUrl ? (
                    <AvatarImage
                        src={profile.avatarUrl}
                        alt={profile.displayName}
                        width={96}
                        height={96}
                        data-ai-hint="profile avatar"
                      />
                  ) : null}
                  <AvatarFallback>{profile.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Avatar
                  </Button>
                  {profile.avatarUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onUpdateProfile(p => ({...p, avatarUrl: ''}))}
                      className="text-muted-foreground"
                    >
                      Remove
                    </Button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    value={profile.displayName}
                    onChange={(e) => onUpdateProfile(p => ({ ...p, displayName: e.target.value }))}
                    placeholder="Your name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-sm">
                      @
                    </span>
                    <Input
                      id="username"
                      value={profile.username}
                      onChange={(e) =>
                        onUpdateProfile(p => ({ ...p, username: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') }))
                      }
                      placeholder="username"
                      className="rounded-l-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="verified">Verified Badge</Label>
                    <p className="text-xs text-muted-foreground">Show blue checkmark</p>
                  </div>
                  <Switch
                    id="verified"
                    checked={profile.verified}
                    onCheckedChange={(checked) => onUpdateProfile(p => ({...p, verified: checked }))}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Appearance */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-foreground">Appearance</h3>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {theme === 'light' ? (
                    <Sun className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <Moon className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span className="text-sm">Dark Mode</span>
                </div>
                <Switch checked={theme === 'dark'} onCheckedChange={onToggleTheme} />
              </div>
            </div>

            <Separator />

            {/* Data */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-foreground">Data</h3>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onExportNotes}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Notes
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => importInputRef.current?.click()}
                >
                  <FileUp className="w-4 h-4 mr-2" />
                  Import Notes
                </Button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </div>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All Notes
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete all your notes.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClear}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter className="p-6 pt-0">
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
