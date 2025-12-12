'use client';

import { createContext, useContext, ReactNode } from 'react';
import type { Profile } from '@/lib/types';
import { useLocalStorage } from './use-local-storage';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const defaultAvatar = PlaceHolderImages.find(img => img.id === 'default-avatar')?.imageUrl || 'https://picsum.photos/seed/10/96/96';

const defaultProfile: Profile = {
  displayName: 'Anonymous',
  username: 'anon',
  verified: false,
  avatarUrl: defaultAvatar
};

type ProfileContextType = {
  profile: Profile;
  setProfile: (profile: Profile | ((p: Profile) => Profile)) => void;
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useLocalStorage<Profile>('microjournal-profile', defaultProfile);

  return (
    <ProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
