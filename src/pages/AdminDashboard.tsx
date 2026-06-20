import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Navigate } from 'react-router-dom';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, setDoc, addDoc, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import toast from 'react-hot-toast';
import { Settings, Users, CheckCircle, XCircle, Trash2 } from 'lucide-react';

export function AdminDashboard() {
  const { user, isAdminUnlocked } = useStore();
  const [tab, setTab] = useState<'overview' | 'bookings' | 'notices' | 'settings'>('overview');

  // Stats
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalJaapAll, setTotalJaapAll] = useState(0);
  const [bookings, setBookings] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  
  // Settings
  const [logoUrl, setLogoUrl] = useState('');
  const [ytLink, setYtLink] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  
  // New Notice
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeContent, setNewNoticeContent] = useState('');

  useEffect(() => {
    if (!isAdminUnlocked || user?.role !== 'admin') return;

    // Users & total jaap
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setTotalUsers(snap.size);
      let t = 0;
      snap.forEach(d => { t += (d.data().totalJaap || 0) });
      setTotalJaapAll(t);
    }, (error) => {
      console.error("Admin users error:", error);
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    // Bookings
    const unsubBookings = onSnapshot(query(collection(db, 'bookings'), orderBy('createdAt', 'desc')), (snap) => {
      const b: any[] = [];
      snap.forEach(doc => b.push({ id: doc.id, ...doc.data() }));
      setBookings(b);
    }, (error) => {
      console.error("Admin bookings error:", error);
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });

    // Notices
    const unsubNotices = onSnapshot(query(collection(db, 'notices'), orderBy('date', 'desc')), (snap) => {
      const n: any[] = [];
      snap.forEach(doc => n.push({ id: doc.id, ...doc.data() }));
      setNotices(n);
    }, (error) => {
      console.error("Admin notices error:", error);
      handleFirestoreError(error, OperationType.LIST, 'notices');
    });

    // Settings
    const unsubSettings = onSnapshot(doc(db, 'settings', 'general'), (docSnap) => {
      if (docSnap.exists()) {
        const d = docSnap.data();
        setLogoUrl(d.logoUrl || '');
        setYtLink(d.youtubeLink || '');
        setQrUrl(d.donationQrUrl || '');
      }
    }, (error) => {
      console.error("Admin settings error:", error);
      handleFirestoreError(error, OperationType.GET, 'settings/general');
    });

    return () => {
      unsubUsers(); unsubBookings(); unsubNotices(); unsubSettings();
    };
  }, [isAdminUnlocked, user]);

  if (!isAdminUnlocked || user?.role !== 'admin') {
    return <Navigate to="/profile" replace />;
  }

  const handleUpdateBooking = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status });
      toast.success(`Booking ${status}`);
    } catch (err) {
      toast.error('Gave error up');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'general'), {
        logoUrl,
        youtubeLink: ytLink,
        donationQrUrl: qrUrl
      }, { merge: true });
      toast.success('Settings updated');
    } catch {
      toast.error('Failed to update settings');
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeTitle) return;
    try {
      await addDoc(collection(db, 'notices'), {
        title: newNoticeTitle,
        content: newNoticeContent,
        date: new Date().toISOString(),
        isActive: true
      });
      setNewNoticeTitle(''); setNewNoticeContent('');
      toast.success('Notice Added');
    } catch {
      toast.error('Failed');
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (confirm("Delete this notice?")) {
      await deleteDoc(doc(db, 'notices', id));
      toast.success('Deleted');
    }
  };

  return (
    <div className="pb-8">
      <div className="bg-slate-900 text-white p-6 rounded-b-[2.5rem] shadow-lg mb-6">
        <h2 className="text-2xl font-bold mb-1">Admin Dashboard</h2>
        <p className="text-slate-400 text-sm">Manage system resources & queries.</p>
        
        <div className="flex gap-2 overflow-x-auto mt-6 pb-2 no-scrollbar">
          {['overview', 'bookings', 'notices', 'settings'].map((t) => (
            <button 
              key={t}
              onClick={() => setTab(t as any)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                tab === t ? 'bg-saffron-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4">
        {tab === 'overview' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
              <Users className="w-8 h-8 text-blue-500 mb-2" />
              <p className="text-xs text-slate-400 uppercase font-semibold">Total Users</p>
              <p className="text-2xl font-bold text-slate-800">{totalUsers}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-saffron-100 text-saffron-600 flex items-center justify-center font-serif text-lg mb-2">ॐ</div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Total Jaap</p>
              <p className="text-2xl font-bold text-saffron-600">{totalJaapAll}</p>
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No bookings found.</p>
            ) : (
              bookings.map((bk) => (
                <div key={bk.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 relative">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-slate-800">{bk.name}</h4>
                      <p className="text-xs text-slate-500">{bk.phone} • {bk.people} Persons</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      bk.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      bk.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {bk.status}
                    </span>
                  </div>
                  <div className="text-sm mb-3">
                    <p><span className="text-slate-400">Date:</span> {new Date(bk.date).toLocaleDateString()}</p>
                    <p><span className="text-slate-400">Room:</span> {bk.roomType}</p>
                  </div>
                  
                  {bk.status === 'Pending' && (
                    <div className="flex gap-2 border-t border-slate-50 pt-3">
                      <button 
                        onClick={() => handleUpdateBooking(bk.id, 'Approved')}
                        className="flex-1 bg-green-50 text-green-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 hover:bg-green-100"
                      >
                        <CheckCircle className="w-4 h-4"/> Approve
                      </button>
                      <button 
                        onClick={() => handleUpdateBooking(bk.id, 'Rejected')}
                        className="flex-1 bg-red-50 text-red-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 hover:bg-red-100"
                      >
                        <XCircle className="w-4 h-4"/> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'notices' && (
          <div className="space-y-6">
            <form onSubmit={handleAddNotice} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-bold text-slate-800 mb-2">Publish Notice</h3>
              <input 
                type="text" value={newNoticeTitle} onChange={e => setNewNoticeTitle(e.target.value)} required
                placeholder="Notice Title" className="w-full px-3 py-2 bg-slate-50 rounded-lg text-sm border outline-none"
              />
              <textarea 
                value={newNoticeContent} onChange={e => setNewNoticeContent(e.target.value)} required
                placeholder="Content Details" rows={3} className="w-full px-3 py-2 bg-slate-50 rounded-lg text-sm border outline-none"
              />
              <button className="w-full bg-slate-800 text-white rounded-lg py-2 mt-2 font-medium text-sm">Post Notice</button>
            </form>

            <div className="space-y-3">
              {notices.map(n => (
                <div key={n.id} className="bg-white p-4 rounded-xl border border-slate-100 flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{n.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{n.content}</p>
                  </div>
                  <button onClick={() => handleDeleteNotice(n.id)} className="text-red-400 hover:text-red-600 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Live Aarti YouTube Embedded URL</label>
              <input 
                type="url" value={ytLink} onChange={e => setYtLink(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-lg text-sm border outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">App Logo URL (Header)</label>
              <input 
                type="url" value={logoUrl} onChange={e => setLogoUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-lg text-sm border outline-none"
                placeholder="Leave blank for generic symbol"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Donation QR Code Image URL</label>
              <input 
                type="url" value={qrUrl} onChange={e => setQrUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-lg text-sm border outline-none"
              />
            </div>
            
            <button type="submit" className="w-full bg-saffron-600 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 mt-2">
              <Settings className="w-4 h-4" /> Save Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

