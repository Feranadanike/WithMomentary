import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Users, UserMinus, Search, UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { getUserDisplayNameSync } from '../utils/userUtils';
import { supabase } from '../lib/supabase';

interface FriendsListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Removed unused LocalFriend interface

const FriendsListModal: React.FC<FriendsListModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { friends: friendsFromHook, removeFriend } = useFriends();
  const [searchTerm, setSearchTerm] = useState('');
  // Removed unused loading state

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Convert friends from hook to LocalFriend format with real names
  const [friendProfiles, setFriendProfiles] = useState<{[key: string]: any}>({});

  // Fetch friend profiles
  useEffect(() => {
    const fetchFriendProfiles = async () => {
      if (!friendsFromHook.length) return;
      
      const profiles: {[key: string]: any} = {};
      
      for (const friend of friendsFromHook) {
        const friendUserId = friend.userId === user?.id ? friend.friendId : friend.userId;
        
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, name, username, avatar')
            .eq('id', friendUserId)
            .single();
          
          if (profile) {
            profiles[friendUserId] = profile;
          }
        } catch (error) {
          console.log('Could not fetch profile for:', friendUserId);
          profiles[friendUserId] = {
            id: friendUserId,
            name: `User ${friendUserId.slice(0, 8)}`,
            username: `user_${friendUserId.slice(0, 8)}`,
            avatar: null
          };
        }
      }
      
      setFriendProfiles(profiles);
    };
    
    if (friendsFromHook.length > 0) {
      fetchFriendProfiles();
    }
  }, [friendsFromHook, user?.id]);

  const friends = React.useMemo(() => {
    return friendsFromHook.map(friend => {
      const friendUserId = friend.userId === user?.id ? friend.friendId : friend.userId;
      const profile = friendProfiles[friendUserId];
      
      return {
        id: friendUserId,
        name: profile?.name || `User ${friendUserId.slice(0, 8)}`,
        username: profile?.username || `user_${friendUserId.slice(0, 8)}`,
        avatar: profile?.avatar || null,
        addedAt: friend.createdAt
      };
    });
  }, [friendsFromHook, friendProfiles, user?.id]);

  const handleRemoveFriend = async (friendId: string) => {
    if (!user) return;

    console.log('🗑️ Removing friend:', friendId, 'for user:', user.id);
    
    if (!confirm('Are you sure you want to remove this friend?')) {
      return;
    }

    try {
      await removeFriend(friendId);
      console.log('✅ Friend removed successfully');
    } catch (error) {
      console.error('❌ Error removing friend:', error);
      alert('Failed to remove friend. Please try again.');
    }
  };

  const filteredFriends = friends.filter((friend) => {
    const normalizedSearch = searchTerm.toLowerCase();
    const nameMatches = friend.name.toLowerCase().includes(normalizedSearch);
    const usernameMatches = (friend.username ?? '').toLowerCase().includes(normalizedSearch);
    return nameMatches || usernameMatches;
  });

  if (!isOpen) return null;

  const modalContent = (
    <div 
      id="friends-list-modal"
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
        className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-cool-charcoal">My Friends</h2>
              <p className="text-sm text-dusty-slate">{friends.length} friends</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-dusty-slate" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-pearl-grey">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dusty-slate w-4 h-4" />
            <input
              type="text"
              placeholder="Search friends..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-pearl-grey border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-cool-charcoal"
            />
          </div>
        </div>

        {/* Friends List */}
        <div className="overflow-y-auto max-h-[50vh]">
          {filteredFriends.length === 0 ? (
            <div className="p-8 text-center">
              {friends.length === 0 ? (
                <>
                  <UserCheck className="w-12 h-12 text-dusty-slate/50 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-cool-charcoal mb-2">No Friends Yet</h3>
                  <p className="text-dusty-slate text-sm mb-4">
                    Start adding friends by using their invite codes!
                  </p>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-steel-blue text-white rounded-lg hover:bg-dusty-slate transition-colors"
                  >
                    Add Friends
                  </button>
                </>
              ) : (
                <>
                  <Search className="w-8 h-8 text-dusty-slate/50 mx-auto mb-2" />
                  <p className="text-dusty-slate">No friends match your search</p>
                </>
              )}
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {filteredFriends.map((friend) => (
                <div key={friend.id} className="flex items-center gap-3 p-3 bg-pearl-grey/30 rounded-xl hover:bg-pearl-grey/50 transition-colors">
                  <div className="w-12 h-12 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold">
                    {friend.avatar || friend.name.charAt(0)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-cool-charcoal truncate">{friend.name}</h4>
                    <p className="text-sm text-dusty-slate truncate">
                      {friend.username ? `@${friend.username}` : getUserDisplayNameSync(friend.id)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRemoveFriend(friend.id)}
                      className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      title="Remove Friend"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {friends.length > 0 && (
          <div className="p-4 border-t border-pearl-grey bg-pearl-grey/20">
            <p className="text-xs text-dusty-slate text-center">
              💡 Tip: You can message friends or remove them from your list
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default FriendsListModal;