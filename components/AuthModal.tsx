import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Mail, Lock, User, X, Loader, AlertTriangle } from 'lucide-react';
import { Theme } from '../types';

interface AuthModalProps {
  onClose: () => void;
  theme: Theme;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, theme }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        onClose();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        alert('Check your email for the confirmation link!');
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const bgClass = theme === 'cyberpunk' ? 'bg-black border border-neon-cyan shadow-[0_0_50px_rgba(0,243,255,0.2)]' : 'bg-white border-gray-200 shadow-2xl';
  const textClass = theme === 'cyberpunk' ? 'text-white' : 'text-gray-900';
  const inputClass = theme === 'cyberpunk' 
    ? 'bg-gray-900 border-gray-700 text-white focus:border-neon-cyan' 
    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-emerald-500';

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up">
      <div className={`w-full max-w-md p-8 rounded-2xl relative ${bgClass}`}>
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-500/10 transition-colors"
        >
          <X className={`w-5 h-5 ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-500'}`} />
        </button>

        <div className="text-center mb-8">
          <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${theme === 'cyberpunk' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-emerald-100 text-emerald-600'}`}>
            <User className="w-6 h-6" />
          </div>
          <h2 className={`text-2xl font-bold ${textClass}`}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className={`text-sm mt-1 ${theme === 'cyberpunk' ? 'text-gray-400' : 'text-gray-500'}`}>
            {isLogin ? 'Sync your progress across devices' : 'Join the elite preparation squad'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-500 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none transition-all ${inputClass}`}
                placeholder="aspirant@upsc.com"
              />
            </div>
          </div>
          
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="w-5 h-5 text-gray-400" />
              </div>
              <input 
                type="password" 
                required 
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none transition-all ${inputClass}`}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all mt-6
              ${theme === 'cyberpunk' 
                ? 'bg-neon-cyan text-black hover:bg-white shadow-[0_0_15px_rgba(0,243,255,0.4)]' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg'
              } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? <Loader className="w-5 h-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className={`text-sm hover:underline ${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-emerald-600'}`}
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};