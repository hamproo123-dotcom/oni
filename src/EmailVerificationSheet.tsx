import React, { useState, useEffect, useRef } from 'react';
import { Mail, ChevronLeft, CheckCircle2, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';
import { auth } from './firebase';
import { sendEmailVerification, reload } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

interface EmailVerificationSheetProps {
  email: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EmailVerificationSheet({ email, isOpen, onClose, onSuccess }: EmailVerificationSheetProps) {
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (auth.currentUser?.emailVerified) {
      setIsVerified(true);
    }
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleResend = async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    if (auth.currentUser.emailVerified) {
      setIsVerified(true);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await fetch('/api/send-verification-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      setTimer(60);
    } catch (err: any) {
      console.error('Error sending verification email:', err);
      setError('Could not send email. Please wait a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    const fullCode = code.join('');
    if (!auth.currentUser || fullCode.length !== 6) return;
    setChecking(true);
    setError('');
    try {
      const res = await fetch('/api/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: fullCode })
      });
      const data = await res.json();
      
      if (data.success) {
        await reload(auth.currentUser);
        setIsVerified(true);
        onSuccess();
      } else {
        setError(data.error || 'Invalid or expired code.');
      }
    } catch (err: any) {
      setError('Connection issue. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const pastedCode = value.replace(/\D/g, '').slice(0, 6);
      const newCode = [...code];
      for (let i = 0; i < pastedCode.length; i++) {
        if (i < 6) newCode[i] = pastedCode[i];
      }
      setCode(newCode);
      if (pastedCode.length > 0) {
        const nextIndex = Math.min(pastedCode.length, 5);
        inputRefs.current[nextIndex]?.focus();
      }
      return;
    }

    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && code[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.95 }}
            className="w-full max-w-[400px] bg-[#151515] border border-border-color rounded-3xl p-8 shadow-2xl"
          >
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-[#22c55e]/10 rounded-full flex items-center justify-center mb-2">
                <Mail className="text-[#22c55e]" size={40} />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">Verify Your Email</h2>
                <p className="text-sm text-text-secondary/50 leading-relaxed max-w-[280px] mx-auto">
                  We've sent a 6-digit verification code to <span className="text-white font-medium">{email}</span>. Please enter the code below to continue.
                </p>
              </div>

              <div className="w-full space-y-6">
                <div className="flex justify-center gap-2">
                  {code.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={el => { inputRefs.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={e => handleCodeChange(idx, e.target.value)}
                      onKeyDown={e => handleKeyDown(idx, e)}
                      className="w-12 h-14 bg-bg-primary border border-border-color rounded-xl text-center text-xl font-bold text-text-primary outline-none focus:border-blue-500 transition focus:scale-105"
                    />
                  ))}
                </div>

                <button 
                  onClick={handleVerifyCode}
                  disabled={checking || isVerified || code.join('').length !== 6}
                  className="w-full bg-white text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-50"
                >
                  {checking ? (
                    <RefreshCw className="animate-spin" size={20} />
                  ) : isVerified ? (
                    <CheckCircle2 className="text-green-600" size={20} />
                  ) : (
                    'Verify Email'
                  )}
                </button>
                <div className="flex flex-col items-center gap-4">
                  <button 
                    onClick={handleResend}
                    disabled={timer > 0 || loading || isVerified}
                    className="text-sm text-text-secondary/40 hover:text-white transition disabled:opacity-50 font-medium"
                  >
                    {isVerified ? 'Email already verified' : (timer > 0 ? `Resend code in 00:${timer.toString().padStart(2, '0')}` : 'Resend verification code')}
                  </button>
                  
                  <button 
                    onClick={onClose}
                    className="text-xs text-text-secondary/20 hover:text-text-secondary/40 transition"
                  >
                    Use another email
                  </button>
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs py-3 px-4 rounded-xl flex items-center gap-2 w-full"
                >
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

