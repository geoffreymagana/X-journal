'use client';

import { Home, BookMarked, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SettingsDialog } from './SettingsDialog';
import { useProfile } from '@/hooks/use-profile';
import { useNotes } from '@/hooks/use-notes';

export function BottomNav() {
  const pathname = usePathname();
  const { profile } = useProfile();
  const { exportNotes, importNotes, clearAllNotes } = useNotes();
  const { setProfile: updateProfile } = useProfile();


  const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/bookmarks', icon: BookMarked, label: 'Bookmarks' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border md:hidden z-20">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center justify-center text-muted-foreground w-full h-full',
              pathname === item.href && 'text-primary'
            )}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-xs mt-1">{item.label}</span>
          </Link>
        ))}
        <div className="flex flex-col items-center justify-center text-muted-foreground w-full h-full">
            <SettingsDialog
              profile={profile}
              onUpdateProfile={updateProfile}
              onExportNotes={exportNotes}
              onImportNotes={importNotes}
              onClearNotes={clearAllNotes}
              trigger={
                <button className={cn('flex flex-col items-center justify-center text-muted-foreground w-full h-full')}>
                    <Settings className="w-6 h-6" />
                    <span className="text-xs mt-1">Settings</span>
                </button>
              }
            />
        </div>
      </div>
    </nav>
  );
}
