import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { Bell, Volume2, VolumeX } from 'lucide-react';
import { translations } from '../lib/translations';

interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  isActive: boolean;
}

export function Home() {
  const { settings, user, language } = useStore();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isMuted, setIsMuted] = useState(true);
  const t = translations[language].home;

  useEffect(() => {
    const q = query(collection(db, 'notices'), orderBy('date', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const parsed: Notice[] = [];
      snapshot.forEach(doc => {
        const d = doc.data() as Notice;
        d.id = doc.id;
        if (d.isActive !== false) parsed.push(d); // Default true if undefined
      });
      setNotices(parsed);
    }, (error) => {
      console.error("Notices listener error:", error);
      handleFirestoreError(error, OperationType.LIST, 'notices');
    });
    return () => unsub();
  }, []);

  const videoUrl = new URL(settings.youtubeLink || 'https://www.youtube.com/embed/lCzGwuc_VuM');
  videoUrl.searchParams.set('autoplay', '1');
  videoUrl.searchParams.set('mute', isMuted ? '1' : '0');
  videoUrl.searchParams.set('controls', '1');

  return (
    <div className="p-4 space-y-6">
      <div className="text-center space-y-1 my-4">
        <h2 className="text-2xl font-serif font-bold text-saffron-900">{t.title}</h2>
        <p className="text-saffron-700 text-sm font-medium">{t.subtitle}</p>
        <p className="text-xs text-slate-500 mt-2">{t.welcomeUser}{user?.name} 🙏</p>
      </div>

      {/* Live Aarti Darshan */}
      <section className="bg-white rounded-2xl shadow-sm border border-saffron-100 overflow-hidden">
        <div className="bg-saffron-50 px-4 py-3 border-b border-saffron-100 flex items-center justify-between">
          <h3 className="font-semibold text-saffron-900 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            {t.liveAarti}
          </h3>
        </div>
        <div className="relative pb-[56.25%] h-0">
          <iframe
            src={videoUrl.toString()}
            className="absolute top-0 left-0 w-full h-full"
            title="Live Aarti"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        <button
          onClick={() => setIsMuted(prev => !prev)}
          className="w-full py-3 bg-saffron-50 text-saffron-700 font-medium text-sm hover:bg-saffron-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          {isMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {isMuted ? t.enableSound : t.muteSound}
        </button>
      </section>

      {/* Notices */}
      <section className="space-y-3">
        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2 px-1">
          <Bell className="w-5 h-5 text-saffron-500" />
          {t.notices}
        </h3>
        
        <div className="space-y-3">
          {notices.length === 0 ? (
            <p className="text-sm text-slate-500 italic px-2">{t.noNotices}</p>
          ) : (
            notices.map((notice, i) => (
              <motion.div
                key={notice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-4 rounded-2xl shadow-sm border border-saffron-50 space-y-2 relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-saffron-400"></div>
                <h4 className="font-semibold text-saffron-900 leading-tight">{notice.title}</h4>
                <p className="text-sm text-slate-600">{notice.content}</p>
                <p className="text-xs text-slate-400 pt-1">{new Date(notice.date).toLocaleDateString()}</p>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

