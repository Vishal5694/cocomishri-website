export interface LullabyPlaylist {
  title: string;
  description: string;
  spotifyUrl: string;
}

export const PLAYLISTS: LullabyPlaylist[] = [];

export const LULLABIES_PAGE_COPY = {
  title: "Mishri lullabies",
  description: "Playlists for naps, play and car rides.",
  eyebrow: "OUR STORY",
  emptyMessage: "Our first playlists are on the way.",
} as const;
