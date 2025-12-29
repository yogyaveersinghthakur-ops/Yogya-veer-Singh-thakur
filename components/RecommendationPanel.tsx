
import React, { useState, useCallback } from 'react';
import { Song, RecommendedSong } from '../types';
import { getRecommendations } from '../services/geminiService';
import Button from './Button';
import { API_KEY_MISSING_MESSAGE } from '../constants';
import Modal from './Modal';

interface RecommendationPanelProps {
  currentSong: Song | null;
  onAddRecommendedSongs: (songs: RecommendedSong[]) => void;
}

const RecommendationPanel: React.FC<RecommendationPanelProps> = ({
  currentSong,
  onAddRecommendedSongs,
}) => {
  const [prompt, setPrompt] = useState('');
  const [recommendations, setRecommendations] = useState<RecommendedSong[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleGetRecommendations = useCallback(async (recommendationPrompt: string) => {
    setError(null);
    setLoading(true);
    setRecommendations([]);
    if (!process.env.API_KEY) {
      setError(API_KEY_MISSING_MESSAGE);
      setIsModalOpen(true);
      setLoading(false);
      return;
    }
    try {
      const result = await getRecommendations(recommendationPrompt);
      setRecommendations(result.songs);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Failed to fetch recommendations: ${errorMessage}`);
      setIsModalOpen(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGetByCurrentSong = useCallback(() => {
    if (currentSong) {
      const recommendationPrompt = `songs similar to "${currentSong.title}" by ${currentSong.artist}`;
      handleGetRecommendations(recommendationPrompt);
    }
  }, [currentSong, handleGetRecommendations]);

  const handleGetByMood = useCallback(() => {
    if (prompt.trim()) {
      handleGetRecommendations(prompt);
    }
  }, [prompt, handleGetRecommendations]);

  const handleAddAllToPlaylist = useCallback(() => {
    if (recommendations.length > 0) {
      onAddRecommendedSongs(recommendations);
      setRecommendations([]); // Clear recommendations after adding
    }
  }, [recommendations, onAddRecommendedSongs]);

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-4xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-gray-100 mb-6">Music Recommendations (Gemini AI)</h2>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., 'upbeat workout songs' or 'chill jazz for studying'"
          className="flex-grow bg-gray-700 text-gray-100 placeholder-gray-400 border border-gray-600 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={loading}
        />
        <Button onClick={handleGetByMood} disabled={loading || !prompt.trim()} variant="primary">
          {loading && prompt.trim() ? 'Getting...' : 'Get by Mood'}
        </Button>
      </div>

      <div className="flex justify-center md:justify-start mb-6">
        <Button
          onClick={handleGetByCurrentSong}
          disabled={loading || !currentSong}
          variant="secondary"
          className="w-full md:w-auto"
        >
          {loading && currentSong ? 'Getting...' : `Get similar to "${currentSong?.title || 'Current Song'}"`}
        </Button>
      </div>

      {loading && (
        <div className="flex items-center justify-center text-indigo-400 mt-4">
          <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Generating recommendations...
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="mt-6 border-t border-gray-700 pt-6">
          <h3 className="text-xl font-semibold text-gray-100 mb-4">Suggested Songs:</h3>
          <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {recommendations.map((rec, index) => (
              <li key={index} className="bg-gray-700 p-3 rounded-md flex items-center justify-between">
                <div className="flex-grow">
                  <p className="text-lg text-gray-100 font-medium truncate">{rec.title}</p>
                  <p className="text-sm text-gray-400 truncate">{rec.artist}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button onClick={handleAddAllToPlaylist} variant="primary" fullWidth className="mt-4">
            Add All to Playlist
          </Button>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Recommendation Error">
        <p>{error}</p>
        {error === API_KEY_MISSING_MESSAGE && (
          <p className="mt-2">
            Please refer to the documentation on how to set environment variables for your specific setup.
            For development, you might use a `.env` file or similar mechanisms.
          </p>
        )}
      </Modal>
    </div>
  );
};

export default RecommendationPanel;
