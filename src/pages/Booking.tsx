import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { addDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { translations } from '../lib/translations';
import toast from 'react-hot-toast';
import { CalendarDays, Users, Phone, BedDouble } from 'lucide-react';
import { motion } from 'motion/react';

export function Booking() {
  const { user, language } = useStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const t = translations[language].booking;

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    date: '',
    people: 1,
    roomType: 'Standard'
  });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'bookings'), where('userId', '==', user.id));
    const unsub = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() });
      });
      data.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setMyBookings(data);
    }, (error) => {
      console.error("Bookings listener error:", error);
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });
    return () => unsub();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        userId: user.id,
        ...form,
        status: 'Pending',
        createdAt: new Date().toISOString()
      });
      toast.success(t.bookingSuccess);
      setForm(prev => ({ ...prev, phone: '', date: '', people: 1, roomType: 'Standard' }));
    } catch (err: any) {
      console.error("Booking submission error:", err);
      handleFirestoreError(err, OperationType.CREATE, 'bookings');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to translate room type dynamically if it's stored raw in Firestore
  const translateRoomType = (rt: string) => {
    if (rt === 'Standard') return t.roomStandard;
    if (rt === 'AC Room') return t.roomAc;
    if (rt === 'Dormitory') return t.roomDorm;
    return rt;
  };

  return (
    <div className="p-4 space-y-6">
      <div className="text-center space-y-2 mt-4 mb-2">
        <h2 className="text-3xl font-serif text-saffron-900">{t.title}</h2>
        <p className="text-slate-500 text-sm">{t.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 shadow-sm border border-saffron-100 space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">{t.fullName}</label>
          <input 
            type="text" 
            value={form.name} onChange={e => setForm({...form, name: e.target.value})}
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none"
            required disabled
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-1 flex items-center gap-1"><Phone className="w-3 h-3"/> {t.phone}</label>
            <input 
              type="tel" 
              value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-saffron-400 outline-none"
              required placeholder={t.phonePlace}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-1 flex items-center gap-1"><CalendarDays className="w-3 h-3"/> {t.date}</label>
            <input 
              type="date" 
              value={form.date} onChange={e => setForm({...form, date: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-saffron-400 outline-none text-sm"
              required min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-1 flex items-center gap-1"><Users className="w-3 h-3"/> {t.persons}</label>
            <input 
              type="number" 
              value={form.people} onChange={e => setForm({...form, people: parseInt(e.target.value)})}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-saffron-400 outline-none text-sm"
              required min="1" max="10"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-1 flex items-center gap-1"><BedDouble className="w-3 h-3"/> {t.roomType}</label>
            <div className="relative">
              <select 
                value={form.roomType} onChange={e => setForm({...form, roomType: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-saffron-400 outline-none text-sm appearance-none"
              >
                <option value="Standard">{t.roomStandard}</option>
                <option value="AC Room">{t.roomAc}</option>
                <option value="Dormitory">{t.roomDorm}</option>
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 bg-saffron-600 hover:bg-saffron-700 text-white font-medium py-3.5 px-4 rounded-xl shadow-md transition-all disabled:opacity-70 flex justify-center cursor-pointer"
        >
          {isSubmitting ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : t.requestBtn}
        </button>
      </form>

      {myBookings.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="font-bold text-lg text-slate-800 ml-1">{t.myBookings}</h3>
          {myBookings.map((bk, i) => (
             <motion.div
               key={bk.id}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: i * 0.1 }}
               className="bg-white p-4 rounded-xl shadow-sm border border-saffron-50 flex justify-between items-center"
             >
               <div>
                 <p className="font-semibold text-slate-800">{translateRoomType(bk.roomType)}</p>
                 <p className="text-xs text-slate-500">{new Date(bk.date).toLocaleDateString()} • {bk.people} {t.personsSuffix}</p>
               </div>
               <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                 bk.status === 'Approved' ? 'bg-green-100 text-green-700' :
                 bk.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                 'bg-amber-100 text-amber-700'
               }`}>
                 {bk.status?.toLowerCase() === 'approved' ? t.approvedStatus :
                  bk.status?.toLowerCase() === 'rejected' ? t.rejectedStatus :
                  t.pendingStatus}
               </span>
             </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

