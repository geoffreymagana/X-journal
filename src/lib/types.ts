export type Note = {
  id: string;
  text: string;
  createdAt: string; // ISO timestamp
  editedAt?: string; // ISO timestamp
  pinned?: boolean;
};

export type Profile = {
  displayName: string;
  username: string; // without '@'
  verified: boolean;
  avatarUrl: string;
};
