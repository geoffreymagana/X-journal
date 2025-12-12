'use client';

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

export function useProfile() {
  const [profile, setProfile, isLoaded] = useLocalStorage<Profile>('microjournal-profile', defaultProfile);

  return { profile, setProfile, isLoaded };
}
