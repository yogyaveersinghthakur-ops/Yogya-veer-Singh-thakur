
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Song, PlayerState } from '../types';
import { DEFAULT_ALBUM_ART } from '../constants';
import Button from './Button';

interface MusicPlayerProps {
  currentSong: Song | null;
  playerState: PlayerState;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (volume: number) => void;
  onSongEnd: () => void;
  volume: number;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({
  currentSong,
  playerState,
  onPlayPause,
  onNext,
  onPrev,
  onVolumeChange,
  onSongEnd,
  volume,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Update audio element when currentSong changes
  useEffect(() => {
    if (audioRef.current && currentSong) {
      audioRef.current.src = currentSong.src;
      audioRef.current.load(); // Load the new song
      if (playerState === PlayerState.PLAYING) {
        audioRef.current.play().catch(e => console.error("Error playing audio:", e));
      } else {
        audioRef.current.pause();
      }
    } else if (!currentSong && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
  }, [currentSong, playerState]);

  // Handle play/pause state
  useEffect(() => {
    if (!audioRef.current) return;

    if (playerState === PlayerState.PLAYING) {
      audioRef.current.play().catch(e => console.error("Error playing audio:", e));
    } else {
      audioRef.current.pause();
    }
  }, [playerState]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  }, []);

  const handleEnded = useCallback(() => {
    onSongEnd();
  }, [onSongEnd]);

  const handleProgressChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = parseFloat(e.target.value);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  }, []);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-6 w-full max-w-4xl mx-auto">
      <audio ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        preload="auto"
      />

      <img
        src={currentSong?.albumArt || DEFAULT_ALBUM_ART}
        alt="Album Art"
        className="w-40 h-40 object-cover rounded-md shadow-md flex-shrink-0"
      />

      <div className="flex flex-col flex-grow w-full md:w-auto">
        <div className="text-center md:text-left mb-4">
          <h3 className="text-2xl font-bold text-gray-100 truncate">
            {currentSong ? currentSong.title : 'No song selected'}
          </h3>
          <p className="text-md text-gray-400 truncate">
            {currentSong ? currentSong.artist : 'Unknown Artist'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center space-x-3 w-full mb-4">
          <span className="text-gray-400 text-xs w-10 text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleProgressChange}
            className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 thumb-indigo"
            style={{
              background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${(currentTime / duration) * 100}%, #4b5563 ${(currentTime / duration) * 100}%, #4b5563 100%)`
            }}
            disabled={!currentSong}
          />
          <span className="text-gray-400 text-xs w-10 text-left">{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center space-x-4 mb-4">
          <Button onClick={onPrev} variant="ghost" className="p-2" disabled={!currentSong}>
            <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M7 6l-5 4.5 5 4.5v-3h11v-3H7V6zm14-2H3v2h18V4z"></path></svg>
          </Button>
          <Button onClick={onPlayPause} variant="primary" className="p-3 rounded-full" disabled={!currentSong}>
            {playerState === PlayerState.PLAYING ? (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M8 7h3v10H8zm5 0h3v10h-3z"></path></svg>
            ) : (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M7 6v12l10-6z"></path></svg>
            )}
          </Button>
          <Button onClick={onNext} variant="ghost" className="p-2" disabled={!currentSong}>
            <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17 6l5 4.5-5 4.5v-3H6v-3h11V6zM3 4v2h18V4H3z"></path></svg>
          </Button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center justify-center space-x-3 w-full">
          <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M14 3.23c2.72-.73 5.46.75 6.43 3.5.2.55-.13 1.14-.7 1.25-.43.08-.85-.18-1-.6-.62-1.65-2.61-2.69-4.32-2.14-.54.18-.7.75-.41 1.22.3.48.9.61 1.34.34.8-.47 1.77-.14 2.1 1.07.25.9-.6 1.83-1.68 1.93-.56.05-.98.53-.98 1.09s.42 1.04.98 1.09c1.08.1 1.93 1.03 1.68 1.93-.33 1.21-1.3 1.54-2.1 1.07-.44-.27-1.04-.14-1.34.34-.29.47-.13 1.04.41 1.22 1.7.55 3.7.01 4.32-2.14.15-.55-.18-1.12-.7-1.25-1.15-.22-2.14-.6-2.91-1.16-.3-.21-.57-.45-.83-.71-.27.26-.54.5-.83.71-.77.56-1.76.94-2.91 1.16-.52.13-.85.7-.7 1.25.97 2.75 3.71 4.23 6.43 3.5 3.63-.98 5.75-4.43 5.75-8s-2.12-7.02-5.75-8zm-7 15V9h-4V7h4V1h2v6h4v2h-4v6h-2z"></path></svg>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 thumb-indigo"
            style={{
              background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${volume * 100}%, #4b5563 ${volume * 100}%, #4b5563 100%)`
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
