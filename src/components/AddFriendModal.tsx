import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, UserPlus, Check, AlertCircle, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { InviteService } from '../services/inviteService';

interface AddFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddFriendModal: React.FC<AddFriendModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { friendRequests, acceptFriendRequest, rejectFriendRequest } = useFriends();
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'join' | 'requests'>('join');

  // Prevent body scroll when modal is open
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

  // Reset form when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setJoinCode('');
      setJoinError('');
      setJoinSuccess('');
      // Always start with the "join" tab (invite code input)
      setActiveTab('join');
    }
  }, [isOpen]);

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

      // Use the invite service to join with code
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
      id="add-friend-modal"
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
        className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <h2 className="text-xl font-semibold text-cool-charcoal">Add Friend</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-dusty-slate" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Tabs */}
          <div className="flex bg-pearl-grey rounded-xl p-1">
            <button
              onClick={() => setActiveTab('join')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-medium transition-all ${
                activeTab === 'join'
                  ? 'bg-white text-steel-blue shadow-sm'
                  : 'text-cool-charcoal hover:text-steel-blue'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Join with Code</span>
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-medium transition-all relative ${
                activeTab === 'requests'
                  ? 'bg-white text-steel-blue shadow-sm'
                  : 'text-cool-charcoal hover:text-steel-blue'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Friend Requests</span>
              {friendRequests.length > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-sage-green rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {friendRequests.length > 9 ? '9+' : friendRequests.length}
                  </span>
                </div>
              )}
            </button>
          </div>

          {activeTab === 'join' ? (
            <>
              {/* Header */}
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-steel-blue to-dusty-slate rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                  Connect with a Friend
                </h3>
                <p className="text-dusty-slate text-sm mb-4">
                  Enter your friend's 8-character invite code to connect with them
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
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{joinError}</span>
            </div>
          )}

          {joinSuccess && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-600">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{joinSuccess}</span>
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
              <>
                <UserPlus className="w-4 h-4" />
                <span>Add Friend</span>
              </>
            )}
          </button>

          {/* Help Text - only show on join tab */}
          {activeTab === 'join' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="font-medium text-blue-900 mb-2">How to get a friend's code:</h4>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Ask your friend to open their profile menu</li>
                <li>2. Have them click "Share Invite Code"</li>
                <li>3. They copy their 8-character code and send it to you</li>
                <li>4. Paste their code above and click "Add Friend"</li>
              </ol>
            </div>
          )}
            </>
          ) : (
            <>
              {/* Friend Requests Tab */}
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                  Friend Requests
                </h3>
                <p className="text-dusty-slate text-sm mb-4">
                  {friendRequests.length > 0 
                    ? `You have ${friendRequests.length} pending friend request${friendRequests.length > 1 ? 's' : ''}`
                    : 'No pending friend requests'
                  }
                </p>
              </div>

              {/* Friend Requests List */}
              {friendRequests.length > 0 ? (
                <div className="space-y-3">
                  {friendRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-4 bg-pearl-grey rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold">
                          {request.friendId?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-medium text-cool-charcoal">
                            {request.friendId || 'Unknown User'}
                          </p>
                          <p className="text-sm text-dusty-slate">Wants to be friends</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => acceptFriendRequest(request.id)}
                          className="px-3 py-1 bg-sage-green text-white rounded-lg text-sm font-medium hover:bg-sage-green/80 transition-colors"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => rejectFriendRequest(request.id)}
                          className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-dusty-slate/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-dusty-slate" />
                  </div>
                  <p className="text-dusty-slate">No pending friend requests</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default AddFriendModal;