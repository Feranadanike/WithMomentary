import React, { useState } from 'react';
import { X, Check, User, Calendar, MessageCircle } from 'lucide-react';
import { Memory } from '../types';

interface TaggedMemoryNotificationProps {
  memory: Memory;
  onAccept: (memoryId: string) => void;
  onDecline: (memoryId: string) => void;
  onClose: () => void;
}

const TaggedMemoryNotification: React.FC<TaggedMemoryNotificationProps> = ({
  memory,
  onAccept,
  onDecline,
  onClose
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAccept = async () => {
    setIsProcessing(true);
    try {
      await onAccept(memory.id);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDecline = async () => {
    setIsProcessing(true);
    try {
      await onDecline(memory.id);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-cool-charcoal">You've been tagged!</h2>
              <p className="text-sm text-dusty-slate">Someone tagged you in a memory</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-dusty-slate" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Memory Preview */}
          <div className="bg-pearl-grey rounded-xl p-4">
            <div className="flex items-center gap-2 text-sm text-dusty-slate mb-2">
              <Calendar className="w-4 h-4" />
              <span>{new Date(memory.date).toLocaleDateString()}</span>
            </div>
            <h3 className="font-medium text-cool-charcoal mb-2">{memory.title}</h3>
            <p className="text-sm text-cool-charcoal line-clamp-3">{memory.content}</p>
            {memory.tags && memory.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {memory.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Privacy Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <MessageCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">You're already seeing this in your Feed!</p>
                <ul className="space-y-1 text-xs">
                  <li>• This memory appears in your Feed for 48 hours</li>
                  <li>• <strong>Accept</strong> to also add it to your Timeline permanently</li>
                  <li>• <strong>Decline</strong> to keep it only in Feed (expires after 48h)</li>
                  <li>• You can remove it from Timeline anytime</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleDecline}
              disabled={isProcessing}
              className="flex-1 px-4 py-3 border border-pearl-grey rounded-xl font-medium text-cool-charcoal hover:bg-pearl-grey disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? 'Processing...' : 'Keep in Feed Only'}
            </button>
            <button
              onClick={handleAccept}
              disabled={isProcessing}
              className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Add to Timeline
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaggedMemoryNotification;
