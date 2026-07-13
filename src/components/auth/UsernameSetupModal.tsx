import React, { useState } from 'react';
import { X, User, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ProfileService } from '../../services/profileService';

interface UsernameSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (username: string) => void;
}

const UsernameSetupModal: React.FC<UsernameSetupModalProps> = ({ isOpen, onClose, onComplete }) => {
  const { user } = useAuth();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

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

  const validateUsername = (value: string) => {
    // Username rules: 3-20 characters, alphanumeric and underscores only
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(value);
  };

  const checkUsernameAvailability = async (value: string) => {
    if (!validateUsername(value)) {
      setIsAvailable(false);
      return;
    }

    try {
      if (!user) {
        // If no user, just do basic validation
        const isAvailable = !['admin', 'user', 'test', 'momentary'].includes(value.toLowerCase());
        setIsAvailable(isAvailable);
        return;
      }
      
      // Check against database if user is logged in
      const isAvailable = await ProfileService.checkUsernameAvailability(value);
      setIsAvailable(isAvailable);
    } catch (err) {
      console.error('Error checking username availability:', err);
      // Fallback to basic check if database fails
      const isAvailable = !['admin', 'user', 'test', 'momentary'].includes(value.toLowerCase());
      setIsAvailable(isAvailable);
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setError(null);
    
    if (value.length >= 3) {
      checkUsernameAvailability(value);
    } else {
      setIsAvailable(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!user) {
      setError('You must be logged in to set a username');
      setLoading(false);
      return;
    }

    if (!validateUsername(username)) {
      setError('Username must be 3-20 characters and contain only letters, numbers, and underscores');
      setLoading(false);
      return;
    }

    if (isAvailable === false) {
      setError('This username is already taken');
      setLoading(false);
      return;
    }

    try {
      // Update user profile with username
      await ProfileService.updateProfile(user.id, { 
        username,
        name: user.email?.split('@')[0] || 'User' // Ensure name is set
      });
      onComplete(username);
    } catch (err) {
      console.error('Error setting username:', err);
      setError(err instanceof Error ? err.message : 'Failed to set username. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          // Don't allow closing by clicking outside - force username creation
        }
      }}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <h2 className="text-xl font-semibold text-cool-charcoal">Create Your Username</h2>
          {/* Don't show close button - force username creation */}
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-steel-blue to-dusty-slate rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
              Choose Your Username
            </h3>
            <p className="text-dusty-slate text-sm">
              Your username will help friends find and tag you in their memories. 
              You can change it later in settings.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-cool-charcoal mb-2">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dusty-slate">@</span>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  placeholder="your_username"
                  required
                  className="w-full pl-8 pr-12 py-3 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-cool-charcoal"
                />
                {username.length >= 3 && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {isAvailable === true && (
                      <Check className="w-5 h-5 text-sage-green" />
                    )}
                    {isAvailable === false && (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                )}
              </div>
              
              {username.length > 0 && username.length < 3 && (
                <p className="text-xs text-dusty-slate mt-1">
                  Username must be at least 3 characters
                </p>
              )}
              
              {username.length >= 3 && !validateUsername(username) && (
                <p className="text-xs text-red-500 mt-1">
                  Only letters, numbers, and underscores allowed
                </p>
              )}
              
              {isAvailable === true && (
                <p className="text-xs text-sage-green mt-1">
                  ✓ Username is available!
                </p>
              )}
              
              {isAvailable === false && (
                <p className="text-xs text-red-500 mt-1">
                  ✗ Username is already taken
                </p>
              )}
            </div>

            <div className="bg-steel-blue/10 rounded-xl p-4">
              <h4 className="font-medium text-cool-charcoal mb-2">Username Rules:</h4>
              <ul className="text-sm text-dusty-slate space-y-1">
                <li>• 3-20 characters long</li>
                <li>• Letters, numbers, and underscores only</li>
                <li>• Must be unique</li>
                <li>• Cannot be changed easily later</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading || !username || !validateUsername(username) || isAvailable !== true}
              className="w-full bg-steel-blue text-white py-3 px-6 rounded-xl font-medium hover:bg-dusty-slate disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating Username...' : 'Create Username'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UsernameSetupModal;