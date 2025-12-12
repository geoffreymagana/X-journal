
export type Note = {
  id: string;
  text: string;
  createdAt: string; // ISO timestamp
  editedAt?: string; // ISO timestamp
  pinned?: boolean;
  mediaUrls?: string[]; // Changed from mediaUrl to mediaUrls
  repostOfId?: string;
  bookmarked?: boolean;
  topics?: string[];
  isGhost?: boolean;
};

export const CHARACTER_LIMIT = 280;

export type Profile = {
  displayName: string;
  username: string; // without '@'
  verified: boolean;
  avatarUrl: string;
};

export const DEFAULT_PROFILE: Profile = {
  displayName: 'Anonymous',
  username: 'anonymous',
  verified: false,
  avatarUrl: '',
};
