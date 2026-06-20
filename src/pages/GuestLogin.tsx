import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { doc, setDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { LanguageToggle } from '../components/LanguageToggle';
import { translations } from '../lib/translations';
import toast from 'react-hot-toast';

export function GuestLogin() {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, language } = useStore();
  const t = translations[language].guestLogin;

  const handleEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t.errorEnter);
      return;
    }

    setIsLoading(true);
    try {
      let generatedId;
      try {
        const authCredential = await signInAnonymously(auth);
        generatedId = authCredential.user.uid;
      } catch (authErr) {
        console.warn("Firebase Anonymous Auth failed or disabled. Falling back to generated guest ID:", authErr);
        generatedId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      }
      
      const guestUser = {
        id: generatedId,
        name: name.trim(),
        role: 'guest' as const,
        totalJaap: 0,
        createdAt: new Date().toISOString()
      };

      // Store in Firebase
      try {
        await setDoc(doc(db, 'users', generatedId), guestUser);
      } catch (err: any) {
        handleFirestoreError(err, OperationType.CREATE, `users/${generatedId}`);
      }

      // Store in Zustand
      setUser({
        id: guestUser.id,
        name: guestUser.name,
        role: guestUser.role,
        totalJaap: guestUser.totalJaap
      });

      toast.success(t.welcomeMessage);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'permission-denied') {
        toast.error(t.fbError, { duration: 6000 });
      } else {
        toast.error('Error entering app. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center relative pt-12">
      <div className="absolute top-4 right-4 z-50">
        <LanguageToggle />
      </div>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 space-y-4">
          <div className="mx-auto w-24 h-24 bg-saffron-100 text-saffron-600 rounded-full flex items-center justify-center text-4xl shadow-inner mb-4">
            🛕
          </div>
          <h1 className="text-3xl font-serif font-bold text-saffron-900 leading-tight whitespace-pre-line">
            {t.appName}
          </h1>
          <p className="text-sm font-medium text-saffron-700 uppercase tracking-widest">
            {t.subtitle}
          </p>
          <p className="text-xs text-slate-500">
            {t.maharaj}
          </p>
        </div>

        <form onSubmit={handleEntry} className="space-y-6 bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-saffron-50">
          <div className="space-y-2 text-left">
            <label className="text-sm font-semibold text-slate-700 ml-1">{t.labelName}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.placeholderName}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-saffron-400 focus:ring-2 focus:ring-saffron-100 outline-none transition-all placeholder:text-slate-400"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-saffron-200 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>{t.btnEnter}</>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
