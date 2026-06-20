import { NavLink } from 'react-router-dom';
import { Home, CircleDashed, HeartHandshake, Tent, User, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';
import { translations } from '../../lib/translations';

export function BottomNav() {
  const { user, language } = useStore();
  const t = translations[language].common;

  const links = [
    { to: '/', icon: Home, label: t.home },
    { to: '/jaap', icon: CircleDashed, label: t.jaap },
    { to: '/donate', icon: HeartHandshake, label: t.donate },
    { to: '/booking', icon: Tent, label: t.booking },
    { to: '/profile', icon: User, label: t.profile }
  ];

  if (!user || user.role !== 'guest' && user.role !== 'admin') return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto bg-white border-t border-saffron-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] rounded-t-2xl pb-safe">
        <nav className="flex items-center justify-around p-2">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "relative flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300",
                    isActive ? "text-saffron-600" : "text-slate-400 hover:text-saffron-500"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-saffron-50 rounded-xl"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <Icon className="w-6 h-6 relative z-10" strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] sm:text-xs mt-1 font-medium relative z-10">{link.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
