import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

interface SignUpFormProps {
  onSuccess: () => void;
}

const SignUpForm: React.FC<SignUpFormProps> = ({ onSuccess }) => {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    const { error } = await signUp(email, password);

    if (error) {
      // Handle specific error types with user-friendly messages
      let errorMessage = error.message;
      
      if (error.message.includes('rate limit') || error.message.includes('Email rate limit')) {
        errorMessage = 'Too many signup attempts. Please wait a few minutes before trying again. If this persists, the email may already be registered - try signing in instead.';
      } else if (error.message.includes('already registered') || error.message.includes('User already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (error.message.includes('Invalid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.message.includes('Password')) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } else {
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    }

    setLoading(false);
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-sage-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-sage-green" />
        </div>
        <h3 className="text-lg font-semibold text-cool-charcoal mb-2">Account Created!</h3>
        <p className="text-dusty-slate">
          Welcome to Momentary! You can now start capturing your memories.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="text-sm font-medium block mb-1">{error}</span>
            {error.includes('rate limit') && (
              <div className="text-xs text-red-500 mt-2 space-y-1">
                <p>💡 <strong>Quick fixes:</strong></p>
                <ul className="list-disc list-inside ml-2 space-y-0.5">
                  <li>Wait 5-10 minutes before trying again</li>
                  <li>Check if you already have an account - try signing in</li>
                  <li>If you're testing, disable email confirmation in Supabase settings</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="signup-email" className="block text-sm font-medium text-cool-charcoal mb-2">
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dusty-slate w-4 h-4" />
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full pl-10 pr-4 py-3 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-cool-charcoal"
          />
        </div>
      </div>

      <div>
        <label htmlFor="signup-password" className="block text-sm font-medium text-cool-charcoal mb-2">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dusty-slate w-4 h-4" />
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
            className="w-full pl-10 pr-12 py-3 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-cool-charcoal"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-dusty-slate hover:text-steel-blue transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-xs text-dusty-slate mt-1">Must be at least 6 characters</p>
      </div>

      <div>
        <label htmlFor="confirm-password" className="block text-sm font-medium text-cool-charcoal mb-2">
          Confirm Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dusty-slate w-4 h-4" />
          <input
            id="confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            className="w-full pl-10 pr-12 py-3 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-cool-charcoal"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-dusty-slate hover:text-steel-blue transition-colors"
          >
            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !email || !password || !confirmPassword}
        className="w-full bg-steel-blue text-white py-3 px-6 rounded-xl font-medium hover:bg-dusty-slate disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
};

export default SignUpForm;