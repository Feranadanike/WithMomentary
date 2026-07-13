import React from 'react';
import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick: () => void;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 z-40 w-16 h-16 text-white rounded-full shadow-xl border border-white/30 hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center group"
      style={{ background: 'rgba(255,255,255,0.25)', backdropFilter: 'blur(12px)' }}
    >
      <Plus className="w-7 h-7 group-hover:rotate-90 transition-transform duration-300" />
    </button>
  );
};

export default FloatingActionButton;