import React, { useState } from 'react';
import { X, UserPlus, Check, X as XIcon } from 'lucide-react';
import { useFriends } from '../hooks/useFriends';

interface FriendRequestsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FriendRequestsModal: React.FC<FriendRequestsModalProps> = ({ isOpen, onClose }) => {
  const { friendRequests, acceptFriendRequest, rejectFriendRequest } = useFriends();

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

  const [userProfiles, setUserProfiles] = useState<{[key: string]: any}>({});

  // Fetch user profiles for friend requests
  React.useEffect(() => {
    const fetchUserProfiles = async () => {
      if (!friendRequests.length) return;
      
      const profiles: {[key: string]: any} = {};
      
      for (const request of friendRequests) {
        try {
          const { data: profile } = await window.supabase
            .from('profiles')
            .select('id, name, username, avatar')
            .eq('id', request.userId)
            .single();
          
          if (profile) {
            profiles[request.userId] = profile;
          }
        } catch (error) {
          console.log('Could not fetch profile for:', request.userId);
          profiles[request.userId] = {
            id: request.userId,
            name: `User ${request.userId.slice(0, 8)}`,
            username: `user_${request.userId.slice(0, 8)}`,
            avatar: null
          };
        }
      }
      
      setUserProfiles(profiles);
    };
    
    if (friendRequests.length > 0) {
      fetchUserProfiles();
    }
  }, [friendRequests]);

  const getUserById = (userId: string) => {
    const profile = userProfiles[userId];
    return profile || {
      id: userId,
      name: `User ${userId.slice(0, 8)}`,
      username: `user_${userId.slice(0, 8)}`,
      avatar: null
    };
  };

  const handleAccept = async (requestId: string) => {
    try {
      await acceptFriendRequest(requestId);
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await rejectFriendRequest(requestId);
    } catch (error) {
      console.error('Error rejecting friend request:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <h2 className="text-xl font-semibold text-cool-charcoal">Friend Requests</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-dusty-slate" />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[60vh]">
          {friendRequests.length === 0 ? (
            <div className="p-8 text-center">
              <UserPlus className="w-12 h-12 text-dusty-slate/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-cool-charcoal mb-2">No Friend Requests</h3>
              <p className="text-dusty-slate">You don't have any pending friend requests</p>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {friendRequests.map((request) => {
                const fromUser = getUserById(request.userId);
                return (
                  <div key={request.id} className="flex items-center gap-3 p-4 bg-pearl-grey/30 rounded-xl">
                    <div className="w-12 h-12 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold">
                      {fromUser?.avatar || fromUser?.name.charAt(0)}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-semibold text-cool-charcoal">{fromUser?.name}</h4>
                      <p className="text-sm text-dusty-slate">@{fromUser?.username || 'username'}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAccept(request.id)}
                        className="p-2 bg-sage-green text-white rounded-full hover:bg-sage-green/80 transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReject(request.id)}
                        className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FriendRequestsModal;