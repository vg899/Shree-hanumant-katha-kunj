import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { Toaster } from 'react-hot-toast';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useStore } from '../../store/useStore';
import { LanguageToggle } from '../LanguageToggle';
import { translations } from '../../lib/translations';

export function Layout() {
  const { setSettings, settings, language } = useStore();
  const t = translations[language].common;

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'general'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSettings({
          logoUrl: data.logoUrl,
          youtubeLink: data.youtubeLink || settings.youtubeLink,
          donationQrUrl: data.donationQrUrl,
        });
      }
    }, (error) => {
      console.error("Settings listener error:", error);
      handleFirestoreError(error, OperationType.GET, 'settings/general');
    });
    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-saffron-50 text-slate-800 font-sans flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen relative shadow-2xl overflow-x-hidden flex flex-col">
        {/* Dynamic Header */}
        <header className="bg-saffron-600 text-white p-4 sticky top-0 z-40 shadow-md rounded-b-2xl flex flex-col items-center justify-center relative">
          <div className="absolute top-4 right-4 z-50">
            <LanguageToggle />
          </div>
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt="Logo" className="h-12 w-12 object-contain mb-2 rounded-full border-2 border-saffron-200" />
          ) : (
            <div className="h-12 w-12 bg-white/20 rounded-full flex items-center justify-center text-xl mb-2 border-2 border-saffron-200">
              🛕
            </div>
          )}
          <h1 className="font-serif font-bold text-xl tracking-wide uppercase text-shadow-sm">{t.jaiShriRam}</h1>
        </header>

        <main className="flex-1 pb-24 overflow-y-auto">
          <Outlet />
        </main>
        <BottomNav />
      </div>
      <Toaster position="top-center" toastOptions={{ 
        style: { borderRadius: '9999px', background: '#333', color: '#fff' } 
      }} />
    </div>
  );
}

