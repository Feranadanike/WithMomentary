import React from 'react';
import { Sparkles } from 'lucide-react';
import { CartoonMascot } from './WelcomeScreen/CartoonMascot';

const ONBOARDING_STORAGE_KEY = 'momentary_onboarding_done';

export function getOnboardingStorageKey(userId: string): string {
  return `${ONBOARDING_STORAGE_KEY}_${userId}`;
}

export function hasCompletedOnboarding(userId: string): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(getOnboardingStorageKey(userId)) === 'true';
}

export function setOnboardingComplete(userId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(getOnboardingStorageKey(userId), 'true');
}

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddFirstMemory: () => void;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onAddFirstMemory,
}) => {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddFirst = () => {
    onAddFirstMemory(); // parent closes overlay and opens Add Memory; onboarding completes when they add or if they click Later
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-white/20"
        style={{
          background: 'var(--theme-onboarding-card)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.35)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 text-center">
          <div className="flex justify-center mb-6">
            <CartoonMascot className="drop-shadow-lg w-20 h-20" />
          </div>
          <div className="inline-flex items-center gap-2 text-white/90 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            <span>You're in</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
            Add your first memory
          </h2>
          <p className="text-white/85 text-base font-light leading-relaxed mb-8 max-w-sm mx-auto">
            A photo, a voice note, or a few words — whatever captures the moment. It's yours to keep.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleAddFirst}
              className="w-full py-4 px-6 rounded-xl font-semibold text-white border-2 border-white/50 hover:bg-white/20 transition-colors"
            >
              Add my first memory
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 text-white/80 text-sm font-medium hover:text-white transition-colors"
            >
              I'll do this later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingModal;
