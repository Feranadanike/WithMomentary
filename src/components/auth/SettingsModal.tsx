import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, User, Bell, Shield, Trash2, Save, Sun, Moon, Monitor, FileText, Palette } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { COLOUR_THEME_IDS, type ColourThemeId } from '../../theme/colourPalettes';
import { ProfileService } from '../../services/profileService';
import DeleteAccountModal from './DeleteAccountModal';
import LegalModal, { LegalDocumentType } from '../LegalModal';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdate?: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onProfileUpdate }) => {
  const { user } = useAuth();
  const { theme, setTheme, colourTheme, setColourTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'privacy' | 'notifications' | 'account'>('profile');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalDocumentType, setLegalDocumentType] = useState<LegalDocumentType>('privacy');
  const [profile, setProfile] = useState({
    name: '',
    username: '',
    bio: '',
    avatar: '',
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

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

  // Load user profile
  React.useEffect(() => {
    const loadProfile = async () => {
      if (user && isOpen) {
        try {
          const userProfile = await ProfileService.getProfile(user.id);
          if (userProfile) {
            setProfile({
              name: userProfile.name || '',
              username: userProfile.username || '',
              bio: userProfile.bio || '',
              avatar: userProfile.avatar || '',
            });
            setAvatarPreview(userProfile.avatar || '');
          }
        } catch (error) {
          console.error('Error loading profile:', error);
        }
      }
    };

    loadProfile();
  }, [user, isOpen]);

  // Handle avatar file selection
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      setAvatarFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove avatar
  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview('');
    setProfile(prev => ({ ...prev, avatar: '' }));
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    // Clear previous messages
    setError('');
    setSuccess(false);

    // Basic validation
    if (!profile.name.trim()) {
      setError('Display name is required');
      return;
    }

    if (profile.username && profile.username.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (profile.username && !/^[a-zA-Z0-9_]+$/.test(profile.username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return;
    }

    setLoading(true);
    try {
      console.log('💾 Saving profile...', {
        userId: user.id,
        name: profile.name,
        username: profile.username,
        bio: profile.bio
      });

      let avatarUrl = profile.avatar;

      // Upload new avatar if selected
      if (avatarFile) {
        setUploadingAvatar(true);
        try {
          console.log('📤 Uploading avatar...');
          avatarUrl = await ProfileService.uploadAvatar(user.id, avatarFile);
          console.log('✅ Avatar uploaded:', avatarUrl);
        } catch (uploadError) {
          console.error('❌ Error uploading avatar:', uploadError);
          setError('Failed to upload avatar. Profile will be saved without avatar change.');
          // Continue with profile update even if avatar upload fails
        } finally {
          setUploadingAvatar(false);
        }
      }

      // Update profile
      console.log('📝 Updating profile in database...');
      const result = await ProfileService.updateProfile(user.id, {
        name: profile.name.trim(),
        username: profile.username.trim() || undefined,
        bio: profile.bio.trim() || undefined,
        avatar: avatarUrl || undefined,
      });
      
      console.log('✅ Profile saved successfully:', result);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      
      // Clear avatar file after successful save
      setAvatarFile(null);
      
      // Notify parent component to refresh profile data
      if (onProfileUpdate) {
        onProfileUpdate();
      }
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      setError(error instanceof Error ? error.message : 'Failed to save profile');
    } finally {
      setLoading(false);
      setUploadingAvatar(false);
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <>
      <div 
        id="settings-modal"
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
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col my-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-pearl-grey dark:border-gray-600">
            <h2 className="text-xl font-semibold text-cool-charcoal dark:text-gray-100">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-pearl-grey dark:hover:bg-gray-600 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-dusty-slate dark:text-gray-400" />
            </button>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <div className="w-1/3 border-r border-pearl-grey dark:border-gray-600">
              <nav className="p-4 space-y-2">
                {[
                  { id: 'profile', label: 'Profile', icon: User },
                  { id: 'appearance', label: 'Appearance', icon: Sun },
                  { id: 'notifications', label: 'Notifications', icon: Bell },
                  { id: 'privacy', label: 'Privacy', icon: Shield },
                  { id: 'account', label: 'Account', icon: Trash2 },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id as any)}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left transition-colors ${
                      activeTab === id
                        ? 'bg-steel-blue/10 text-steel-blue dark:bg-steel-blue/20 dark:text-steel-blue'
                        : 'text-cool-charcoal dark:text-gray-200 hover:bg-pearl-grey dark:hover:bg-gray-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-cool-charcoal dark:text-gray-100">Profile Settings</h3>
                  
                  <div className="space-y-4">
                    {/* Avatar Upload */}
                    <div>
                      <label className="block text-sm font-medium text-cool-charcoal dark:text-gray-200 mb-3">
                        Profile Picture
                      </label>
                      <div className="flex items-center gap-4">
                        {/* Avatar Preview */}
                        <div className="relative">
                          {avatarPreview ? (
                            <img
                              src={avatarPreview}
                              alt="Avatar preview"
                              className="w-24 h-24 rounded-full object-cover border-2 border-pearl-grey"
                            />
                          ) : (
                            <div className="w-24 h-24 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold text-3xl">
                              {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
                            </div>
                          )}
                          {uploadingAvatar && (
                            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                              <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>

                        {/* Upload Buttons */}
                        <div className="flex flex-col gap-2">
                          <label className="cursor-pointer px-4 py-2 bg-steel-blue text-white rounded-xl font-medium hover:bg-dusty-slate transition-colors text-center text-sm">
                            {avatarPreview ? 'Change Picture' : 'Upload Picture'}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleAvatarChange}
                              className="hidden"
                              disabled={uploadingAvatar || loading}
                            />
                          </label>
                          {avatarPreview && (
                            <button
                              type="button"
                              onClick={handleRemoveAvatar}
                              disabled={uploadingAvatar || loading}
                              className="px-4 py-2 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors text-sm disabled:opacity-50"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-dusty-slate mt-2">
                        JPG, PNG, GIF or WebP. Max size 5MB.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-cool-charcoal dark:text-gray-200 mb-2">
                        Display Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Your full name (e.g., John Smith)"
                        className="w-full px-4 py-2 border border-pearl-grey dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent"
                      />
                      <p className="text-xs text-dusty-slate dark:text-gray-400 mt-1">
                        This is how friends will see you. You can use spaces and special characters.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-cool-charcoal dark:text-gray-200 mb-2">
                        Username <span className="text-dusty-slate dark:text-gray-400 font-normal">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={profile.username}
                        onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                        placeholder="e.g., johnsmith (letters, numbers, underscore only)"
                        className="w-full px-4 py-2 border border-pearl-grey dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent"
                      />
                      <p className="text-xs text-dusty-slate dark:text-gray-400 mt-1">
                        Optional unique handle for @mentions. 3-20 characters, no spaces.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-cool-charcoal dark:text-gray-200 mb-2">
                        Bio
                      </label>
                      <textarea
                        value={profile.bio}
                        onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                        rows={3}
                        maxLength={160}
                        className="w-full px-4 py-2 border border-pearl-grey dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent resize-none"
                        placeholder="Tell us about yourself..."
                      />
                      <p className="text-xs text-dusty-slate dark:text-gray-400 mt-1">
                        {profile.bio.length}/160 characters
                      </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                        {error}
                      </div>
                    )}

                    {/* Success Message */}
                    {success && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-600 text-sm">
                        Profile saved successfully!
                      </div>
                    )}

                    <button
                      onClick={handleSaveProfile}
                      disabled={loading || uploadingAvatar}
                      className="flex items-center gap-2 px-6 py-3 bg-steel-blue text-white rounded-xl font-medium hover:bg-dusty-slate disabled:opacity-50 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      {uploadingAvatar ? 'Uploading...' : loading ? 'Saving...' : success ? 'Saved!' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-cool-charcoal dark:text-gray-100">Appearance</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-cool-charcoal dark:text-gray-200 mb-3">Theme</h4>
                      <p className="text-sm text-dusty-slate dark:text-gray-400 mb-4">
                        Choose how Momentary looks. Auto follows your system.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => setTheme('light')}
                          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium transition-colors ${
                            theme === 'light'
                              ? 'border-steel-blue bg-steel-blue/10 text-steel-blue dark:bg-steel-blue/20'
                              : 'border-pearl-grey dark:border-gray-600 text-cool-charcoal dark:text-gray-300 hover:border-steel-blue/50 dark:hover:border-gray-500'
                          }`}
                        >
                          <Sun className="w-5 h-5" />
                          Light
                        </button>
                        <button
                          onClick={() => setTheme('dark')}
                          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium transition-colors ${
                            theme === 'dark'
                              ? 'border-steel-blue bg-steel-blue/10 text-steel-blue dark:bg-steel-blue/20'
                              : 'border-pearl-grey dark:border-gray-600 text-cool-charcoal dark:text-gray-300 hover:border-steel-blue/50 dark:hover:border-gray-500'
                          }`}
                        >
                          <Moon className="w-5 h-5" />
                          Dark
                        </button>
                        <button
                          onClick={() => setTheme('auto')}
                          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium transition-colors ${
                            theme === 'auto'
                              ? 'border-steel-blue bg-steel-blue/10 text-steel-blue dark:bg-steel-blue/20'
                              : 'border-pearl-grey dark:border-gray-600 text-cool-charcoal dark:text-gray-300 hover:border-steel-blue/50 dark:hover:border-gray-500'
                          }`}
                        >
                          <Monitor className="w-5 h-5" />
                          Auto
                        </button>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-cool-charcoal dark:text-gray-200 mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4" />
                        Colour theme
                      </h4>
                      <p className="text-sm text-dusty-slate dark:text-gray-400 mb-4">
                        Pick the colour of your background and accents.
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                        {COLOUR_THEME_IDS.map((id) => (
                          <button
                            key={id}
                            onClick={() => setColourTheme(id)}
                            className={`flex items-center justify-center gap-1 px-2 py-3 rounded-xl border-2 font-medium transition-colors capitalize text-sm ${
                              colourTheme === id
                                ? 'border-steel-blue bg-steel-blue/10 text-steel-blue dark:bg-steel-blue/20'
                                : 'border-pearl-grey dark:border-gray-600 text-cool-charcoal dark:text-gray-300 hover:border-steel-blue/50 dark:hover:border-gray-500'
                            }`}
                          >
                            {id}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-cool-charcoal dark:text-gray-100">Notification Settings</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-cool-charcoal dark:text-gray-200">Memory Tags</h4>
                        <p className="text-sm text-dusty-slate dark:text-gray-400">Get notified when someone tags you in a memory</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-cool-charcoal dark:text-gray-200">Friend Requests</h4>
                        <p className="text-sm text-dusty-slate dark:text-gray-400">Get notified about new friend requests</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-cool-charcoal dark:text-gray-200">Messages</h4>
                        <p className="text-sm text-dusty-slate dark:text-gray-400">Get notified about new messages</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-cool-charcoal dark:text-gray-100">Privacy Settings</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-cool-charcoal dark:text-gray-200">Profile Visibility</h4>
                        <p className="text-sm text-dusty-slate dark:text-gray-400">Who can see your profile</p>
                      </div>
                      <select className="px-3 py-2 border border-pearl-grey dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg">
                        <option>Everyone</option>
                        <option>Friends Only</option>
                        <option>Private</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-cool-charcoal dark:text-gray-200">Memory Tagging</h4>
                        <p className="text-sm text-dusty-slate dark:text-gray-400">Who can tag you in memories</p>
                      </div>
                      <select className="px-3 py-2 border border-pearl-grey dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg">
                        <option>Everyone</option>
                        <option>Friends Only</option>
                        <option>No One</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'account' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-cool-charcoal dark:text-gray-100">Account Management</h3>
                  
                  <div className="space-y-4">
                    <div className="border border-pearl-grey dark:border-gray-600 rounded-xl p-4">
                      <h4 className="font-medium text-cool-charcoal dark:text-gray-200 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Legal
                      </h4>
                      <p className="text-sm text-dusty-slate dark:text-gray-400 mb-3">
                        Read our privacy, cookies, and terms policies.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => { setLegalDocumentType('privacy'); setLegalModalOpen(true); }}
                          className="px-3 py-2 text-sm bg-pearl-grey dark:bg-gray-600 text-cool-charcoal dark:text-gray-200 rounded-lg hover:opacity-90 transition-opacity"
                        >
                          Privacy Policy
                        </button>
                        <button
                          type="button"
                          onClick={() => { setLegalDocumentType('cookies'); setLegalModalOpen(true); }}
                          className="px-3 py-2 text-sm bg-pearl-grey dark:bg-gray-600 text-cool-charcoal dark:text-gray-200 rounded-lg hover:opacity-90 transition-opacity"
                        >
                          Cookies Policy
                        </button>
                        <button
                          type="button"
                          onClick={() => { setLegalDocumentType('terms'); setLegalModalOpen(true); }}
                          className="px-3 py-2 text-sm bg-pearl-grey dark:bg-gray-600 text-cool-charcoal dark:text-gray-200 rounded-lg hover:opacity-90 transition-opacity"
                        >
                          Terms of Service
                        </button>
                      </div>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
                      <h4 className="font-medium text-orange-900 mb-2">Export Your Data</h4>
                      <p className="text-sm text-orange-700 mb-3">
                        Download a copy of all your memories and data
                      </p>
                      <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
                        Request Export
                      </button>
                    </div>

                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                      <h4 className="font-medium text-red-900 mb-2">Delete Account</h4>
                      <p className="text-sm text-red-700 mb-3">
                        Permanently delete your account and all associated data. This action cannot be undone.
                      </p>
                      <button
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isDeleteModalOpen && (
        <DeleteAccountModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
        />
      )}

      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        documentType={legalDocumentType}
      />
    </>
  );

  return createPortal(modalContent, document.body);
};

export default SettingsModal;