
import React from 'react';
import { Song } from '../types';

interface SongListProps {
  playlist: Song[];
  currentSongIndex: number | null;
  onSelectSong: (index: number) => void;
}

const SongList: React.FC<SongListProps> = ({ playlist, currentSongIndex, onSelectSong }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-4xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-gray-100 mb-6">Playlist</h2>
      {playlist.length === 0 ? (
        <p className="text-gray-400 text-center">No songs in playlist. Upload some music!</p>
      ) : (
        <ul className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {playlist.map((song, index) => (
            <li
              key={song.id}
              className={`flex items-center p-3 rounded-md cursor-pointer transition-colors duration-200 ease-in-out
                          ${index === currentSongIndex ? 'bg-indigo-600 hover:bg-indigo-500 shadow-md' : 'bg-gray-700 hover:bg-gray-600'}`}
              onClick={() => onSelectSong(index)}
            >
              <div className="flex-grow mr-4">
                <p className={`text-lg font-medium ${index === currentSongIndex ? 'text-white' : 'text-gray-100'} truncate`}>
                  {song.title}
                </p>
                <p className={`text-sm ${index === currentSongIndex ? 'text-indigo-200' : 'text-gray-400'} truncate`}>
                  {song.artist} • {song.album}
                </p>
              </div>
              {index === currentSongIndex && (
                <svg className="w-6 h-6 text-white animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"></path>
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SongList;
