
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Song, PlayerState, RecommendedSong } from './types';
import MusicPlayer from './components/MusicPlayer';
import SongList from './components/SongList';
import RecommendationPanel from './components/RecommendationPanel';
import FileUpload from './components/FileUpload';
import { DEFAULT_ALBUM_ART } from './constants';
import { v4 as uuidv4 } from 'uuid'; // For unique song IDs

function App() {
  const [playlist, setPlaylist] = useState<Song[]>([]);
  const [currentSongIndex, setCurrentSongIndex] = useState<number | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>(PlayerState.STOPPED);
  const [volume, setVolume] = useState(0.8); // Default volume

  const currentSong = useMemo(() => {
    return currentSongIndex !== null ? playlist[currentSongIndex] : null;
  }, [playlist, currentSongIndex]);

  const handlePlayPause = useCallback(() => {
    if (!currentSong) return;

    setPlayerState((prevState) =>
      prevState === PlayerState.PLAYING ? PlayerState.PAUSED : PlayerState.PLAYING
    );
  }, [currentSong]);

  const handleNext = useCallback(() => {
    if (playlist.length === 0) return;
    setCurrentSongIndex((prevIndex) => {
      if (prevIndex === null || prevIndex === playlist.length - 1) {
        return 0; // Loop to the beginning
      }
      return prevIndex + 1;
    });
    setPlayerState(PlayerState.PLAYING);
  }, [playlist]);

  const handlePrev = useCallback(() => {
    if (playlist.length === 0) return;
    setCurrentSongIndex((prevIndex) => {
      if (prevIndex === null || prevIndex === 0) {
        return playlist.length - 1; // Loop to the end
      }
      return prevIndex - 1;
    });
    setPlayerState(PlayerState.PLAYING);
  }, [playlist]);

  const handleSelectSong = useCallback((index: number) => {
    setCurrentSongIndex(index);
    setPlayerState(PlayerState.PLAYING);
  }, []);

  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
  }, []);

  const handleSongEnd = useCallback(() => {
    if (playlist.length > 0) {
      handleNext();
    } else {
      setPlayerState(PlayerState.STOPPED);
      setCurrentSongIndex(null);
    }
  }, [playlist.length, handleNext]);

  const handleFilesSelected = useCallback((files: File[]) => {
    const newSongs: Song[] = files.map((file) => {
      // Basic parsing for title/artist from file name
      const fileName = file.name.split('.').slice(0, -1).join('.');
      let title = fileName;
      let artist = 'Unknown Artist';
      const parts = fileName.split(' - ');
      if (parts.length > 1) {
        artist = parts[0];
        title = parts.slice(1).join(' - ');
      }

      return {
        id: uuidv4(),
        title: title,
        artist: artist,
        album: 'Local Files',
        src: URL.createObjectURL(file),
        albumArt: DEFAULT_ALBUM_ART, // Placeholder for local files
      };
    });

    setPlaylist((prevPlaylist) => {
      const updatedPlaylist = [...prevPlaylist, ...newSongs];
      if (currentSongIndex === null && updatedPlaylist.length > 0) {
        setCurrentSongIndex(0); // Automatically play first song if playlist was empty
        setPlayerState(PlayerState.PLAYING);
      }
      return updatedPlaylist;
    });
  }, [currentSongIndex]);

  const handleAddRecommendedSongs = useCallback((recommendedSongs: RecommendedSong[]) => {
    const newSongs: Song[] = recommendedSongs.map((rec) => ({
      id: uuidv4(),
      title: rec.title,
      artist: rec.artist,
      album: 'Gemini Recommendations',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Placeholder audio for recommendations
      albumArt: 'https://picsum.photos/300/300?random=' + Math.floor(Math.random() * 100), // Random placeholder art
    }));

    setPlaylist((prevPlaylist) => {
      const updatedPlaylist = [...prevPlaylist, ...newSongs];
      if (currentSongIndex === null && updatedPlaylist.length > 0) {
        setCurrentSongIndex(0); // Automatically play first song if playlist was empty
        setPlayerState(PlayerState.PLAYING);
      }
      return updatedPlaylist;
    });
  }, [currentSongIndex]);

  // If playlist becomes empty, reset current song
  useEffect(() => {
    if (playlist.length === 0 && currentSongIndex !== null) {
      setCurrentSongIndex(null);
      setPlayerState(PlayerState.STOPPED);
    } else if (playlist.length > 0 && currentSongIndex === null) {
      // If songs are added and no song is selected, select the first one
      setCurrentSongIndex(0);
      // setPlayerState(PlayerState.PLAYING); // Decide if auto-play is desired
    }
  }, [playlist.length, currentSongIndex]);


  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 w-full">
      <h1 className="text-4xl font-extrabold text-indigo-400 mb-10 tracking-tight">
        Y.V.S Music Player
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-7xl">
        <div className="flex flex-col space-y-8">
          <FileUpload onFilesSelected={handleFilesSelected} />
          <MusicPlayer
            currentSong={currentSong}
            playerState={playerState}
            onPlayPause={handlePlayPause}
            onNext={handleNext}
            onPrev={handlePrev}
            onVolumeChange={handleVolumeChange}
            onSongEnd={handleSongEnd}
            volume={volume}
          />
        </div>
        <div className="flex flex-col space-y-8">
          <SongList playlist={playlist} currentSongIndex={currentSongIndex} onSelectSong={handleSelectSong} />
          <RecommendationPanel currentSong={currentSong} onAddRecommendedSongs={handleAddRecommendedSongs} />
        </div>
      </div>
    </div>
  );
}

export default App;
