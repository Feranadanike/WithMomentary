import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

// Force Supabase connection - no fallback to local mode
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://uxdhgszfgaxqsjsmitgj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV4ZGhnc3pmZ2F4cXNqc21pdGdqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIwMDg0MTgsImV4cCI6MjA2NzU4NDQxOH0.AR-8orcwLQiemBO_SiSzTQ3nZGjY8Mdn_L0E4Gfrh00';

// Debug logging to help troubleshoot connection issues
console.log('🔧 Supabase Configuration Check:');
console.log('VITE_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
console.log('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing');
console.log('Environment variables from import.meta.env:', import.meta.env);
console.log('Final supabaseUrl:', supabaseUrl);
console.log('Final supabaseAnonKey:', supabaseAnonKey ? 'Set (length: ' + supabaseAnonKey.length + ')' : 'Missing');

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase environment variables are missing. App will use mock data.');
  console.log('Expected variables:');
  console.log('- VITE_SUPABASE_URL=your_supabase_project_url');
  console.log('- VITE_SUPABASE_ANON_KEY=your_supabase_anon_key');
  console.log('📝 Mock memories will be loaded instead');
}

// Create a dummy client if environment variables are not set
console.log('🔧 Creating Supabase client...');
console.log('supabaseUrl exists:', !!supabaseUrl);
console.log('supabaseAnonKey exists:', !!supabaseAnonKey);

// Always create Supabase client - no null fallback
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

console.log('🔧 Supabase client created: ✅ Success');

// Make supabase available globally for debugging
if (typeof window !== 'undefined') {
  (window as any).supabase = supabase;
  console.log('🔧 window.supabase set: ✅ Available');
}

// Test connection
supabase.auth.getSession().then(({ data, error }) => {
  if (error) {
    console.error('❌ Supabase connection test failed:', error.message);
  } else {
    console.log('✅ Supabase connection successful');
  }
}).catch(err => {
  console.error('❌ Supabase connection error:', err);
});