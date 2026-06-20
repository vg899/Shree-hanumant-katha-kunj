import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Delete } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../store/useStore';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PinModal({ isOpen, onClose, onSuccess }: PinModalProps) {
  const [pin, setPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const { unlockAdmin } = useStore();

  useEffect(() => {
    if (lockedUntil) {
      const timer = setInterval(() => {
        if (Date.now() > lockedUntil) {
          setLockedUntil(null);
          setAttempts(0);
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockedUntil]);

  const handleInput = (digit: string) => {
    if (lockedUntil) {
      toast.error(`Locked. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)}s`);
      return;
    }
    
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);

      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const verifyPin = (currentPin: string) => {
    setTimeout(() => {
      if (currentPin === '9696') {
        setAttempts(0);
        setPin('');
        unlockAdmin(true);
        toast.success("Access Granted");
        onSuccess();
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        setPin('');
        
        if (newAttempts >= 3) {
          setLockedUntil(Date.now() + 30000);
          toast.error("Too many failed attempts. Locked for 30 seconds.");
        } else {
          toast.error(`Incorrect PIN. ${3 - newAttempts} attempts left.`);
        }
      }
    }, 200);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, y: '100%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '100%' }}
          className="bg-white w-full max-w-sm rounded-[2rem] p-6 shadow-2xl relative"
        >
          <button 
            onClick={() => { setPin(''); onClose(); }}
            className="absolute right-6 top-6 text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center mb-8 mt-2">
            <h3 className="text-xl font-bold text-slate-800">Enter Admin PIN</h3>
            <p className="text-sm text-slate-500 mt-1">
              {lockedUntil 
                ? `Wait ${Math.ceil((lockedUntil - Date.now()) / 1000)} seconds` 
                : "Enter your 4-digit security PIN"}
            </p>
          </div>

          <div className="flex justify-center gap-4 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full transition-all duration-300 ${
                  pin.length > i ? 'bg-saffron-600 scale-125' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleInput(num.toString())}
                className="h-16 rounded-2xl bg-slate-50 border border-slate-100 text-2xl font-semibold text-slate-700 active:bg-slate-200 active:scale-95 transition-all"
              >
                {num}
              </button>
            ))}
            <div></div>
            <button
              onClick={() => handleInput('0')}
              className="h-16 rounded-2xl bg-slate-50 border border-slate-100 text-2xl font-semibold text-slate-700 active:bg-slate-200 active:scale-95 transition-all"
            >
              0
            </button>
            <button
              onClick={handleBackspace}
              className="h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 active:bg-slate-200 active:scale-95 transition-all"
            >
              <Delete className="w-6 h-6" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
