import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, Trash2, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AccountService } from '../../services/accountService';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ isOpen, onClose }) => {
  const { user, signOut } = useAuth();
  const [step, setStep] = useState<'warning' | 'confirm' | 'deleting' | 'success'>('warning');
  const [confirmText, setConfirmText] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const handleClose = () => {
    if (step !== 'deleting') {
      setStep('warning');
      setConfirmText('');
      setReason('');
      setError(null);
      onClose();
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) {
      setError('No user found');
      return;
    }

    if (confirmText !== 'DELETE MY ACCOUNT') {
      setError('Please type "DELETE MY ACCOUNT" exactly as shown');
      return;
    }

    setStep('deleting');
    setError(null);

    try {
      // Delete account data
      await AccountService.deleteAccount(user.id);
      
      // Try to delete the auth user
      try {
        await AccountService.deleteAuthUser();
      } catch (authError) {
        console.error('Auth user deletion failed:', authError);
        // Show warning but continue - user data is deleted
        setError('Account data deleted, but you may need to contact support if you can still log in.');
        setStep('confirm');
        return;
      }
      
      setStep('success');
      
      // Sign out after a brief delay
      setTimeout(async () => {
        await signOut();
        handleClose();
      }, 2000);
    } catch (err) {
      console.error('Account deletion failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete account');
      setStep('confirm');
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div 
      id="delete-account-modal"
      className="modal-overlay fixed inset-0 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && step !== 'deleting') {
          handleClose();
        }
      }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 10000,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-cool-charcoal">Delete Account</h2>
          </div>
          {step !== 'deleting' && (
            <button
              onClick={handleClose}
              className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-dusty-slate" />
            </button>
          )}
        </div>

        <div className="p-6">
          {step === 'warning' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                  Are you sure you want to delete your account?
                </h3>
                <p className="text-dusty-slate text-sm">
                  This action cannot be undone and will permanently delete all your data.
                </p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <h4 className="font-semibold text-red-900 mb-2">What will be deleted:</h4>
                <ul className="text-red-700 text-sm space-y-1">
                  <li>• All your memories and photos</li>
                  <li>• Your profile and username</li>
                  <li>• All conversations and messages</li>
                  <li>• Friend connections</li>
                  <li>• Notifications and activity</li>
                  <li>• Your account login credentials</li>
                </ul>
              </div>

              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-cool-charcoal mb-2">
                  Why are you leaving? (Optional)
                </label>
                <textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Help us improve by sharing your feedback..."
                  rows={3}
                  className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent resize-none text-cool-charcoal"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleClose}
                  className="flex-1 px-4 py-3 border border-pearl-grey rounded-xl font-medium text-cool-charcoal hover:bg-pearl-grey transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setStep('confirm')}
                  className="flex-1 bg-red-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-red-700 transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 'confirm' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                  Final Confirmation
                </h3>
                <p className="text-dusty-slate text-sm">
                  To confirm deletion, please type <strong>"DELETE MY ACCOUNT"</strong> below:
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type: DELETE MY ACCOUNT"
                  className="w-full px-4 py-3 border border-red-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-center font-mono text-cool-charcoal"
                />
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                <p className="text-orange-700 text-sm">
                  <strong>Last chance!</strong> Once you click "Delete Account", all your data will be permanently removed and cannot be recovered.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep('warning')}
                  className="flex-1 px-4 py-3 border border-pearl-grey rounded-xl font-medium text-cool-charcoal hover:bg-pearl-grey transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={confirmText !== 'DELETE MY ACCOUNT'}
                  className="flex-1 bg-red-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}

          {step === 'deleting' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
              </div>
              <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                Deleting Your Account
              </h3>
              <p className="text-dusty-slate text-sm">
                Please wait while we remove all your data...
              </p>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-cool-charcoal mb-2">
                Account Deleted
              </h3>
              <p className="text-dusty-slate text-sm">
                Your account has been successfully deleted. You will be signed out shortly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default DeleteAccountModal;