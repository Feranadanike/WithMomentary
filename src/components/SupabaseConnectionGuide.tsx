import React from 'react';
import { AlertCircle, Copy, Check, ExternalLink } from 'lucide-react';

interface SupabaseConnectionGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const SupabaseConnectionGuide: React.FC<SupabaseConnectionGuideProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-pearl-grey">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-cool-charcoal">Connect to Supabase</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Why Connect Supabase?</h3>
            <p className="text-blue-700 text-sm">
              Supabase provides authentication, database storage, and real-time features for your memories. 
              Without it, you can only create local memories that won't sync across devices.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-cool-charcoal">Quick Setup Steps:</h3>
            
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-steel-blue text-white rounded-full flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-cool-charcoal mb-2">Create Supabase Project</h4>
                  <p className="text-dusty-slate text-sm mb-3">
                    Go to Supabase and create a new project (it's free!)
                  </p>
                  <a
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-sage-green text-white rounded-lg hover:bg-sage-green/80 transition-colors text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Supabase Dashboard
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 bg-steel-blue text-white rounded-full flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-cool-charcoal mb-2">Get Your Project Credentials</h4>
                  <p className="text-dusty-slate text-sm mb-3">
                    From your project dashboard, go to Settings → API to find:
                  </p>
                  <ul className="text-dusty-slate text-sm space-y-1 ml-4">
                    <li>• Project URL</li>
                    <li>• Anon/Public Key</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 bg-steel-blue text-white rounded-full flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-cool-charcoal mb-2">Create .env File</h4>
                  <p className="text-dusty-slate text-sm mb-3">
                    Create a <code className="bg-pearl-grey px-2 py-1 rounded">.env</code> file in your project root with:
                  </p>
                  <div className="bg-cool-charcoal text-white p-4 rounded-lg font-mono text-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span>VITE_SUPABASE_URL=your_project_url_here</span>
                      <button
                        onClick={() => copyToClipboard('VITE_SUPABASE_URL=your_project_url_here', 'url')}
                        className="p-1 hover:bg-white/20 rounded transition-colors"
                      >
                        {copied === 'url' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>VITE_SUPABASE_ANON_KEY=your_anon_key_here</span>
                      <button
                        onClick={() => copyToClipboard('VITE_SUPABASE_ANON_KEY=your_anon_key_here', 'key')}
                        className="p-1 hover:bg-white/20 rounded transition-colors"
                      >
                        {copied === 'key' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 bg-steel-blue text-white rounded-full flex items-center justify-center font-bold text-sm">
                  4
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-cool-charcoal mb-2">Restart Development Server</h4>
                  <p className="text-dusty-slate text-sm mb-3">
                    After creating the .env file, restart your development server:
                  </p>
                  <div className="bg-cool-charcoal text-white p-3 rounded-lg font-mono text-sm">
                    <div className="flex items-center justify-between">
                      <span>npm run dev</span>
                      <button
                        onClick={() => copyToClipboard('npm run dev', 'restart')}
                        className="p-1 hover:bg-white/20 rounded transition-colors"
                      >
                        {copied === 'restart' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
            <h3 className="font-semibold text-orange-900 mb-2">Need Help?</h3>
            <p className="text-orange-700 text-sm mb-3">
              If you're still having trouble, check the browser console for specific error messages.
            </p>
            <div className="space-y-2 text-sm">
              <p className="text-orange-700">Common issues:</p>
              <ul className="text-orange-600 ml-4 space-y-1">
                <li>• Make sure .env file is in the project root (same level as package.json)</li>
                <li>• Restart the dev server after creating .env</li>
                <li>• Check that your Supabase project is active</li>
                <li>• Verify the URL and key are copied correctly</li>
              </ul>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-steel-blue text-white rounded-xl font-medium hover:bg-dusty-slate transition-colors"
            >
              Got It!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupabaseConnectionGuide;