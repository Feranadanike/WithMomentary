import React, { useState } from 'react';
import { Camera, Lock, Sparkles, Heart, CalendarDays, ChevronDown, CheckCircle2 } from 'lucide-react';
import InstallButton from './InstallButton';
import LegalModal, { LegalDocumentType } from './LegalModal';
import { NoFeedCartoon, CameraCartoon, LockHeartCartoon } from './WelcomeScreen/CartoonScene';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocumentType>('privacy');

  const openLegal = (type: LegalDocumentType) => {
    setLegalType(type);
    setLegalOpen(true);
  };

  const features = [
    {
      icon: Camera,
      title: 'Snap it',
      text: 'Photos, voice notes, or a few words. However you want to remember it.',
    },
    {
      icon: Lock,
      title: 'Yours only',
      text: 'No feed, no algorithms. You choose who sees what—or no one.',
    },
    {
      icon: CalendarDays,
      title: 'Your timeline',
      text: 'Scroll back through your own moments. Like a diary that actually sticks.',
    },
    {
      icon: Heart,
      title: 'Little wins',
      text: 'Save the stuff that made you smile. Revisit when you need a lift.',
    },
  ];

  const perks = [
    'Private by default',
    'No ads, no feed',
    'Free to start',
    'Your data stays yours',
  ];

  return (
    <div className="min-h-full w-full bg-transparent relative">
      {/* Landing overlay: colour comes from theme (Settings → Appearance → Colour theme) */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{ background: 'var(--theme-landing-overlay)' }}
      />
      <div className="relative z-10">
      {/* —— Hero —— */}
      <section className="relative min-h-screen min-h-dvh w-full overflow-hidden flex flex-col items-center justify-center px-4 py-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[28rem] h-[28rem] bg-white/10 rounded-full blur-[120px] animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-[32rem] h-[32rem] bg-white/12 rounded-full blur-[140px] animate-float-slow" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-white/6 rounded-full blur-[100px] animate-float-reverse" style={{ animationDelay: '0.8s' }} />
        </div>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[12, 88, 22, 72, 48, 8, 92, 35, 65].map((left, i) => (
            <div
              key={i}
              className="absolute w-2.5 h-2.5 bg-white/80 rounded-full animate-twinkle"
              style={{ left: `${left}%`, top: `${15 + (i * 9) % 65}%`, animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-white mb-5 tracking-tight animate-welcome-in drop-shadow-lg" style={{ animationDelay: '0.1s' }}>
            Momentary
          </h1>
          <p className="text-white text-2xl sm:text-3xl md:text-4xl font-light tracking-tight leading-tight mb-4 animate-welcome-in max-w-2xl" style={{ animationDelay: '0.2s' }}>
            The internet stole your attention. <span className="font-medium" style={{ color: 'var(--theme-accent)' }}>This gives it back.</span>
          </p>
          <p className="text-white/90 text-lg sm:text-xl max-w-lg mb-12 animate-welcome-in" style={{ animationDelay: '0.35s' }}>
            One place for your moments. No feed. No algorithm. No one else’s timeline—just yours.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto animate-welcome-in" style={{ animationDelay: '0.5s' }}>
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-10 py-5 rounded-2xl font-bold text-lg shadow-2xl hover:scale-105 hover:-translate-y-0.5 active:scale-100 active:translate-y-0 transition-all duration-300"
              style={{
                color: 'var(--theme-accent-text)',
                backgroundColor: 'var(--theme-accent)',
              }}
            >
              Get Started — free
            </button>
            <InstallButton />
          </div>

          <p className="text-white/80 text-sm mt-8 animate-welcome-in" style={{ animationDelay: '0.65s' }}>
            No credit card. Your data stays yours.
          </p>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <ChevronDown className="w-10 h-10 text-white/70" />
        </div>
      </section>

      {/* —— Fun cartoons strip —— */}
      <section className="relative w-full px-4 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto">
          <p className="text-white text-center text-sm font-semibold uppercase tracking-widest mb-10 opacity-90">Your corner of the internet</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-12 items-end justify-items-center">
            <div className="flex flex-col items-center gap-4">
              <CameraCartoon className="h-24 sm:h-28 w-auto drop-shadow-lg" />
              <span className="text-white font-medium">Snap it</span>
            </div>
            <div className="flex flex-col items-center gap-4">
              <NoFeedCartoon className="h-24 sm:h-28 w-auto drop-shadow-lg" />
              <span className="text-white font-medium">No feed!</span>
            </div>
            <div className="flex flex-col items-center gap-4">
              <LockHeartCartoon className="h-24 sm:h-28 w-auto drop-shadow-lg" />
              <span className="text-white font-medium">Yours only</span>
            </div>
          </div>
        </div>
      </section>

      {/* —— How it works —— */}
      <section className="relative w-full px-4 py-20 sm:py-28">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-6">
            Built for how you actually live
          </h2>
          <p className="text-white/90 text-lg text-center mb-16 max-w-xl mx-auto">
            Not another app that wants your attention 24/7. This one just holds the moments you care about.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {features.map((item, i) => (
              <div
                key={i}
                className="rounded-2xl border-2 border-white/25 bg-white/10 backdrop-blur-xl p-8 text-left hover:bg-white/15 hover:border-white/40 hover:scale-[1.02] transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mb-5">
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-white/90 text-base leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* —— Perks —— */}
      <section className="relative w-full px-4 py-16 sm:py-20">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-10">
            <Sparkles className="w-6 h-6 text-white" />
            <span className="text-white font-semibold text-lg">What you get</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {perks.map((label, i) => (
              <li key={i} className="flex items-center gap-4 text-white text-base font-medium py-2">
                <CheckCircle2 className="w-6 h-6 text-white shrink-0" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* —— Final CTA —— */}
      <section className="relative w-full px-4 py-20 sm:py-28">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5">
            Your timeline. Your rules.
          </h2>
          <p className="text-white/90 text-lg mb-10">
            Start in 30 seconds. No ads. No feed. Just the stuff you want to keep.
          </p>
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto px-12 py-5 rounded-2xl font-bold text-lg shadow-2xl hover:scale-105 hover:-translate-y-0.5 transition-all duration-300"
            style={{
              color: 'var(--theme-accent-text)',
              backgroundColor: 'var(--theme-accent)',
            }}
          >
            Get Started — free
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-10 text-white/60 text-sm">
            <button type="button" onClick={() => openLegal('privacy')} className="hover:text-white underline underline-offset-2 transition-colors">
              Privacy Policy
            </button>
            <span aria-hidden>·</span>
            <button type="button" onClick={() => openLegal('cookies')} className="hover:text-white underline underline-offset-2 transition-colors">
              Cookies Policy
            </button>
            <span aria-hidden>·</span>
            <button type="button" onClick={() => openLegal('terms')} className="hover:text-white underline underline-offset-2 transition-colors">
              Terms of Service
            </button>
          </div>
        </div>
      </section>

      <LegalModal isOpen={legalOpen} onClose={() => setLegalOpen(false)} documentType={legalType} />
      </div>
    </div>
  );
};

export default WelcomeScreen;
