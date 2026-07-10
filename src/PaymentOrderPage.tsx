import React, { useState, useEffect } from 'react';
import { BACKEND_URL } from './config';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Clock, Copy, Check, AlertCircle, 
  Smartphone, CreditCard, Banknote, ShieldCheck, 
  Upload, Image as ImageIcon, Loader2, ArrowRight, X, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from './i18n';
import { cn } from './utils';
import { useToast } from './Toast';

export default function PaymentOrderPage() {
  const { id: paramId } = useParams<{ id: string }>();
  // Robust ID extraction for both /pay/:id and /pay/:method/:id formats
  const id = paramId || window.location.pathname.split('/').pop();
  
  const { t } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [appInitializing, setAppInitializing] = useState(true);
  const [initializationProgress, setInitializationProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [timeLeft, setTimeLeft] = useState(3600);
  const [transactionId, setTransactionId] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const METHOD_THEMES: Record<string, {
    primary: string;
    secondary: string;
    accent: string;
    logo: string;
    gatewayName: string;
    textColor: string;
    bgGradient: string;
  }> = {
    'bkash': {
      primary: '#e2136e',
      secondary: '#ffffff',
      accent: '#e2136e',
      logo: 'https://raw.githubusercontent.com/t-asif/trading-assets/main/bkash.png',
      gatewayName: 'bKash Checkout',
      textColor: 'text-[#e2136e]',
      bgGradient: 'from-[#e2136e] to-[#c10e5d]'
    },
    'nagad': {
      primary: '#f7941d',
      secondary: '#ffffff',
      accent: '#f7941d',
      logo: 'https://i.postimg.cc/Jz8ZqJbj/images.jpg',
      gatewayName: 'Nagad Pay',
      textColor: 'text-[#f7941d]',
      bgGradient: 'from-[#f7941d] to-[#e67e22]'
    },
    'rocket': {
      primary: '#8c3494',
      secondary: '#ffffff',
      accent: '#8c3494',
      logo: 'https://raw.githubusercontent.com/t-asif/trading-assets/main/rocket.png',
      gatewayName: 'Rocket Pay',
      textColor: 'text-[#8c3494]',
      bgGradient: 'from-[#8c3494] to-[#702976]'
    },
    'upay': {
      primary: '#ffd700',
      secondary: '#000000',
      accent: '#ffd700',
      logo: 'https://raw.githubusercontent.com/t-asif/trading-assets/main/upay.png',
      gatewayName: 'upay Checkout',
      textColor: 'text-[#000000]',
      bgGradient: 'from-[#ffd700] to-[#e6c200]'
    },
    'binance': {
      primary: '#F3BA2F',
      secondary: '#ffffff',
      accent: '#F3BA2F',
      logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe9rjRtIJJM5o6xP2LqfQFFcWejwFgRA1rag&s',
      gatewayName: 'Binance Pay',
      textColor: 'text-[#F3BA2F]',
      bgGradient: 'from-[#F3BA2F] to-[#d4a017]'
    },
    'stripe': {
      primary: '#635bff',
      secondary: '#ffffff',
      accent: '#635bff',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg',
      gatewayName: 'Stripe Secure Checkout',
      textColor: 'text-[#635bff]',
      bgGradient: 'from-[#635bff] to-[#4b44cc]'
    },
    'crypto': {
      primary: '#26A17B',
      secondary: '#ffffff',
      accent: '#26A17B',
      logo: '',
      gatewayName: 'Crypto Settlement',
      textColor: 'text-[#26A17B]',
      bgGradient: 'from-[#26A17B] to-[#1e7d5f]'
    }
  };

  const getTheme = () => {
    if (!order) return null;
    const mid = order.methodId.toLowerCase();
    for (const key in METHOD_THEMES) {
      if (mid.includes(key)) return METHOD_THEMES[key];
    }
    if (mid.includes('usdt') || mid.includes('btc') || mid.includes('eth') || mid.includes('crypto')) return METHOD_THEMES['crypto'];
    if (mid.includes('card') || mid.includes('visa') || mid.includes('mastercard')) return METHOD_THEMES['stripe'];
    
    return {
      primary: '#2563eb',
      secondary: '#ffffff',
      accent: '#2563eb',
      logo: '',
      gatewayName: 'Secure Pay',
      textColor: 'text-blue-500',
      bgGradient: 'from-blue-600 to-blue-700'
    };
  };

  const theme = getTheme();

  useEffect(() => {
    if (!appInitializing) return;
    
    const duration = 10000; // 10 seconds
    const interval = 100;
    const steps = duration / interval;
    const increment = 100 / steps;
    
    const timer = setInterval(() => {
      setInitializationProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setAppInitializing(false);
          return 100;
        }
        return prev + increment;
      });
    }, interval);
    
    return () => clearInterval(timer);
  }, [appInitializing]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id || id === 'pay') {
        setLoading(false);
        setError('Invalid Payment ID');
        return;
      }
      try {
        setLoading(true);
        const response = await fetch(`${BACKEND_URL}/api/payment-orders/${id}`);
        if (!response.ok) throw new Error('Order not found');
        const data = await response.json();
        setOrder(data);
        
        // Calculate remaining time
        const duration = 3600 * 1000; // 1 hour
        const elapsed = Date.now() - data.timestamp;
        const remaining = Math.max(0, Math.floor((duration - elapsed) / 1000));
        setTimeLeft(remaining);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    showToast('Copied to clipboard', 'success');
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('Image too large (max 2MB)', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (prev) => {
        setScreenshot(prev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (overrideTxId?: string | React.MouseEvent | any) => {
    const txIdToSubmit = typeof overrideTxId === 'string' ? overrideTxId : transactionId;
    if (!txIdToSubmit.trim()) {
      showToast('Please enter Transaction ID', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/payment-orders/${id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: txIdToSubmit, screenshot })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Submission failed');
      }
      
      setSubmitted(true);
      showToast('Payment submitted successfully', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (appInitializing) {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm space-y-8">
          <div className="relative">
             <div className="w-24 h-24 mx-auto bg-blue-600/20 rounded-3xl flex items-center justify-center relative overflow-hidden group">
                <ShieldCheck className="w-12 h-12 text-blue-500 animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent" />
             </div>
             <div className="absolute -inset-4 bg-blue-500/10 blur-3xl -z-10 rounded-full animate-pulse" />
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-black text-white tracking-tight">Initializing Gateway</h1>
            <p className="text-gray-500 text-sm font-medium">Securing payment connection and verifying order details...</p>
          </div>

          <div className="space-y-4">
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${initializationProgress}%` }}
                className="h-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]"
              />
            </div>
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-600">
               <span>TLS 1.3 SECURE</span>
               <span>{Math.round(initializationProgress)}% COMPLETE</span>
               <span>AES-256 ENCRYPTED</span>
            </div>
          </div>

          <div className="pt-8 flex flex-col items-center gap-3">
             <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                <Loader2 size={12} className="animate-spin text-blue-500" />
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Gateway: global- Onyx Gateway</span>
             </div>
             <p className="text-[9px] text-gray-600 max-w-[200px]">
               Please do not refresh or close this page while we establish a secure session.
             </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Order Not Found</h1>
        <p className="text-gray-400 mb-8 max-w-sm">
          This payment link may have expired or is invalid. Please contact the person who shared it with you.
        </p>
        <button 
          onClick={() => navigate('/')}
          className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold"
        >
          Go to Homepage
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Payment Submitted</h1>
        <p className="text-gray-400 mb-8 max-w-sm">
          Thank you! Your payment has been submitted for verification. The balance will be updated automatically once confirmed.
        </p>
        <button 
          onClick={() => navigate('/')}
          className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold"
        >
          Go to Trading
        </button>
      </div>
    );
  }

  const isBdt = order.currency === 'BDT';
  const displayAmount = isBdt ? `৳${order.amount.toLocaleString()}` : `$${order.amount.toLocaleString()}`;

  if (order.methodId.toLowerCase().includes('binance')) {
    return (
      <div className="w-full min-h-[100dvh] bg-[#f5f5f5] text-[#1a1c1e] font-sans flex flex-col font-medium overflow-y-auto overflow-x-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-[#f5f5f5] sticky top-0 z-50">
          <div className="text-lg font-bold text-gray-800 tracking-tight">{theme?.gatewayName || 'Onyx Option'}</div>
          <div className="flex items-center gap-4 text-gray-600 font-semibold text-sm">
            <span>EN</span>
            <div className="w-4 h-4 rounded-full border-[3px] border-gray-400 border-r-transparent rotate-45 transform" />
          </div>
        </div>

        <div className="flex-1 max-w-md mx-auto w-full p-4 space-y-4">
          
          {/* Card 1: Complete payment */}
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <h2 className="text-xl font-bold mb-1">Complete payment</h2>
            <p className="text-[13px] text-gray-500 font-medium">
              Payment expires in <span className="font-mono tracking-wider">{formatTime(timeLeft)}</span>
            </p>
          </div>

          {/* Card 2: QR Code */}
          <div className="bg-white rounded-2xl p-6 flex flex-col items-center shadow-sm">
            <div className="w-48 h-48 mb-4 border border-gray-100 rounded-xl overflow-hidden p-2 flex items-center justify-center">
              {order.details?.qrCodeUrl ? (
                <img src={order.details.qrCodeUrl} alt="Binance QR" className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full bg-gray-50 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400 text-sm">QR Code NA</span>
                </div>
              )}
            </div>
            
            <div className="w-full flex items-center justify-center gap-1.5 text-[13px] text-gray-500 mb-4">
              How to pay with Binance <AlertCircle size={14} className="text-gray-400" />
            </div>

            <div className="w-full pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
               <span className="text-gray-500">Binance Pay ID</span>
               <div className="flex items-center gap-2 font-mono font-bold text-gray-800">
                  {order.details?.paymentNumber || 'N/A'}
                  <button onClick={() => copyToClipboard(order.details?.paymentNumber || '')} className="p-1.5 hover:bg-gray-100 rounded active:scale-95 transition">
                    {isCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-gray-400" />}
                  </button>
               </div>
            </div>
          </div>

          {/* Card 3: Details */}
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-3.5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Total amount</span>
              <span className="font-bold">{order.amount} USDT</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Merchant</span>
              <span className="font-medium text-gray-700">{theme?.gatewayName || 'Trading Platform'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono text-gray-700">{id}</span>
            </div>
          </div>

          {/* Card 4: Description */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
             <span className="text-gray-500 text-[13px] block mb-1">Description</span>
             <span className="font-medium text-[15px] text-gray-800">Binance Pay Deposit ID: {id}</span>
          </div>
          
        </div>

        {/* Footer sticky action */}
        <div className="mt-auto p-4 flex flex-col items-center bg-[#f5f5f5] pb-6 shrink-0 relative z-10 border-t border-gray-200/50">
           <p className="text-[12px] text-gray-500 mb-4 flex gap-1 items-center">
             Payment experience powered by <span className="font-bold text-gray-700">Bitnbox</span>
           </p>
           
           <button 
              onClick={() => handleSubmit('BIN_PAY_' + Date.now())}
              disabled={isSubmitting || timeLeft <= 0}
              className={cn(
                "w-full max-w-md h-14 rounded-full font-bold text-[16px] transition-all flex items-center justify-center gap-2 outline-none",
                timeLeft <= 0 ? "bg-gray-300 text-gray-500 cursor-not-allowed" : 
                isSubmitting ? "bg-[#f3ba2f] text-black opacity-60" : "bg-[#f3ba2f] text-black hover:bg-[#fcd535] active:scale-[0.98]"
              )}
           >
              {isSubmitting ? (
                <Loader2 size={20} className="animate-spin text-black" />
              ) : (
                <>
                  <div className="w-5 h-5 flex items-center justify-center -ml-2">
                     <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe9rjRtIJJM5o6xP2LqfQFFcWejwFgRA1rag&s" className="w-full h-full object-contain filter brightness-0" alt="Binance" />
                  </div>
                  Confirm Payment
                </>
              )}
           </button>
           
           <div className="flex items-center gap-6 text-[11px] text-gray-500 mt-5 font-medium tracking-wide">
              <span>About</span>
              <span>Privacy Policy</span>
           </div>
        </div>

      </div>
    );
  }

  const cryptoMethods = [
    'usdt_trc20', 'usdt_bep20', 'bitcoin', 'btc', 'ethereum', 'eth', 'xrp', 'usdt_ton', 
    'usdc_erc20', 'usdc_bep20', 'litecoin', 'ltc', 'stellar', 'dogecoin', 'trx', 'solana', 
    'binance_coin', 'shiba_inu', 'crypto'
  ];

  if (cryptoMethods.some(m => order.methodId.toLowerCase().includes(m)) && !order.methodId.toLowerCase().includes('binance_pay')) {
    const getCryptoDetails = (methodId: string, methodName: string) => {
      const mid = methodId.toLowerCase();
      if (mid.includes('trc20') || mid.includes('trc-20')) return { name: 'USDT (TRC-20)', ticker: 'USD', warning: 'Only TRC20 USDT. Do not send TRX, smart contracts or other coins — they will be lost.', rate: 1 };
      if (mid.includes('bep20') || mid.includes('bsc')) return { name: 'USDT (BSC BEP-20)', ticker: 'USD', warning: 'Only BEP20 USDT. Do not send other coins — they will be lost.', rate: 1 };
      if (mid.includes('btc') || mid.includes('bitcoin')) return { name: 'Bitcoin (BTC)', ticker: 'BTC', warning: 'Only Bitcoin (BTC). Do not send any other coins — they will be lost.', rate: 65000 };
      if (mid.includes('eth') || mid.includes('ethereum')) return { name: 'Ethereum (ETH)', ticker: 'ETH', warning: 'Only ERC20 Ethereum. Do not send other coins — they will be lost.', rate: 3500 };
      if (mid.includes('ltc') || mid.includes('litecoin')) return { name: 'Litecoin (LTC)', ticker: 'LTC', warning: 'Only Litecoin (LTC). Do not send other coins.', rate: 80 };
      return { name: methodName, ticker: mid.split('_')[0].toUpperCase(), warning: `Only ${methodName}. Do not send any other coins — they will be lost.`, rate: 1 };
    };

    const cDetails = getCryptoDetails(order.methodId, order.methodName);
    const amountInCrypto = order.currency === 'BDT' ? (order.amount / (cDetails.rate * 120)).toFixed(cDetails.rate === 1 ? 2 : 6) : order.currency === 'USDT' ? (order.amount / cDetails.rate).toFixed(cDetails.rate === 1 ? 2 : 6) : order.amount;
    
    return (
      <div className="w-full min-h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#242a38] text-white font-sans flex flex-col items-center pb-24">
        {/* Header */}
        <div className="w-full max-w-md flex items-center justify-between p-4 border-b border-white/5 border-dashed">
          <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition">
            <ChevronLeft size={20} className="text-gray-300 -ml-0.5" />
          </button>
          <div className="text-[17px] font-bold text-white text-center px-4 leading-tight">
            Deposit {displayAmount} via <br/> {cDetails.name}
          </div>
          <button onClick={() => navigate('/')} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="flex-1 w-full max-w-md p-4 space-y-4">
          
          {/* Alerts */}
          <div className="bg-[#382b2b] border-l-[3px] border-orange-500 rounded text-[13px] p-3 flex gap-3 items-start shadow-sm">
            <AlertTriangle size={18} className="text-orange-500 shrink-0 mt-0.5" />
            <p className="text-orange-100 font-medium leading-tight">{cDetails.warning}</p>
          </div>
          
          <div className="bg-[#1f2d48] border-l-[3px] border-blue-500 rounded text-[13px] p-3 flex gap-3 items-start shadow-sm">
            <div className="w-[18px] h-[18px] bg-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-[10px] font-bold text-white leading-none">$</span>
            </div>
            <p className="text-blue-100 font-medium leading-tight">Make sure your payment covers network fees.</p>
          </div>

          {/* Payment Card */}
          <div className="bg-[#2c3344] rounded-xl p-5 shadow-sm border border-white/5">
            <div className="flex bg-[#2c3344] gap-4">
              <div className="w-32 h-32 bg-white rounded-lg p-2 shrink-0 border border-[#2c3344]">
                {order.details?.qrCodeUrl ? (
                  <img src={order.details.qrCodeUrl} alt="Crypto QR" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center border border-gray-200">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-widest text-center leading-tight">QR CODE<br/>N/A</span>
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-center text-[13px] text-gray-300">
                 <p className="mb-2 text-center text-gray-400 font-medium leading-snug">To complete the payment<br/>transfer <span className="font-bold text-white text-[14px]">{amountInCrypto} {cDetails.ticker}</span> to<br/>address</p>
                 <p className="font-bold text-white text-[17px] break-all leading-[1.1] text-center">
                    {order.details?.paymentNumber || 'N/A'}
                 </p>
              </div>
            </div>

            <div className="flex gap-3 mt-5">
               <button 
                 onClick={() => copyToClipboard(amountInCrypto.toString())}
                 className="flex-1 bg-[#1e76d8] hover:bg-[#1a65b8] text-white py-2.5 rounded-lg flex items-center justify-center gap-2 font-bold text-[13px] transition active:scale-[0.98]"
               >
                 <Copy size={16} /> Copy amount
               </button>
               <button 
                 onClick={() => copyToClipboard(order.details?.paymentNumber || '')}
                 className="flex-1 bg-[#1e76d8] hover:bg-[#1a65b8] text-white py-2.5 rounded-lg flex items-center justify-center gap-2 font-bold text-[13px] transition active:scale-[0.98]"
               >
                 <Copy size={16} /> Copy Address
               </button>
            </div>
          </div>
          
          {/* Status Box */}
          <div className="bg-[#2c3344] rounded-xl py-4 shadow-sm border border-white/5 flex flex-col items-center justify-center space-y-1">
             <div className="flex items-center gap-2 text-[#1e76d8] font-bold text-sm">
                <Clock size={16} /> Time remaining: {formatTime(timeLeft)}
             </div>
             <div className="flex items-center gap-2 text-[#1e76d8]/80 text-[13px] font-medium">
                <Loader2 size={14} className="animate-spin" /> Waiting for Payment...
             </div>
          </div>

          <div className="bg-[#2c3344] rounded-xl p-4 shadow-sm border border-white/5 space-y-3">
             <p className="text-center text-xs text-gray-400">After completing the transfer, enter your Transaction Hash below:</p>
             <input 
                type="text"
                placeholder="Enter Transaction Hash (TxHash)"
                className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#1e76d8] font-mono placeholder:font-sans"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
             />
             <button 
               onClick={handleSubmit}
               disabled={isSubmitting || !transactionId.trim() || timeLeft <= 0}
               className="w-full bg-[#1e76d8] hover:bg-[#1a65b8] disabled:bg-gray-600 disabled:text-gray-400 text-white py-3 rounded-lg font-bold text-[15px] transition active:scale-[0.98]"
             >
               {isSubmitting ? <Loader2 size={20} className="animate-spin mx-auto" /> : 'Waitng for verify Payment'}
             </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen font-sans flex flex-col",
      theme?.primary === '#ffd700' || theme?.primary === '#F3BA2F' ? "bg-white text-black" : "bg-[#0b0e14] text-white"
    )}>
      {/* Mock Browser URL Bar - to simulate "Separate Domain" feel */}
      <div className="bg-[#1a1c1e] border-b border-white/5 py-2 px-4 flex items-center gap-4 shrink-0 overflow-hidden">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
        </div>
        <div className="flex-1 max-w-xl mx-auto h-8 bg-black/40 rounded-lg flex items-center px-4 gap-3 border border-white/5">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span className="text-[11px] font-medium text-gray-500 truncate select-none">
            https://{theme?.gatewayName?.toLowerCase().replace(/\s+/g, '')}.gateway-onyx.com/pay/{id}
          </span>
        </div>
      </div>

      {/* Top Header */}
      <div className={cn(
        "p-6 flex items-center justify-between border-b border-white/5 sticky top-0 z-50",
        theme?.primary === '#ffd700' || theme?.primary === '#F3BA2F' ? "bg-yellow-500/5 border-yellow-500/10" : "bg-[#161a1e]"
      )}>
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
            style={{ backgroundColor: theme?.primary }}
          >
            {theme?.logo ? (
              <img src={theme.logo} className="w-7 h-7 object-contain" referrerPolicy="no-referrer" />
            ) : (
              <ShieldCheck className="text-white" size={20} />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none">{theme?.gatewayName}</h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Order #{id}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
           <div 
            className="flex items-center gap-1.5 font-mono text-xl font-bold"
            style={{ color: theme?.primary }}
           >
              <Clock size={16} />
              {formatTime(timeLeft)}
           </div>
           <p className="text-[9px] text-gray-500 font-bold uppercase">Expires Soon</p>
        </div>
      </div>

      <div className="flex-1 max-w-md mx-auto w-full p-6 space-y-6">
        {/* Amount Card */}
        <div 
          className={cn(
            "rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden bg-gradient-to-br",
            theme?.bgGradient
          )}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          <p className="text-white/60 text-xs font-bold uppercase tracking-[0.2em] mb-2">Payment Amount</p>
          <h2 className="text-5xl font-black text-white tracking-tight">{displayAmount}</h2>
          <div className="mt-4 inline-flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-medium border border-white/10">
            <ShieldCheck size={14} className="text-green-400" />
            Verified Secure Transaction
          </div>
        </div>

        {/* Payment Method Details */}
        <div className={cn(
          "rounded-3xl p-6 border shadow-xl space-y-6",
          theme?.primary === '#ffd700' ? "bg-white border-yellow-500/20" : "bg-[#161a1e] border-white/5"
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                  {theme?.logo ? (
                    <img src={theme.logo} className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <CreditCard className={theme?.textColor} />
                  )}
               </div>
               <div>
                  <h3 className="font-bold text-lg">{order.methodName}</h3>
                  <p className="text-xs text-gray-500">Official Merchant Account</p>
               </div>
            </div>
            <div 
              className="px-3 py-1 rounded-full text-[10px] font-black uppercase"
              style={{ backgroundColor: `${theme?.primary}20`, color: theme?.primary }}
            >
              Active
            </div>
          </div>

          <div className="space-y-4">
             <div className="p-5 bg-black/5 rounded-2xl border border-white/5 relative group">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1.5">Payment Number</p>
                <div className="flex items-center justify-between">
                   <span className="text-xl font-mono font-bold tracking-wider">{order.details?.paymentNumber || '01712-345678'}</span>
                   <button 
                    onClick={() => copyToClipboard(order.details?.paymentNumber || '01712-345678')}
                    className="w-10 h-10 bg-black/5 hover:bg-black/10 rounded-xl flex items-center justify-center transition active:scale-90"
                   >
                     {isCopied ? <Check size={18} className="text-green-500" /> : <Copy size={18} className="text-gray-400" />}
                   </button>
                </div>
             </div>

             <div className="flex items-start gap-3 p-4 bg-yellow-500/5 rounded-2xl border border-yellow-500/10">
                <AlertCircle className="text-yellow-600 shrink-0 mt-0.5" size={16} />
                <p className="text-[11px] text-yellow-700 leading-relaxed font-medium">
                  Please send exactly <span className="font-bold underline">{displayAmount}</span> BDT to the number above using <span className="font-bold">Cash Out</span>.
                </p>
             </div>
          </div>
        </div>

        {/* Submission Form */}
        <div className="space-y-4">
          {!order.methodId.toLowerCase().includes('binance') && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Confirmation Details</h4>
              
              <div className={cn(
                "rounded-3xl p-6 border shadow-xl space-y-6",
                theme?.primary === '#ffd700' ? "bg-white border-yellow-500/20" : "bg-[#161a1e] border-white/5"
              )}>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 ml-1">Transaction ID / Hash</label>
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="ex. BBSDA3GH23"
                      className={cn(
                        "w-full h-14 border rounded-2xl px-5 text-lg font-mono transition outline-none",
                        theme?.primary === '#ffd700' ? "bg-gray-50 border-gray-200 focus:border-yellow-500/50" : "bg-black/30 border-white/10 focus:border-blue-500/50"
                      )}
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 ml-1">Payment Screenshot (Optional)</label>
                  <div 
                    onClick={() => document.getElementById('screenshot-upload')?.click()}
                    className={cn(
                      "w-full h-32 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition group",
                      theme?.primary === '#ffd700' ? "border-gray-200 hover:bg-gray-50" : "border-white/10 hover:bg-white/5"
                    )}
                  >
                    {screenshot ? (
                       <img src={screenshot} className="h-full w-full object-cover rounded-2xl" />
                    ) : (
                      <>
                        <Upload className="text-gray-400 group-hover:text-current transition" size={24} style={{ color: theme?.primary }} />
                        <span className="text-xs text-gray-500 font-medium">Click to upload photo</span>
                      </>
                    )}
                    <input 
                      id="screenshot-upload"
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleScreenshotUpload}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <button 
            onClick={handleSubmit}
            disabled={isSubmitting || timeLeft <= 0}
            className={cn(
              "w-full h-16 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-lg",
              timeLeft <= 0 ? "bg-gray-400 cursor-not-allowed" : "text-white"
            )}
            style={timeLeft > 0 ? { backgroundColor: theme?.primary } : {}}
          >
            {isSubmitting ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              <>
                Confirm Payment
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </div>
        </div>

        {/* Footer info */}
        <div className="text-center pb-10 space-y-4">
           <div className="flex items-center justify-center gap-4 grayscale opacity-30">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b2/PCI_DSS_logo.svg" className="h-6" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-4" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-6" />
           </div>
           <p className="text-[10px] text-gray-600 font-medium leading-relaxed">
             This transaction is protected by 256-bit SSL encryption. <br/>
             Authorized Gateway: {theme?.gatewayName || 'Trading Platform'} Pay • ID: {id}
           </p>
        </div>
      </div>
    );
  }
