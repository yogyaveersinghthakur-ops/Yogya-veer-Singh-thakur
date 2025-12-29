
export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  src: string;
  albumArt?: string; // URL to album art image
}

export interface RecommendedSong {
  title: string;
  artist: string;
}

export interface GeminiResponseFormat {
  songs: RecommendedSong[];
}

export enum PlayerState {
  PLAYING = 'playing',
  PAUSED = 'paused',
  STOPPED = 'stopped',
}
