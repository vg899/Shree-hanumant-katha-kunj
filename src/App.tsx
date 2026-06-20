import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect } from 'react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Layout } from './components/layout/Layout';
import { GuestLogin } from './pages/GuestLogin';
import { Home } from './pages/Home';
import { Jaap } from './pages/Jaap';
import { Donate } from './pages/Donate';
import { Booking } from './pages/Booking';
import { Profile } from './pages/Profile';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { useStore } from './store/useStore';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const user = useStore((state) => state.user);

  useEffect(() => {
    if (user && user.role === 'guest') {
      const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
          try {
            await signInAnonymously(auth);
            console.log("Re-authenticated guest user anonymously");
          } catch (err) {
            console.warn("Failed to re-authenticate guest user anonymously:", err);
          }
        }
      });
      return () => unsub();
    }
  }, [user]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<GuestLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        
        <Route element={<RequireAuth><Layout /></RequireAuth>}>
          <Route path="/" element={<Home />} />
          <Route path="/jaap" element={<Jaap />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

