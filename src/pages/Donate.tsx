import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { translations } from '../lib/translations';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { QrCode, HandHeart } from 'lucide-react';

export function Donate() {
  const { settings, user, language } = useStore();
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const t = translations[language].donate;

  // default qr code placeholder if none is set
  const qrUrl = settings.donationQrUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=UPI:contact@ramsita.com';

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return toast.error(t.validAmountErr);
    if (!user) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'donations'), {
        userId: user.id,
        userName: user.name,
        amount: Number(amount),
        status: 'pending',
        date: new Date().toISOString()
      });
      toast.success(t.successRecord);
      setAmount('');
      setShowForm(false);
    } catch (err: any) {
      if (err?.code === 'permission-denied') {
        toast.error('Permission denied: Update Firestore rules.');
      } else {
        toast.error('Failed to save record.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="text-center space-y-2 my-4">
        <h2 className="text-3xl font-serif text-saffron-900">{t.title}</h2>
        <p className="text-slate-500 text-sm">{t.subtitle}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-saffron-100 p-6 flex flex-col items-center">
        <div className="p-4 bg-saffron-50 rounded-xl border-2 border-dashed border-saffron-200 mb-6 relative group">
          <QrCode className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-saffron-200 opacity-50" />
          <img src={qrUrl} alt="Donate QR" className="w-48 h-48 mix-blend-multiply relative z-10" />
        </div>
        <p className="font-semibold text-slate-800 text-lg">{t.scanToDonate}</p>
        <p className="text-sm text-slate-500 text-center mt-2 max-w-[250px]">
          {t.upiInstructions}
        </p>

        {!showForm ? (
          <button 
            onClick={() => setShowForm(true)}
            className="mt-6 text-saffron-600 font-medium text-sm flex items-center gap-2 hover:text-saffron-700 cursor-pointer"
          >
            <HandHeart className="w-4 h-4" /> {t.pDonated}
          </button>
        ) : (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleRecord}
            className="w-full mt-6 space-y-4"
          >
            <div className="h-px w-full bg-saffron-50 mb-4"></div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">{t.amountLabel}</label>
              <input 
                type="number" 
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder={t.amountPlace}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-saffron-400 focus:ring-2 focus:ring-saffron-100 outline-none transition-all placeholder:text-slate-400"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-saffron-600 hover:bg-saffron-700 text-white font-medium py-3 px-4 rounded-xl shadow-md transition-all disabled:opacity-70 flex justify-center cursor-pointer"
            >
              {isSubmitting ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : t.recordDonation}
            </button>
          </motion.form>
        )}
      </div>
    </div>
  );
}

