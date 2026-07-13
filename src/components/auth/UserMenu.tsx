import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useFriends } from '../../hooks/useFriends';
import { ProfileService } from '../../services/profileService';
import { User, LogOut, Settings, ChevronDown, UserPlus, Trash2, Users } from 'lucide-react';
import DeleteAccountModal from './DeleteAccountModal';
import SettingsModal from './SettingsModal';
import InviteFriendModal from '../InviteFriendModal';
import AddFriendModal from '../AddFriendModal';
import FriendsListModal from '../FriendsListModal';

const UserMenu: React.FC = () => {
  const { user, signOut } = useAuth();
  const { friendRequests } = useFriends();
  const [isOpen, setIsOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [isFriendsListModalOpen, setIsFriendsListModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load user profile to get username
  const loadProfile = async () => {
    if (user) {
      try {
        const profile = await ProfileService.getProfile(user.id);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error loading user profile:', error);
        // Fallback to user email if profile loading fails
        setUserProfile({ username: null, name: user.email?.split('@')[0] });
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadProfile();
  }, [user]);

  // Function to refresh profile data
  const handleProfileUpdate = () => {
    loadProfile();
  };

  if (!user) return null;

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Prioritize display name over username
  const displayName = userProfile?.name || userProfile?.username || user.email?.split('@')[0] || 'User';
  const userInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 hover:bg-pearl-grey rounded-full transition-colors"
      >
        {userProfile?.avatar ? (
          <img
            src={userProfile.avatar}
            alt={displayName}
            className="w-8 h-8 rounded-full object-cover border border-pearl-grey"
          />
        ) : (
          <div className="w-8 h-8 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold text-sm">
            {userInitial}
          </div>
        )}
        <ChevronDown className={`w-4 h-4 text-dusty-slate transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-pearl-grey rounded-xl shadow-lg z-20">
            <div className="p-4 border-b border-pearl-grey">
              <div className="flex items-center gap-3">
                {userProfile?.avatar ? (
                  <img
                    src={userProfile.avatar}
                    alt={displayName}
                    className="w-10 h-10 rounded-full object-cover border border-pearl-grey"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold">
                    {userInitial}
                  </div>
                )}
                <div>
                  <p className="font-medium text-cool-charcoal">
                    {displayName}
                  </p>
                  <p className="text-sm text-dusty-slate">
                    {userProfile?.username ? `@${userProfile.username}` : user.email}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="py-2">
              <button 
                onClick={() => {
                  setIsSettingsModalOpen(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal"
              >
                <User className="w-4 h-4 text-dusty-slate" />
                <span>Profile</span>
              </button>
              <button 
                onClick={() => {
                  setIsInviteModalOpen(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal"
              >
                <UserPlus className="w-4 h-4 text-dusty-slate" />
                <span>Share Invite Code</span>
              </button>
              <button 
                onClick={() => {
                  setIsAddFriendModalOpen(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal relative"
              >
                <UserPlus className="w-4 h-4 text-dusty-slate" />
                <span>Add Friend</span>
                {friendRequests.length > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-sage-green rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {friendRequests.length > 9 ? '9+' : friendRequests.length}
                    </span>
                  </div>
                )}
              </button>
              <button 
                onClick={() => {
                  setIsFriendsListModalOpen(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal"
              >
                <Users className="w-4 h-4 text-dusty-slate" />
                <span>Friends List</span>
              </button>
              <button 
                onClick={() => {
                  setIsSettingsModalOpen(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal"
              >
                <Settings className="w-4 h-4 text-dusty-slate" />
                <span>Settings</span>
              </button>
              <button 
                onClick={() => {
                  setIsDeleteModalOpen(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-red-50 transition-colors text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Account</span>
              </button>
            </div>
            
            <div className="border-t border-pearl-grey py-2">
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-red-50 transition-colors text-red-600"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </>
      )}
     
     <InviteFriendModal
       isOpen={isInviteModalOpen}
       onClose={() => setIsInviteModalOpen(false)}
       initialTab="invite"
     />
     
     <AddFriendModal
       isOpen={isAddFriendModalOpen}
       onClose={() => setIsAddFriendModalOpen(false)}
     />
     
     <FriendsListModal
       isOpen={isFriendsListModalOpen}
       onClose={() => setIsFriendsListModalOpen(false)}
     />
     
     <DeleteAccountModal
       isOpen={isDeleteModalOpen}
       onClose={() => setIsDeleteModalOpen(false)}
     />
     
    <SettingsModal
      isOpen={isSettingsModalOpen}
      onClose={() => setIsSettingsModalOpen(false)}
      onProfileUpdate={handleProfileUpdate}
    />
    </div>
  );
};

export default UserMenu;