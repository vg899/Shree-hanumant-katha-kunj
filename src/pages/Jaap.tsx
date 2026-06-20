import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, getDoc, setDoc, increment, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { translations } from '../lib/translations';
import toast from 'react-hot-toast';

export function Jaap() {
  const { user, language } = useStore();
  const [count, setCount] = useState(0);
  const [dailyTarget] = useState(108); // Fixed daily target logic
  const [isSyncing, setIsSyncing] = useState(false);
  const [totalUserJaap, setTotalUserJaap] = useState(user?.totalJaap || 0);
  const t = translations[language].jaap;

  // Sync with firestore on mount
  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      try {
        const userRef = doc(db, 'users', user.id);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          setTotalUserJaap(snap.data().totalJaap || 0);
        }
      } catch (err) {
        console.error("Fetch stats error:", err);
      }
    };
    fetchStats();
  }, [user]);

  const handleTap = useCallback(async () => {
    setCount(c => c + 1);
    setTotalUserJaap(c => c + 1);

    // Provide haptic feedback if available
    if (window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(50);
    }

    // Sync to DB immediately on debounced or just directly increment via firestore
    // For production scaling, we should debounce, but we'll do direct for now with error catching
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.id);
      await updateDoc(userRef, {
        totalJaap: increment(1)
      });
    } catch (e) {
      // If doc doesn't exist, create it (edge case)
      try {
        await setDoc(doc(db, 'users', user.id), {
          id: user.id,
          name: user.name,
          role: user.role,
          totalJaap: increment(1),
          createdAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error("Firestore error", err);
      }
    }
  }, [user]);

  const progress = Math.min((count / dailyTarget) * 100, 100);

  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[80vh] space-y-12">
      
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-saffron-900">{t.title}</h2>
        <p className="text-slate-500 text-sm">{t.subtitle}</p>
      </div>

      <div className="relative w-64 h-64 flex items-center justify-center">
        {/* Progress ring */}
        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
          <circle
            cx="128"
            cy="128"
            r="120"
            className="stroke-saffron-100"
            strokeWidth="8"
            fill="none"
          />
          <motion.circle
            cx="128"
            cy="128"
            r="120"
            className="stroke-saffron-500 drop-shadow-md"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 120}
            initial={{ strokeDashoffset: 2 * Math.PI * 120 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 120 * (1 - progress / 100) }}
            transition={{ type: "spring", bounce: 0, duration: 1 }}
          />
        </svg>

        {/* Tap Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleTap}
          className="relative z-10 w-48 h-48 rounded-full bg-gradient-to-br from-saffron-400 to-saffron-600 shadow-xl shadow-saffron-200 flex flex-col items-center justify-center text-white select-none active:bg-saffron-700 cursor-pointer"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <span className="text-5xl font-bold font-serif mb-1">{count}</span>
          <span className="text-xs uppercase tracking-widest opacity-80">{t.tapToChant}</span>
        </motion.button>
        
        {/* Floating particles on tap could go here */}
      </div>

      <div className="bg-white w-full rounded-2xl p-4 shadow-sm border border-saffron-50 flex items-center justify-between text-sm">
        <div className="text-center">
          <p className="text-slate-400 text-xs">{t.dailyTarget}</p>
          <p className="font-semibold text-slate-700 text-lg">{dailyTarget}</p>
        </div>
        <div className="w-px h-8 bg-saffron-100"></div>
        <div className="text-center">
          <p className="text-slate-400 text-xs">{t.totalJaap}</p>
          <p className="font-semibold text-saffron-600 text-lg">{totalUserJaap}</p>
        </div>
      </div>
    </div>
  );
}

