import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Copy, Share2, UserPlus, Users, Check, QrCode, RefreshCw, BarChart3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { InviteService } from '../services/inviteService';

interface InviteFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'invite' | 'join';
}

const InviteFriendModal: React.FC<InviteFriendModalProps> = ({ isOpen, onClose, initialTab = 'invite' }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'invite' | 'join'>(initialTab);
  const [inviteCode, setInviteCode] = useState('LOADING...');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [codeStats, setCodeStats] = useState<{ usedCount: number; createdAt: Date } | null>(null);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Store original values
      const originalOverflow = document.body.style.overflow;
      const originalPosition = document.body.style.position;
      
      // Prevent scrolling
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      
      return () => {
        // Restore original values
        document.body.style.overflow = originalOverflow || '';
        document.body.style.position = originalPosition || '';
        document.body.style.width = '';
      };
    }
  }, [isOpen]);

  // Load user's invite code and stats
  useEffect(() => {
    const loadInviteCode = async () => {
      if (user) {
        try {
          const code = await InviteService.getOrCreateInviteCode(user.id);
          setInviteCode(code);
          
          const stats = await InviteService.getInviteCodeStats(user.id);
          setCodeStats(stats);
        } catch (error) {
          console.error('Error loading invite code:', error);
          // Set a fallback code if loading fails
          setInviteCode('ERROR123');
        }
      }
    };

    if (isOpen && user) {
      loadInviteCode();
    }
  }, [isOpen, user]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setJoinCode('');
      setJoinError('');
      setJoinSuccess('');
      setCopied(false);
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = inviteCode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Join me on Momentary!',
      text: `I'm using Momentary to capture and share my memories. Join me with code: ${inviteCode}`,
      url: window.location.origin
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    } else {
      // Fallback to copying the text
      const shareText = `${shareData.text}\n\n${shareData.url}`;
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRegenerateCode = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const newCode = await InviteService.regenerateInviteCode(user.id);
      setInviteCode(newCode);
      
      // Refresh stats
      const stats = await InviteService.getInviteCodeStats(user.id);
      setCodeStats(stats);
    } catch (error) {
      console.error('Error regenerating code:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinWithCode = async () => {
    if (!joinCode.trim() || joinCode.length !== 8) {
      setJoinError('Please enter a valid 8-character code');
      return;
    }

    setJoinLoading(true);
    setJoinError('');
    setJoinSuccess('');

    try {
      if (!user) {
        setJoinError('You must be logged in to add friends');
        return;
      }

      const result = await InviteService.useInviteCode(joinCode.toUpperCase(), user.id);
      
      if (result.success) {
        setJoinSuccess(result.message || 'Successfully connected with friend!');
        setTimeout(() => {
          setJoinCode('');
          setJoinSuccess('');
          onClose();
        }, 2000);
      } else {
        setJoinError(result.error || 'Failed to connect with friend');
      }
    } catch (err) {
      console.error('Error joining with code:', err);
      setJoinError('Failed to connect. Please try again.');
    } finally {
      setJoinLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !joinLoading) {
      handleJoinWithCode();
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div 
      id="invite-friend-modal"
      className="modal-overlay fixed inset-0 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div 
        className="modal-content bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <h2 className="text-xl font-semibold text-cool-charcoal">Connect with Friends</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-dusty-slate" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-pearl-grey">
          <button
            onClick={() => setActiveTab('invite')}
            className={`flex-1 px-6 py-4 font-medium transition-colors ${
              activeTab === 'invite'
                ? 'text-steel-blue border-b-2 border-steel-blue'
                : 'text-dusty-slate hover:text-cool-charcoal'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Share2 className="w-4 h-4" />
              <span>Invite Friends</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('join')}
            className={`flex-1 px-6 py-4 font-medium transition-colors ${
              activeTab === 'join'
                ? 'text-steel-blue border-b-2 border-steel-blue'
                : 'text-dusty-slate hover:text-cool-charcoal'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <UserPlus className="w-4 h-4" />
              <span>Add Friend</span>
            </div>
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'invite' ? (
            <div className="space-y-6">
              {/* Your Invite Code */}
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                  Your Invite Code
                </h3>
                <p className="text-dusty-slate text-sm mb-4">
                  Share this code with friends so they can connect with you on Momentary
                </p>
              </div>

              {/* Code Display */}
              <div className="bg-gradient-to-r from-steel-blue/10 to-sage-green/10 rounded-xl p-6 border border-steel-blue/20 relative">
                {loading && (
                  <div className="absolute inset-0 bg-white/80 rounded-xl flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-steel-blue"></div>
                  </div>
                )}
                <div className="text-center">
                  <div className="text-3xl font-bold text-steel-blue mb-2 tracking-wider">
                    {inviteCode}
                  </div>
                  <p className="text-sm text-dusty-slate">
                    This code is unique to you
                  </p>
                  {codeStats && (
                    <div className="flex items-center justify-center gap-4 mt-3 text-xs text-dusty-slate">
                      <div className="flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" />
                        <span>Used {codeStats.usedCount} times</span>
                      </div>
                      <div>
                        Created {codeStats.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleCopyCode}
                  className="w-full flex items-center justify-center gap-2 bg-steel-blue text-white py-3 px-6 rounded-xl font-medium hover:bg-dusty-slate transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 bg-sage-green text-white py-3 px-6 rounded-xl font-medium hover:bg-sage-green/80 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Invite</span>
                </button>

                <button
                  onClick={handleRegenerateCode}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-dusty-slate/10 text-dusty-slate py-3 px-6 rounded-xl font-medium hover:bg-dusty-slate/20 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Regenerate Code</span>
                </button>
              </div>

              {/* QR Code Option */}
              <div className="text-center pt-4 border-t border-pearl-grey">
                <button className="flex items-center gap-2 text-dusty-slate hover:text-steel-blue transition-colors mx-auto">
                  <QrCode className="w-4 h-4" />
                  <span className="text-sm">Generate QR Code</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Join with Code */}
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blush-pink to-steel-blue rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                  Add a Friend
                </h3>
                <p className="text-dusty-slate text-sm mb-4">
                  Enter your friend's invite code to connect with them
                </p>
              </div>

              {/* Code Input */}
              <div>
                <label htmlFor="joinCode" className="block text-sm font-medium text-cool-charcoal mb-2">
                  Friend's Invite Code
                </label>
                <input
                  id="joinCode"
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter 8-character code"
                  maxLength={8}
                  className="w-full px-4 py-3 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-center text-lg font-mono tracking-wider text-cool-charcoal"
                />
              </div>

              {/* Error/Success Messages */}
              {joinError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                  {joinError}
                </div>
              )}

              {joinSuccess && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-600 text-sm">
                  {joinSuccess}
                </div>
              )}

              {/* Join Button */}
              <button
                onClick={handleJoinWithCode}
                disabled={!joinCode.trim() || joinCode.length !== 8 || joinLoading}
                className="w-full bg-steel-blue text-white py-3 px-6 rounded-xl font-medium hover:bg-dusty-slate disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {joinLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Connecting...</span>
                  </>
                ) : (
                  'Connect with Friend'
                )}
              </button>

              {/* Help Text */}
              <div className="text-center pt-4 border-t border-pearl-grey">
                <p className="text-xs text-dusty-slate">
                  Ask your friend to share their invite code from their profile menu
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default InviteFriendModal;