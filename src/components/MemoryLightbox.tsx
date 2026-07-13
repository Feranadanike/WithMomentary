import React, { useEffect, useRef } from 'react';
import { Memory } from '../types';
import { X, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

interface MemoryLightboxProps {
  isOpen: boolean;
  memory: Memory | null;
  allMemories: Memory[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

const MemoryLightbox: React.FC<MemoryLightboxProps> = ({
  isOpen,
  memory,
  allMemories,
  currentIndex,
  onClose,
  onNavigate,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = React.useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasMedia = memory && (memory.imageUrl || memory.audioUrl || memory.videoUrl);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onNavigate('prev');
      } else if (e.key === 'ArrowRight') {
        onNavigate('next');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, onNavigate]);

  // Handle audio playback
  const toggleAudioPlayback = () => {
    if (!audioRef.current) return;
    
    if (isPlayingAudio) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlayingAudio(!isPlayingAudio);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.onended = () => setIsPlayingAudio(false);
    }
  }, [memory]);

  if (!isOpen || !memory) return null;

  const hasNext = currentIndex < allMemories.length - 1;
  const hasPrev = currentIndex > 0;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm transition-opacity duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all backdrop-blur-sm"
      >
        <X className="w-6 h-6 text-white" />
      </button>

      {/* Navigation buttons */}
      {hasPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate('prev');
          }}
          className="absolute left-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all backdrop-blur-sm"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
      )}

      {hasNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate('next');
          }}
          className="absolute right-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all backdrop-blur-sm"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Media content */}
      <div
        className="max-w-7xl w-full h-full flex items-center justify-center p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-h-full flex flex-col items-center justify-center">
          {/* Image */}
          {memory.imageUrl && (
            <div className="max-w-full max-h-[85vh] flex items-center justify-center mb-4">
              <img
                src={memory.imageUrl}
                alt={memory.title || 'Memory'}
                className="max-w-full max-h-[85vh] object-contain rounded-lg"
              />
            </div>
          )}

          {/* Video */}
          {memory.videoUrl && (
            <div className="max-w-full max-h-[85vh] flex items-center justify-center mb-4">
              <video
                src={memory.videoUrl}
                controls
                className="max-w-full max-h-[85vh] rounded-lg"
              />
            </div>
          )}

          {/* Audio */}
          {memory.audioUrl && (
            <div className="w-full max-w-md mb-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 flex flex-col items-center gap-4">
                <button
                  onClick={toggleAudioPlayback}
                  className="w-20 h-20 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all"
                >
                  {isPlayingAudio ? (
                    <Pause className="w-10 h-10 text-white" />
                  ) : (
                    <Play className="w-10 h-10 text-white ml-1" />
                  )}
                </button>
                <div className="text-center">
                  <div className="text-white text-lg font-medium mb-1">
                    {isPlayingAudio ? 'Playing audio...' : 'Audio recording'}
                  </div>
                  <div className="text-white/70 text-sm">
                    {memory.title || 'Untitled Memory'}
                  </div>
                </div>
                <audio
                  ref={audioRef}
                  src={memory.audioUrl}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* Memory info */}
          {hasMedia && (
            <div className="text-center mt-4 max-w-2xl">
              {memory.title && (
                <h2 className="text-white text-2xl font-semibold mb-2">
                  {memory.title}
                </h2>
              )}
              {memory.content && (
                <p className="text-white/80 text-base leading-relaxed">
                  {memory.content}
                </p>
              )}
            </div>
          )}

          {/* If no media, show content */}
          {!hasMedia && (
            <div className="max-w-2xl text-center">
              {memory.title && (
                <h2 className="text-white text-3xl font-semibold mb-4">
                  {memory.title}
                </h2>
              )}
              {memory.content && (
                <p className="text-white/90 text-lg leading-relaxed">
                  {memory.content}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemoryLightbox;

