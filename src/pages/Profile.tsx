import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { doc, getDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PinModal } from '../components/PinModal';
import { translations } from '../lib/translations';
import { motion } from 'motion/react';

export function Profile() {
  const { user, logout, language } = useStore();
  const navigate = useNavigate();
  const [totalJaap, setTotalJaap] = useState(user?.totalJaap || 0);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [showPin, setShowPin] = useState(false);
  const tCommon = translations[language].common;
  const tProfile = translations[language].profile;
  const tJaap = translations[language].jaap;

  useEffect(() => {
    if (!user) return;
    
    // Fetch latest user stats
    const fetchUser = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.id));
        if (snap.exists()) {
          setTotalJaap(snap.data().totalJaap || 0);
        }
      } catch (err) {
        console.error("Profile fetch user error:", err);
      }
    };
    fetchUser();

    // Fetch leaderboard
    const fetchLeaderboard = async () => {
      try {
        const q = query(collection(db, 'users'), orderBy('totalJaap', 'desc'), limit(5));
        const res = await getDocs(q);
        const data: any[] = [];
        res.forEach(d => data.push({id: d.id, ...d.data()}));
        setLeaderboard(data);
      } catch (err) {
        console.error("Profile fetch leaderboard error:", err);
      }
    };
    fetchLeaderboard();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col items-center justify-center mt-6 mb-4">
        <div className="w-20 h-20 bg-saffron-100 text-saffron-600 rounded-full flex items-center justify-center mb-3">
          <UserIcon className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-saffron-900">{user?.name}</h2>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">
          {user?.role === 'guest' ? tProfile.devoteeRank : user?.role}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-saffron-50 text-center">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{tJaap.totalJaap}</p>
          <p className="text-2xl font-bold text-saffron-600">{totalJaap}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-saffron-50 text-center">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{tProfile.devotionLevel}</p>
          <p className="text-2xl font-bold text-saffron-600">{tProfile.devoteeRank}</p>
        </div>
      </div>

      {user?.role === 'admin' && (
        <button
          onClick={() => setShowPin(true)}
          className="w-full py-4 bg-slate-800 text-white rounded-xl shadow-md font-medium flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-5 h-5" />
          {tCommon.adminPanel}
        </button>
      )}

      {/* Leaderboard */}
      <section className="bg-white rounded-2xl p-5 shadow-sm border border-saffron-100">
        <h3 className="font-bold text-lg text-slate-800 mb-4 border-b border-saffron-50 pb-2">{tProfile.leaderboardTitle}</h3>
        <div className="space-y-3">
          {leaderboard.map((u, i) => (
            <div key={u.id} className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-3">
                <span className="text-slate-400 font-mono font-medium">{i + 1}.</span>
                <span className="font-medium text-slate-700">{u.name}</span>
                {i === 0 && <span className="text-sm">👑</span>}
              </div>
              <span className="font-bold text-saffron-600">{u.totalJaap}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-4 pt-4">
        <button
          onClick={handleLogout}
          className="w-full py-3.5 bg-red-50 text-red-600 font-medium rounded-xl hover:bg-red-100 transition-colors flex justify-center items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> {tCommon.signOut}
        </button>
        
        {user?.role !== 'admin' && (
          <div className="text-center">
            <Link to="/admin-login" className="text-[10px] text-slate-300 hover:text-slate-500 transition-colors">
              {tCommon.appVersion}
            </Link>
          </div>
        )}
      </div>

      <PinModal 
        isOpen={showPin} 
        onClose={() => setShowPin(false)} 
        onSuccess={() => {
          setShowPin(false);
          navigate('/admin');
        }}
      />
    </div>
  );
}

