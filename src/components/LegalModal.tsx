import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  privacyPolicySections,
  privacyPolicyLastUpdated,
} from '../content/privacyPolicy';
import {
  cookiesPolicySections,
  cookiesPolicyLastUpdated,
} from '../content/cookiesPolicy';
import {
  termsOfServiceSections,
  termsOfServiceLastUpdated,
} from '../content/termsOfService';

export type LegalDocumentType = 'privacy' | 'cookies' | 'terms';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentType: LegalDocumentType;
}

const config = {
  privacy: {
    title: 'Privacy Policy',
    lastUpdated: privacyPolicyLastUpdated,
    sections: privacyPolicySections,
  },
  cookies: {
    title: 'Cookies Policy',
    lastUpdated: cookiesPolicyLastUpdated,
    sections: cookiesPolicySections,
  },
  terms: {
    title: 'Terms of Service',
    lastUpdated: termsOfServiceLastUpdated,
    sections: termsOfServiceSections,
  },
};

/** Renders a section's content, supporting **bold** and paragraph breaks. */
function SectionContent({ content }: { content: string }) {
  const paragraphs = content
    .trim()
    .split(/\n\n+/)
    .filter(Boolean);
  return (
    <div className="space-y-3">
      {paragraphs.map((para, i) => (
        <p key={i} className="text-cool-charcoal dark:text-gray-300 text-sm leading-relaxed">
          {para.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} className="font-semibold text-cool-charcoal dark:text-gray-200">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
        </p>
      ))}
    </div>
  );
}

const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, documentType }) => {
  React.useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const { title, lastUpdated, sections } = config[documentType];

  const modalContent = (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-pearl-grey dark:border-gray-600 shrink-0">
          <div>
            <h2 id="legal-modal-title" className="text-xl font-semibold text-cool-charcoal dark:text-gray-100">
              {title}
            </h2>
            <p className="text-xs text-dusty-slate dark:text-gray-400 mt-1">
              Last updated: {lastUpdated}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-pearl-grey dark:hover:bg-gray-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-dusty-slate dark:text-gray-400" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {sections.map((section, index) => (
            <section key={index}>
              <h3 className="text-base font-semibold text-cool-charcoal dark:text-gray-100 mb-2">
                {section.title}
              </h3>
              <SectionContent content={section.content} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default LegalModal;
