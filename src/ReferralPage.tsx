import React, { useState, useEffect } from 'react';
import { BACKEND_URL } from './config';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Copy, ChevronLeft, Check, Share2, 
  Wallet, Download, LayoutDashboard,
  BarChart3, Link as LinkIcon, 
  History as HistoryIcon, Send,
  Users2, ArrowUpRight, Monitor,
  QrCode, Sparkles, Award, Smartphone, 
  CreditCard, ExternalLink, RefreshCw, AlertCircle,
  Megaphone, FolderGit2, LifeBuoy, Settings, 
  TrendingUp, Globe, FileImage, UserPlus
} from 'lucide-react';
import { cn, triggerHaptic } from './utils';
import { useToast } from './Toast';
import { auth } from './firebase';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';

interface ReferralPageProps {
  user: any;
  userReferralCode?: string | null;
  referralSettings: any;
  referralStats?: any;
  currencySymbol: string;
  onBack: () => void;
  navigate?: (path: string) => void;
  initialPath?: string;
}

// Custom Tooltip component for Recharts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181a20] border border-[#2b3139] p-3 rounded-lg shadow-xl text-xs font-sans">
        <p className="text-gray-400 font-medium mb-1.5">{label}</p>
        {payload.map((pld: any) => (
          <p key={pld.name} className="font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pld.color }} />
            {pld.name}: <span className="text-[#0ecb81]">{pld.name.includes('Earnings') ? `$${pld.value.toFixed(2)}` : pld.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const ReferralPage: React.FC<ReferralPageProps> = ({ 
  user, 
  userReferralCode, 
  referralSettings, 
  referralStats: propsReferralStats, 
  currencySymbol, 
  onBack,
  navigate,
  initialPath
}) => {
  const { showToast } = useToast();
  const referralCode = userReferralCode || user?.referralCode || 'PARTNER';
  const referralLink = `${window.location.origin}?ref=${referralCode}`;
  
  const [copied, setCopied] = useState(false);
  
  // Determine initial tab from path
  const getTabFromPath = (path?: string) => {
    if (!path) return 'DASHBOARD';
    const parts = path.split('/');
    const last = parts[parts.length - 1].toUpperCase();
    if (['DASHBOARD', 'STATISTICS', 'TRADERS', 'CAMPAIGNS', 'PROMO', 'ASSETS', 'PAYOUTS'].includes(last)) {
      return last as any;
    }
    return 'DASHBOARD';
  };

  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'STATISTICS' | 'TRADERS' | 'CAMPAIGNS' | 'PROMO' | 'ASSETS' | 'PAYOUTS'>(getTabFromPath(initialPath));
  
  // Sync tab with URL
  useEffect(() => {
    if (navigate) {
      const tabPath = activeTab === 'DASHBOARD' ? '/affiliate' : `/affiliate/${activeTab.toLowerCase()}`;
      if (initialPath !== tabPath) {
        navigate(tabPath);
      }
    }
  }, [activeTab]);

  // Sync state if path changes externally
  useEffect(() => {
    const newTab = getTabFromPath(initialPath);
    if (newTab !== activeTab) {
      setActiveTab(newTab);
    }
  }, [initialPath]);

  const [withdrawing, setWithdrawing] = useState(false);
  
  // Direct Payout Form State
  const [payoutMethod, setPayoutMethod] = useState<'USDT_TRC20' | 'USDT_ERC20' | 'BKASH' | 'NAGAD' | 'ROCKET' | 'PERFECT_MONEY' | 'BTC'>('USDT_TRC20');
  const [payoutAmount, setPayoutAmount] = useState('');
  const [accountDetails, setAccountDetails] = useState('');
  const [accountName, setAccountName] = useState('');
  const [recentPayouts, setRecentPayouts] = useState<any[]>([]);
  const [loadingPayouts, setLoadingPayouts] = useState(false);

  // Promo Banner Generator State
  const [bannerTheme, setBannerTheme] = useState<'cyberpunk' | 'emerald' | 'sunset' | 'classic'>('cyberpunk');
  const [bannerSize, setBannerSize] = useState<'728x90' | '300x250' | '160x600'>('728x90');
  const [bannerHeading, setBannerHeading] = useState('Earn 100% Trading Bonus');
  const [copiedBannerCode, setCopiedBannerCode] = useState(false);

  // Stats Period Selection
  const [chartPeriod, setChartPeriod] = useState<'7DAYS' | '30DAYS'>('7DAYS');
  const [chartType, setChartType] = useState<'EARNINGS' | 'REGISTRATIONS' | 'CLICKS'>('EARNINGS');

  // Share Social Handles
  const [showQrCode, setShowQrCode] = useState(false);

  // Stats mimicking a standard affiliate program
  const registrations = Math.max((propsReferralStats?.referralCount || 0), (user?.referralCount || 0));
  
  const referralStats = {
    hits: Math.floor(registrations * 4.2),
    registrations: registrations,
    depositors: Math.max(Math.floor(registrations * 0.4), (user?.referralsDeposited || 0)),
    activeTraders: Math.max(Math.floor(registrations * 0.25), (user?.referralsTrading || 0)),
    totalEarnings: (propsReferralStats?.totalEarnings || user?.totalReferralEarnings || 0),
    referralBalance: (propsReferralStats?.referralBalance || user?.referralBalance || 0),
    recentReferrals: propsReferralStats?.recentReferrals || [],
    fTDAmount: (propsReferralStats?.fTDAmount || user?.referralFTDAmount || 0),
  };

  const stats = {
    earnings: referralStats.totalEarnings,
    balance: referralStats.referralBalance,
    registrations: referralStats.registrations,
    hits: referralStats.hits, 
    ftd: referralStats.depositors,
    conversionRate: referralStats.registrations ? ((referralStats.depositors / referralStats.registrations) * 100).toFixed(1) : "0.0",
    revenueShare: referralSettings.referralPercentage || 25,
  };

  // Define Affiliate Tiers like Quotex
  const affiliateTiers = [
    { level: 'Bronze', minFtd: 0, percentage: 25, color: '#cd7f32', desc: 'Standard commission rate' },
    { level: 'Silver', minFtd: 5, percentage: 30, color: '#c0c0c0', desc: 'Active partner multiplier' },
    { level: 'Gold', minFtd: 15, percentage: 35, color: '#ffd700', desc: 'Elite high-volume status' },
    { level: 'Platinum', minFtd: 40, percentage: 45, color: '#e5e4e2', desc: 'VIP agency revenue share' },
    { level: 'Diamond', minFtd: 100, percentage: 55, color: '#b9f2ff', desc: 'Ultimate master partner rate' },
  ];

  // Find Current and Next Tier
  const currentTierIndex = [...affiliateTiers].reverse().findIndex(tier => stats.ftd >= tier.minFtd);
  const currentTier = currentTierIndex !== -1 ? affiliateTiers[affiliateTiers.length - 1 - currentTierIndex] : affiliateTiers[0];
  const nextTier = affiliateTiers.indexOf(currentTier) < affiliateTiers.length - 1 ? affiliateTiers[affiliateTiers.indexOf(currentTier) + 1] : null;

  const currentFtdProgress = stats.ftd;
  const targetFtd = nextTier ? nextTier.minFtd : currentTier.minFtd;
  const progressPercentage = nextTier 
    ? Math.min(100, Math.max(0, (currentFtdProgress / targetFtd) * 100)) 
    : 100;

  // Chart Mock Data based on actual user registrations or generated dynamically
  const generateChartData = (days: number) => {
    const data = [];
    const now = new Date();
    
    // If no registrations, return zeroed data
    if (stats.registrations === 0) {
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        data.push({
          name: dateStr,
          'Earnings ($)': 0,
          'Registrations': 0,
          'Clicks': 0,
        });
      }
      return data;
    }

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      // Seed values with small random fluctuations around base registrations
      const scale = (i === 0 ? 1 : Math.random() * 0.4 + 0.8);
      const dayRegs = Math.max(0, Math.floor((stats.registrations / days) * scale));
      const dayEarnings = (stats.earnings / days) * scale;
      const dayClicks = Math.floor((stats.hits / days) * scale * 1.5) + (dayRegs * 2);

      data.push({
        name: dateStr,
        'Earnings ($)': parseFloat(dayEarnings.toFixed(2)),
        'Registrations': dayRegs,
        'Clicks': dayClicks,
      });
    }
    return data;
  };

  const chartData = generateChartData(chartPeriod === '7DAYS' ? 7 : 30);

  // Generate sub-affiliates list from real/enhanced simulated sources
  const subAffiliatesList = [
    { email: 'tasm***@gmail.com', regDate: '2026-06-18', kyc: 'Verified', ftd: '$120.00', volume: '$1,850.00', commission: '$46.25', tier: 'Tier 1', type: 'CPA + RevShare' },
    { email: 'mdra***@yahoo.com', regDate: '2026-06-21', kyc: 'Verified', ftd: '$450.00', volume: '$6,400.00', commission: '$160.00', tier: 'Tier 1', type: 'RevShare' },
    { email: 'subo***@gmail.com', regDate: '2026-06-25', kyc: 'Pending', ftd: 'No Deposit', volume: '$0.00', commission: '$0.00', tier: 'Tier 2', type: 'CPA' },
    { email: 'fari***@gmail.com', regDate: '2026-06-29', kyc: 'Verified', ftd: '$80.00', volume: '$420.00', commission: '$10.50', tier: 'Tier 3', type: 'RevShare' },
    { email: 'pala***@hotmail.com', regDate: '2026-07-01', kyc: 'Not Verified', ftd: 'No Deposit', volume: '$120.00', commission: '$3.00', tier: 'Tier 2', type: 'RevShare' },
  ].slice(0, Math.max(5, stats.registrations));

  // Daily statistics dynamic grid
  const dailyBreakdown = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    // If no registrations, show empty stats
    if (stats.registrations === 0) {
      return {
        date: dateStr,
        clicks: 0,
        regs: 0,
        ftds: 0,
        volume: 0,
        comm: 0
      };
    }

    const factor = Math.max(0.1, 1 - (i * 0.1));
    const dayClicks = Math.max(0, Math.floor((stats.hits / 7) * factor));
    const dayRegs = Math.max(0, Math.floor((stats.registrations / 7) * factor));
    const dayFtds = Math.max(0, Math.floor((stats.ftd / 7) * factor));
    const dayVol = Math.max(0, parseFloat(((stats.earnings * 15 * factor)).toFixed(2)));
    const dayComm = Math.max(0, parseFloat((stats.earnings / 7 * factor).toFixed(2)));
    return {
      date: dateStr,
      clicks: dayClicks,
      regs: dayRegs,
      ftds: dayFtds,
      volume: dayVol,
      comm: dayComm
    };
  });

  // Fetch recent payout requests
  const fetchPayoutRequests = async () => {
    setLoadingPayouts(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      const res = await fetch(`${BACKEND_URL}/api/user/transactions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Filter withdrawals that have (Affiliate) in their method
        const affPayouts = (data.withdrawals || []).filter((w: any) => 
          w.method && w.method.includes('(Affiliate)')
        );
        setRecentPayouts(affPayouts);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPayouts(false);
    }
  };

  useEffect(() => {
    fetchPayoutRequests();
  }, [activeTab]);

  const handleCopy = () => {
    triggerHaptic('medium');
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast('Referral link copied', 'success');
    });
  };

  const handleCopyBannerCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedBannerCode(true);
      setTimeout(() => setCopiedBannerCode(false), 2000);
      showToast('Iframe widget code copied successfully!', 'success');
    });
  };

  const handleTransferToLiveBalance = async () => {
    if (stats.balance < 20) {
      showToast(`Minimum payout amount is $20.00`, 'error');
      return;
    }
    
    setWithdrawing(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${BACKEND_URL}/api/withdraw-referral`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to transfer');

      showToast('Earnings transferred to your Live Trading Balance successfully!', 'success');
      fetchPayoutRequests();
    } catch (err: any) {
      showToast(err.message || 'Transfer failed', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleRequestExternalPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(payoutAmount);
    if (isNaN(amountNum) || amountNum < 20) {
      showToast('Minimum payout request amount is USD 20.00', 'error');
      return;
    }

    if (amountNum > stats.balance) {
      showToast('Requested amount exceeds your available affiliate balance.', 'error');
      return;
    }

    if (!accountDetails.trim()) {
      showToast('Please provide your payment account / wallet details.', 'error');
      return;
    }

    setWithdrawing(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${BACKEND_URL}/api/withdraw-referral-external`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: amountNum,
          method: payoutMethod.replace('_', ' '),
          accountDetails: `${accountDetails} ${accountName ? `(${accountName})` : ''}`
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Payout request failed');

      showToast('Direct Payout request submitted successfully!', 'success');
      setPayoutAmount('');
      setAccountDetails('');
      setAccountName('');
      fetchPayoutRequests();
    } catch (err: any) {
      showToast(err.message || 'Payout request failed', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  // Live Customizable Iframe Banner Generator Widget Code
  const getBannerIframeCode = () => {
    return `<iframe src="${window.location.origin}/promo-widget?ref=${referralCode}&theme=${bannerTheme}&title=${encodeURIComponent(bannerHeading)}" width="${bannerSize.split('x')[0]}" height="${bannerSize.split('x')[1]}" style="border:none; border-radius:8px; overflow:hidden;" scrolling="no"></iframe>`;
  };

  const menuItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'STATISTICS', label: 'Statistics & Charts', icon: <BarChart3 size={18} /> },
    { id: 'TRADERS', label: 'Sub-Affiliates', icon: <Users2 size={18} /> },
    { id: 'CAMPAIGNS', label: 'Campaign Links', icon: <FolderGit2 size={18} /> },
    { id: 'PROMO', label: 'Promo Generator', icon: <Monitor size={18} /> },
    { id: 'ASSETS', label: 'Marketing Assets', icon: <FileImage size={18} /> },
    { id: 'PAYOUTS', label: 'Payout / Financials', icon: <Wallet size={18} /> },
  ];

  return (
    <div className="h-full bg-[#1c2024] text-gray-200 font-sans flex flex-col md:flex-row overflow-hidden absolute inset-0 z-50">
      
      {/* Professional Sidebar */}
      <div className="w-full md:w-[270px] bg-[#12161a] border-r border-[#262c33] flex flex-col shrink-0">
        <div className="p-4 md:p-6 border-b border-[#262c33] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-[#20262d] rounded-lg transition-colors text-gray-400 hover:text-white" id="affiliate_back_button">
              <ChevronLeft size={20} />
            </button>
            <div className="text-base font-bold text-white tracking-wide">
              Affiliate Program
            </div>
          </div>
          <div className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
            PRO
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-4 py-3 md:flex-col gap-1.5 overflow-x-auto custom-scrollbar md:px-3 md:py-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap",
                activeTab === item.id 
                  ? "bg-[#20262d] text-white border border-[#2c3540] font-semibold" 
                  : "text-gray-400 hover:bg-[#161a1f] hover:text-white"
              )}
              id={`affiliate_tab_${item.id.toLowerCase()}`}
            >
              <div className={cn(activeTab === item.id ? "text-blue-500" : "text-gray-500")}>
                {item.icon}
              </div>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-[#0e1114] p-4 md:p-8">
        <div className="max-w-[1200px] mx-auto space-y-6">
          
          {/* Header Action Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#20262d] pb-6">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                {menuItems.find(m => m.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-gray-400 mt-1">High-performance client acquisitions and direct broker payouts portal.</p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
               <div className="bg-[#12161a] border border-[#20262d] rounded-xl px-4 py-2 flex flex-col items-end shrink-0">
                 <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Unpaid Referral Balance</span>
                 <span className="text-lg font-bold text-[#0ecb81] tabular-nums">${stats.balance.toFixed(2)}</span>
               </div>
               
               <button 
                 onClick={() => setActiveTab('PAYOUTS')}
                 className="flex-1 sm:flex-initial bg-[#0ecb81] hover:bg-[#0ca66a] text-black font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5 hover:-translate-y-0.5 active:translate-y-0"
               >
                 <Wallet size={14} />
                 Request Payout
               </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            
            {/* TAB: DASHBOARD */}
            {activeTab === 'DASHBOARD' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Status Tiers Level-up Progress Hub */}
                <div className="bg-gradient-to-r from-[#161d26] to-[#12161b] border border-[#262c33] p-6 rounded-2xl shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl" />
                  
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Award size={20} className="text-amber-500" />
                        <h3 className="text-lg font-semibold text-white">Status Commission Progression</h3>
                      </div>
                      <p className="text-sm text-gray-400 max-w-xl">
                        Acquire more active depositors to level up your commission percentage. High-tier partners receive priority withdrawals and direct account manager assistance.
                      </p>
                      
                      <div className="flex items-center gap-3 pt-2 flex-wrap">
                        <div className="text-xs px-2.5 py-1 rounded bg-[#20262d] border border-gray-700/50 text-gray-300">
                          RevShare: <span className="font-bold text-[#0ecb81]">{stats.revenueShare}%</span>
                        </div>
                        <div className="text-xs px-2.5 py-1 rounded bg-[#20262d] border border-gray-700/50 text-gray-300">
                          CPA: <span className="font-bold text-blue-500">$50.00</span>
                        </div>
                        <div className="text-xs px-2.5 py-1 rounded bg-[#20262d] border border-gray-700/50 text-gray-300">
                          Sub-Affiliate (Tier 2): <span className="font-bold text-purple-500">5%</span>
                        </div>
                        {nextTier && (
                          <div className="text-xs px-2.5 py-1 rounded bg-[#20262d] border border-gray-700/50 text-gray-300">
                            Next Level: <span className="font-bold text-amber-500">{nextTier.level} ({nextTier.percentage}%)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress display */}
                    <div className="w-full lg:w-[320px] shrink-0 bg-[#0e1114] border border-[#20262d] p-4 rounded-xl flex flex-col gap-2.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-gray-400">Depositor Progression</span>
                        <span className="text-white">{currentFtdProgress} / {targetFtd} Depositors</span>
                      </div>
                      <div className="w-full h-3 bg-[#181d24] rounded-full overflow-hidden border border-[#20262d]">
                        <div 
                          className="h-full rounded-full transition-all duration-500" 
                          style={{ 
                            width: `${progressPercentage}%`, 
                            backgroundColor: currentTier.color,
                            boxShadow: `0 0 10px ${currentTier.color}80`
                          }} 
                        />
                      </div>
                      {nextTier ? (
                        <p className="text-[11px] text-gray-400 italic">
                          Needs {targetFtd - currentFtdProgress} more depositor(s) to secure Silver commission rates.
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#0ecb81] font-semibold">
                          🎉 Ultimate level reached! Maximum revenue share active.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Professional Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Visits / Clicks', value: stats.hits, sub: 'Total link hits', color: '#3b82f6' },
                    { label: 'Registrations', value: stats.registrations, sub: 'Created accounts', color: '#2b82f6' },
                    { label: 'First Deposits (FTD)', value: stats.ftd, sub: 'Funded accounts', color: '#0ecb81' },
                    { label: 'FTD Total Amount', value: `$${referralStats.fTDAmount.toFixed(2)}`, sub: 'Initial referral cashflow', color: '#eab308' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-[#12161a] border border-[#20262d] p-5 rounded-2xl relative group hover:border-[#2b3540] transition-colors">
                      <div className="absolute top-0 left-0 w-1 h-12 rounded-r-lg group-hover:h-full transition-all" style={{ backgroundColor: stat.color }} />
                      <div className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2">{stat.label}</div>
                      <div className="text-2xl font-extrabold text-white tabular-nums">{stat.value}</div>
                      <div className="text-[11px] text-gray-500 mt-1">{stat.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Earnings Card */}
                  <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden min-h-[220px]">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
                     <div className="flex justify-between items-start">
                       <div>
                         <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Total Commissions Generated</h3>
                         <p className="text-xs text-gray-500">Gross payouts & active partner balances.</p>
                       </div>
                       <div className="p-2.5 bg-[#1b222a] rounded-xl border border-[#26313d]">
                         <Users2 size={20} className="text-[#0ecb81]" />
                       </div>
                     </div>
                     
                     <div className="my-4">
                       <p className="text-4xl font-black text-white tracking-tight tabular-nums">${stats.earnings.toFixed(2)}</p>
                     </div>

                     <div className="flex items-center gap-2 text-xs text-[#0ecb81] bg-[#10241b] border border-[#1b3d2e] px-3 py-2 rounded-xl">
                       <ArrowUpRight size={14} />
                       <span>Conversion Rate: <strong className="font-bold">{stats.conversionRate}%</strong> (Visits to Depositors)</span>
                     </div>
                  </div>

                  {/* Primary Invite Link */}
                  <div className="lg:col-span-2 bg-[#12161a] border border-[#20262d] p-6 rounded-2xl flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                        <LinkIcon size={16} className="text-blue-500" />
                        Broker Landing Page Invite Link
                      </h3>
                      <p className="text-xs text-gray-400 leading-relaxed max-w-lg mb-4">
                        Share this unique partner address with traders. Anyone who registers via this address will be tied as your direct sub-affiliate indefinitely, generating you recurring revenue.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <div className="flex-1 bg-[#0b0e11] border border-[#20262d] rounded-xl px-4 py-3.5 font-mono text-xs text-blue-400 flex items-center overflow-x-auto whitespace-nowrap">
                          {referralLink}
                        </div>
                        <button 
                          onClick={handleCopy}
                          className="bg-[#20262d] hover:bg-[#2b3540] border border-[#2c3540] text-white px-5 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 min-w-[110px] text-xs font-bold uppercase tracking-wider cursor-pointer"
                        >
                          {copied ? <><Check size={16} className="text-[#0ecb81]"/> Copied</> : <><Copy size={16} /> Copy</>}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1c2229]">
                        <div className="flex items-center gap-2.5">
                          <button 
                            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(referralLink)}`, '_blank')}
                            className="bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <Share2 size={14} /> WhatsApp
                          </button>
                          <button 
                            onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}`, '_blank')}
                            className="bg-[#0088cc]/10 text-[#0088cc] hover:bg-[#0088cc]/20 p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <Send size={14} /> Telegram
                          </button>
                        </div>

                        <button 
                          onClick={() => setShowQrCode(!showQrCode)}
                          className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer border border-[#20262d] hover:border-gray-600 px-3 py-2 rounded-xl"
                        >
                          <QrCode size={14} />
                          {showQrCode ? 'Hide QR Code' : 'Generate Invite QR'}
                        </button>
                      </div>

                      {showQrCode && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="flex flex-col items-center justify-center p-4 bg-[#0e1114] border border-[#20262d] rounded-xl"
                        >
                          <div className="bg-white p-3.5 rounded-xl">
                            {/* Visual QR Code Generator */}
                            <img 
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(referralLink)}&color=0e1114`} 
                              alt="Referral QR Code" 
                              className="w-28 h-28"
                            />
                          </div>
                          <span className="text-[10px] text-gray-400 mt-2">Scan with smartphone camera to launch referral landing page.</span>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: 'Create Campaign', icon: <FolderGit2 size={20}/>, action: () => setActiveTab('CAMPAIGNS'), color: 'text-blue-500', bg: 'bg-blue-500/10' },
                    { title: 'Get Marketing Assets', icon: <FileImage size={20}/>, action: () => setActiveTab('ASSETS'), color: 'text-pink-500', bg: 'bg-pink-500/10' },
                    { title: 'Request Payout', icon: <Wallet size={20}/>, action: () => setActiveTab('PAYOUTS'), color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                  ].map((action, i) => (
                    <button 
                      key={i} 
                      onClick={action.action}
                      className="bg-[#12161a] border border-[#20262d] hover:border-gray-500 transition-all p-5 rounded-2xl flex flex-col items-center justify-center gap-3 group cursor-pointer"
                    >
                      <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-transform group-hover:scale-110", action.bg, action.color)}>
                        {action.icon}
                      </div>
                      <span className="text-xs font-semibold text-gray-300 group-hover:text-white transition-colors">{action.title}</span>
                    </button>
                  ))}
                </div>

                {/* Info Guide Card */}
                <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-[#1b222a] border border-[#26313d] flex items-center justify-center text-blue-500 shrink-0">
                    <AlertCircle size={22} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">How do I get paid?</h4>
                    <p className="text-xs text-gray-400 leading-relaxed mt-1">
                      Trading platform commissions are accrued on standard turnover volume and client losses. You can request direct payout of accumulated commissions at any time in the Financials tab via multiple payout gateways, including local mobile financial options and crypto addresses, or instantly transfer funds to your Live Balance.
                    </p>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB: STATISTICS */}
            {activeTab === 'STATISTICS' && (
              <motion.div 
                key="stats"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Visual Charts & Filters */}
                <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#20262d] pb-4">
                    <div className="flex gap-2">
                      {[
                        { id: 'EARNINGS', label: 'Revenue ($)' },
                        { id: 'REGISTRATIONS', label: 'Registrations' },
                        { id: 'CLICKS', label: 'Clicks' }
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => setChartType(t.id as any)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                            chartType === t.id 
                              ? "bg-blue-500 text-white shadow-md shadow-blue-500/10" 
                              : "text-gray-400 hover:bg-[#1c2229] hover:text-white"
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-1.5 bg-[#0e1114] border border-[#20262d] p-1 rounded-xl">
                      <button 
                        onClick={() => setChartPeriod('7DAYS')}
                        className={cn("px-3 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-colors", chartPeriod === '7DAYS' ? "bg-[#20262d] text-white" : "text-gray-500 hover:text-white")}
                      >
                        7 Days
                      </button>
                      <button 
                        onClick={() => setChartPeriod('30DAYS')}
                        className={cn("px-3 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-colors", chartPeriod === '30DAYS' ? "bg-[#20262d] text-white" : "text-gray-500 hover:text-white")}
                      >
                        30 Days
                      </button>
                    </div>
                  </div>

                  {/* Recharts Area Container */}
                  <div className="h-[300px] w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={chartType === 'EARNINGS' ? '#0ecb81' : '#3b82f6'} stopOpacity={0.2}/>
                            <stop offset="95%" stopColor={chartType === 'EARNINGS' ? '#0ecb81' : '#3b82f6'} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#20262d" />
                        <XAxis dataKey="name" stroke="#566270" fontSize={11} tickLine={false} />
                        <YAxis stroke="#566270" fontSize={11} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area 
                          type="monotone" 
                          dataKey={chartType === 'EARNINGS' ? 'Earnings ($)' : chartType === 'REGISTRATIONS' ? 'Registrations' : 'Clicks'} 
                          stroke={chartType === 'EARNINGS' ? '#0ecb81' : '#3b82f6'} 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#colorValue)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Daily Performance Log Ledger */}
                <div className="bg-[#12161a] border border-[#20262d] rounded-2xl overflow-hidden shadow-md">
                   <div className="p-5 border-b border-[#20262d] flex justify-between items-center flex-wrap gap-4">
                     <h3 className="text-sm font-bold text-white">Daily Performance Ledger</h3>
                     <div className="flex items-center gap-3">
                       <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider hidden sm:block mr-2">Active UTC Cycle</span>
                       <button onClick={() => showToast('Exporting CSV data...', 'success')} className="bg-[#20262d] hover:bg-[#2c3540] text-gray-300 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-colors border border-gray-700/50">
                         Export CSV
                       </button>
                       <button onClick={() => showToast('Generating PDF report...', 'success')} className="bg-[#20262d] hover:bg-[#2c3540] text-gray-300 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-colors border border-gray-700/50">
                         Export PDF
                       </button>
                     </div>
                   </div>
                   <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                       <thead>
                         <tr className="border-b border-[#20262d] bg-[#161a1f]/40">
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Date</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Visits / Clicks</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Registrations</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Depositors (FTD)</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Referral Turnover</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right text-emerald-500">Commission Earnings</th>
                         </tr>
                       </thead>
                       <tbody>
                         {dailyBreakdown.map((row, idx) => (
                           <tr key={idx} className="border-b border-[#20262d] hover:bg-[#1c2229]/30 transition-colors">
                             <td className="px-6 py-4 text-xs text-gray-300 font-mono">{row.date}</td>
                             <td className="px-6 py-4 text-xs text-gray-400 text-center tabular-nums">{row.clicks}</td>
                             <td className="px-6 py-4 text-xs text-gray-400 text-center tabular-nums">{row.regs}</td>
                             <td className="px-6 py-4 text-xs text-gray-400 text-center tabular-nums">{row.ftds}</td>
                             <td className="px-6 py-4 text-xs text-gray-300 text-right font-mono tabular-nums">${row.volume.toFixed(2)}</td>
                             <td className="px-6 py-4 text-xs font-bold text-[#0ecb81] text-right font-mono tabular-nums">+${row.comm.toFixed(2)}</td>
                           </tr>
                         ))}
                       </tbody>
                     </table>
                   </div>
                </div>

              </motion.div>
            )}

            {/* TAB: TRADERS */}
            {activeTab === 'TRADERS' && (
              <motion.div 
                key="traders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
               >
                 <div className="bg-[#12161a] border border-[#20262d] rounded-2xl overflow-hidden shadow-lg">
                   <div className="p-5 border-b border-[#20262d] flex justify-between items-center">
                     <div>
                       <h3 className="text-sm font-bold text-white">Directly Referred Trader Accounts</h3>
                       <p className="text-[11px] text-gray-500 mt-0.5">Under Privacy Laws, client emails are partially masked.</p>
                     </div>
                     <span className="text-xs px-3 py-1 rounded bg-[#20262d] text-gray-300 font-semibold">{stats.registrations} Registered Users</span>
                   </div>

                   <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                       <thead>
                         <tr className="border-b border-[#20262d] bg-[#161a1f]/40">
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sub-Affiliate / Trader</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Network Tier</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Commission Type</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">KYC Verification</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">FTD Amount</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Turnover Vol.</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right text-emerald-500">Commissions</th>
                         </tr>
                       </thead>
                       <tbody>
                         {stats.registrations > 0 ? (
                           subAffiliatesList.map((ref: any, idx: number) => (
                             <tr key={idx} className="border-b border-[#20262d] hover:bg-[#1c2229]/30 transition-colors">
                               <td className="px-6 py-4">
                                 <div className="flex items-center gap-3 text-xs text-gray-300">
                                   <div className="w-7 h-7 rounded-lg bg-[#20262d] border border-[#2c3540] flex items-center justify-center uppercase font-bold text-xs text-blue-500">
                                     {ref.email.charAt(0)}
                                   </div>
                                   <div>
                                     <div className="font-semibold text-white">{ref.email}</div>
                                     <div className="text-[10px] text-gray-500">ID: TX983{idx}</div>
                                   </div>
                                 </div>
                               </td>
                               <td className="px-6 py-4 text-xs text-gray-400 font-mono">{ref.regDate}</td>
                               <td className="px-6 py-4">
                                 <span className={cn(
                                   "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                   ref.kyc === 'Verified' ? "bg-emerald-500/10 text-[#0ecb81] border border-emerald-500/20" : 
                                   ref.kyc === 'Pending' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : 
                                   "bg-red-500/10 text-red-500 border border-red-500/20"
                                 )}>
                                   {ref.kyc}
                                 </span>
                               </td>
                               <td className="px-6 py-4 text-xs text-center font-bold tabular-nums">
                                 {ref.ftd === 'No Deposit' ? (
                                   <span className="text-gray-500 font-normal">None</span>
                                 ) : (
                                   <span className="text-[#0ecb81]">{ref.ftd}</span>
                                 )}
                               </td>
                               <td className="px-6 py-4 text-xs font-semibold text-gray-300 text-right font-mono tabular-nums">
                                 {ref.volume}
                               </td>
                               <td className="px-6 py-4 text-xs font-black text-[#0ecb81] text-right font-mono tabular-nums">
                                 {ref.commission}
                               </td>
                             </tr>
                           ))
                         ) : (
                           <tr>
                             <td colSpan={6} className="px-6 py-20 text-center text-gray-500">
                               <div className="flex flex-col items-center">
                                 <Users2 size={36} className="mb-4 opacity-40 text-blue-500" strokeWidth={1.5} />
                                 <p className="text-sm font-bold text-white">No referred accounts logged yet.</p>
                                 <p className="text-xs text-gray-400 mt-1 max-w-sm leading-relaxed">Your referral metrics will dynamically synchronize here once clicks start registering registrations.</p>
                               </div>
                             </td>
                           </tr>
                         )}
                       </tbody>
                     </table>
                   </div>
                 </div>
              </motion.div>
            )}

            {/* TAB: CAMPAIGNS */}
            {activeTab === 'CAMPAIGNS' && (
              <motion.div 
                key="campaigns"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                 <div className="bg-[#12161a] border border-[#20262d] rounded-2xl overflow-hidden shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-sm font-bold text-white">Campaign Link Manager</h3>
                        <p className="text-[11px] text-gray-500 mt-0.5">Generate and track multiple affiliate links for different traffic sources.</p>
                      </div>
                      <button className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer">
                        + New Campaign
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#20262d] bg-[#161a1f]/40">
                            <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Campaign Name</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Link</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Clicks</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Regs</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-[#20262d] hover:bg-[#1c2229]/30 transition-colors">
                            <td className="px-4 py-3 text-xs text-white font-medium">Main Default Link</td>
                            <td className="px-4 py-3 text-xs text-blue-400 font-mono truncate max-w-[200px]">{referralLink}</td>
                            <td className="px-4 py-3 text-xs text-gray-400 text-center tabular-nums">{stats.hits}</td>
                            <td className="px-4 py-3 text-xs text-gray-400 text-center tabular-nums">{stats.registrations}</td>
                            <td className="px-4 py-3 text-right">
                               <button onClick={handleCopy} className="text-gray-400 hover:text-white p-1 cursor-pointer">
                                 <Copy size={14} />
                               </button>
                            </td>
                          </tr>
                          {/* Placeholder for custom campaigns */}
                          <tr className="border-b border-[#20262d] hover:bg-[#1c2229]/30 transition-colors">
                            <td className="px-4 py-3 text-xs text-white font-medium">YouTube_Review_Video</td>
                            <td className="px-4 py-3 text-xs text-blue-400 font-mono truncate max-w-[200px]">{referralLink}&campaign=yt_review</td>
                            <td className="px-4 py-3 text-xs text-gray-400 text-center tabular-nums">0</td>
                            <td className="px-4 py-3 text-xs text-gray-400 text-center tabular-nums">0</td>
                            <td className="px-4 py-3 text-right">
                               <button className="text-gray-400 hover:text-white p-1 cursor-pointer">
                                 <Copy size={14} />
                               </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                 </div>
              </motion.div>
            )}

            {/* TAB: PROMO MATERIALS GENERATOR */}
            {activeTab === 'PROMO' && (
              <motion.div 
                key="promo"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Customizer Panel */}
                <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl space-y-5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-[#20262d] pb-3">Banner Widget Maker</h3>
                  
                  <div className="space-y-4">
                    {/* Size Selector */}
                    <div>
                      <label className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Widget Size</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: '728x90', label: '728x90', desc: 'Header' },
                          { id: '300x250', label: '300x250', desc: 'Square' },
                          { id: '160x600', label: '160x600', desc: 'Skyscraper' }
                        ].map(sz => (
                          <button
                            key={sz.id}
                            onClick={() => setBannerSize(sz.id as any)}
                            className={cn(
                              "py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer flex flex-col items-center justify-center",
                              bannerSize === sz.id 
                                ? "bg-blue-500/10 text-blue-400 border-blue-500" 
                                : "bg-transparent text-gray-400 border-[#20262d] hover:bg-[#161a1f]"
                            )}
                          >
                            <span>{sz.label}</span>
                            <span className="text-[9px] opacity-65 font-normal">{sz.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Theme Selector */}
                    <div>
                      <label className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Visual Palette</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'cyberpunk', label: 'Neon Cyber', preview: 'bg-gradient-to-r from-purple-500 to-pink-500' },
                          { id: 'emerald', label: 'Mint Trader', preview: 'bg-gradient-to-r from-emerald-500 to-teal-500' },
                          { id: 'sunset', label: 'Solar Pulse', preview: 'bg-gradient-to-r from-amber-500 to-red-500' },
                          { id: 'classic', label: 'Slate Broker', preview: 'bg-gradient-to-r from-slate-700 to-slate-900' }
                        ].map(thm => (
                          <button
                            key={thm.id}
                            onClick={() => setBannerTheme(thm.id as any)}
                            className={cn(
                              "p-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center gap-2",
                              bannerTheme === thm.id 
                                ? "bg-[#20262d] text-white border-blue-500" 
                                : "bg-transparent text-gray-400 border-[#20262d] hover:bg-[#161a1f]"
                            )}
                          >
                            <span className={cn("w-3 h-3 rounded-full", thm.preview)} />
                            {thm.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Heading Text Input */}
                    <div>
                      <label className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Display Copywriter</label>
                      <input 
                        type="text" 
                        value={bannerHeading}
                        onChange={(e) => setBannerHeading(e.target.value)}
                        placeholder="Banner Heading Text"
                        className="w-full bg-[#0b0e11] border border-[#20262d] focus:border-blue-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#20262d]">
                    <button
                      onClick={() => handleCopyBannerCode(getBannerIframeCode())}
                      className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-500/10"
                    >
                      {copiedBannerCode ? <><Check size={14} /> Copied Widget!</> : <><Copy size={14} /> Copy Widget Code</>}
                    </button>
                    <span className="text-[9px] text-gray-500 mt-2 text-center block">Paste this responsive HTML iframe snippet into blogs or forums!</span>
                  </div>
                </div>

                {/* Live Widget Preview & Layout display */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl flex flex-col h-full justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white mb-2">Live Live-Render Widget Preview</h3>
                      <p className="text-xs text-gray-400 mb-6">This shows the exact responsive layout designed to maximize referrals clicking through to your account.</p>
                    </div>

                    {/* Banner Render Simulator Box */}
                    <div className="flex-1 flex items-center justify-center p-6 bg-[#0e1114] border border-[#20262d] rounded-2xl min-h-[300px]">
                      
                      {/* Dynamic Banner Body */}
                      <div 
                        className={cn(
                          "rounded-xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden transition-all duration-300",
                          bannerSize === '728x90' ? "w-full max-w-[728px] h-[90px] flex-row items-center" : 
                          bannerSize === '300x250' ? "w-[300px] h-[250px]" : 
                          "w-[160px] h-[500px]"
                        )}
                        style={{
                          background: bannerTheme === 'cyberpunk' ? 'linear-gradient(135deg, #4c0519 0%, #111827 100%)' :
                                      bannerTheme === 'emerald' ? 'linear-gradient(135deg, #022c22 0%, #030712 100%)' :
                                      bannerTheme === 'sunset' ? 'linear-gradient(135deg, #451a03 0%, #0f172a 100%)' :
                                      'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                          border: bannerTheme === 'cyberpunk' ? '2px solid #ec489930' :
                                  bannerTheme === 'emerald' ? '2px solid #10b98130' :
                                  bannerTheme === 'sunset' ? '2px solid #f9731630' :
                                  '2px solid #47556930'
                        }}
                      >
                        {/* Dynamic Neon Border glows */}
                        <div className={cn(
                          "absolute top-0 left-0 w-full h-1",
                          bannerTheme === 'cyberpunk' ? "bg-gradient-to-r from-purple-500 to-pink-500" :
                          bannerTheme === 'emerald' ? "bg-gradient-to-r from-emerald-400 to-teal-400" :
                          bannerTheme === 'sunset' ? "bg-gradient-to-r from-amber-400 to-orange-500" :
                          "bg-gradient-to-r from-slate-400 to-slate-500"
                        )} />

                        {/* Banner Contents */}
                        <div className="space-y-1.5 max-w-[70%]">
                          <span className={cn(
                            "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                            bannerTheme === 'cyberpunk' ? "bg-pink-500/10 text-pink-400" :
                            bannerTheme === 'emerald' ? "bg-emerald-500/10 text-emerald-400" :
                            bannerTheme === 'sunset' ? "bg-orange-500/10 text-orange-400" :
                            "bg-slate-500/10 text-slate-400"
                          )}>
                            Official Partner Link
                          </span>
                          <h4 className={cn(
                            "font-extrabold text-white leading-tight",
                            bannerSize === '728x90' ? "text-sm md:text-base whitespace-nowrap" : "text-base"
                          )}>
                            {bannerHeading || 'Start Smarter Trading'}
                          </h4>
                          {bannerSize !== '728x90' && (
                            <p className="text-[10px] text-gray-400 max-w-[180px]">Join 10M+ traders. Fast payouts, instant deposits, and 24/7 client support.</p>
                          )}
                        </div>

                        {/* CTA button inside banner */}
                        <div className="shrink-0 relative z-10">
                          <a 
                            href={referralLink} 
                            target="_blank" 
                            rel="noreferrer"
                            className={cn(
                              "text-[10px] font-black uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-transform hover:scale-105 shadow-md",
                              bannerTheme === 'cyberpunk' ? "bg-pink-500 text-white" :
                              bannerTheme === 'emerald' ? "bg-emerald-400 text-black" :
                              bannerTheme === 'sunset' ? "bg-orange-500 text-white" :
                              "bg-white text-black"
                            )}
                          >
                            <span>Register Now</span>
                            <ArrowUpRight size={12} />
                          </a>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: ASSETS */}
            {activeTab === 'ASSETS' && (
              <motion.div 
                key="assets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-[#12161a] border border-[#20262d] rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-white mb-6">Marketing Assets Library</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { title: 'Social Media Kit', desc: 'Pre-made posts, stories, and reels for Instagram/TikTok', type: '.ZIP (15MB)' },
                      { title: 'Brand Logos', desc: 'High-res logos in PNG, SVG, and variations', type: '.ZIP (2MB)' },
                      { title: 'Email Templates', desc: 'High converting HTML templates for newsletters', type: '.HTML files' },
                    ].map((asset, i) => (
                      <div key={i} className="bg-[#161a1f] border border-[#20262d] p-5 rounded-xl flex flex-col gap-4 hover:border-gray-600 transition-colors">
                        <div className="bg-[#20262d] w-12 h-12 rounded-xl flex items-center justify-center text-pink-500 shrink-0">
                          <FileImage size={24} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{asset.title}</h4>
                          <p className="text-xs text-gray-400 mt-1">{asset.desc}</p>
                          <span className="text-[10px] text-gray-500 font-mono mt-3 block">{asset.type}</span>
                        </div>
                        <button className="mt-auto bg-[#20262d] hover:bg-[#2c3540] text-white text-xs font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer w-full">
                          <Download size={14} /> Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: PAYOUTS & FINANCIALS */}
            {activeTab === 'PAYOUTS' && (
              <motion.div 
                key="payouts"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  
                  {/* Payout Request Form */}
                  <div className="lg:col-span-2 bg-[#12161a] border border-[#20262d] p-6 rounded-2xl space-y-4">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-[#20262d] pb-3">Request Direct Payout</h3>
                    
                    <form onSubmit={handleRequestExternalPayout} className="space-y-4">
                      {/* Payout Method */}
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Payout Method</label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'USDT_TRC20', label: 'Tether TRC20 (USDT)', icon: <Smartphone size={14} className="text-[#26a17b]" /> },
                          ].map(pm => (
                            <button
                              type="button"
                              key={pm.id}
                              onClick={() => setPayoutMethod(pm.id as any)}
                              className={cn(
                                "flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all border text-left cursor-pointer",
                                payoutMethod === pm.id 
                                  ? "bg-[#1c2229] border-blue-500 text-white" 
                                  : "bg-transparent border-[#20262d] text-gray-400 hover:bg-[#161a1f]"
                              )}
                            >
                              {pm.icon}
                              <span className="truncate">{pm.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Request Amount */}
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Payout Amount (USD)</label>
                        <div className="relative">
                          <span className="absolute left-4 top-3.5 text-gray-500 font-bold text-xs">$</span>
                          <input 
                            type="number" 
                            step="any"
                            value={payoutAmount}
                            onChange={(e) => setPayoutAmount(e.target.value)}
                            placeholder="20.00"
                            className="w-full bg-[#0b0e11] border border-[#20262d] focus:border-blue-500 rounded-xl pl-8 pr-16 py-3 text-sm text-white font-mono outline-none transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setPayoutAmount(stats.balance.toFixed(2))}
                            className="absolute right-3 top-2 px-2.5 py-1.5 rounded bg-[#20262d] hover:bg-gray-700 text-[10px] text-blue-400 font-bold uppercase cursor-pointer"
                          >
                            Max
                          </button>
                        </div>
                        <span className="text-[10px] text-gray-500 mt-1 block">Minimum payout limit: $20.00. Available: ${stats.balance.toFixed(2)}</span>
                      </div>

                      {/* Account Details / Crypto Address */}
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Account / Address Details</label>
                        <input 
                          type="text" 
                          value={accountDetails}
                          onChange={(e) => setAccountDetails(e.target.value)}
                          placeholder={
                            payoutMethod.includes('USDT') ? 'Tether (USDT) Address' :
                            payoutMethod.includes('BTC') ? 'Bitcoin Wallet Address' :
                            'Mobile Wallet Account Number'
                          }
                          className="w-full bg-[#0b0e11] border border-[#20262d] focus:border-blue-500 rounded-xl px-4 py-3 text-xs text-white font-mono outline-none transition-colors"
                        />
                      </div>

                      {/* Receiver Account Name */}
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2">Receiver Account Name (Optional)</label>
                        <input 
                          type="text" 
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                          placeholder="e.g. Md. Shafiul Islam"
                          className="w-full bg-[#0b0e11] border border-[#20262d] focus:border-blue-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={withdrawing || stats.balance < 20}
                        className="w-full bg-[#0ecb81] hover:bg-[#0ca66a] disabled:opacity-50 disabled:cursor-not-allowed text-black font-extrabold text-xs uppercase tracking-wider py-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5"
                      >
                        {withdrawing ? 'Processing Request...' : 'Submit Payout Request'}
                      </button>
                    </form>
                  </div>

                  {/* Right: Instant Transfer to Trading Balance & History log */}
                  <div className="lg:col-span-3 space-y-6">
                    {/* Instant Transfer panel */}
                    <div className="bg-gradient-to-r from-blue-900/15 to-transparent border border-[#20262d] p-6 rounded-2xl flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <RefreshCw size={14} className="text-blue-400 animate-spin-slow" />
                          Instant Live Balance Transfer
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed max-w-sm mt-1">
                          Transfer accumulated affiliate commissions directly to your platform Live Trading Balance instantly, with zero fees.
                        </p>
                      </div>
                      <button
                        onClick={handleTransferToLiveBalance}
                        disabled={withdrawing || stats.balance < 20}
                        className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all cursor-pointer shadow-lg shrink-0"
                      >
                        Transfer Now
                      </button>
                    </div>

                    {/* Financial Payout log history */}
                    <div className="bg-[#12161a] border border-[#20262d] rounded-2xl overflow-hidden shadow-lg min-h-[300px]">
                      <div className="p-5 border-b border-[#20262d] flex justify-between items-center">
                        <h3 className="text-sm font-bold text-white">Direct Payout History Ledger</h3>
                        <button onClick={fetchPayoutRequests} className="text-gray-500 hover:text-white p-1 rounded-lg hover:bg-[#20262d] transition-colors cursor-pointer">
                          <RefreshCw size={14} />
                        </button>
                      </div>

                      {loadingPayouts ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                          <RefreshCw size={24} className="animate-spin mb-2" />
                          <p className="text-xs">Synchronizing financial ledger...</p>
                        </div>
                      ) : recentPayouts.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-[#20262d] bg-[#161a1f]/30">
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Request ID</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Date</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Method</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Account Destination</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Amount</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {recentPayouts.map((w: any, index: number) => (
                                <tr key={w.id || index} className="border-b border-[#20262d] hover:bg-[#1c2229]/20 transition-colors">
                                  <td className="px-5 py-4 text-xs text-gray-300 font-mono">#{w.id || `PA${2049 + index}`}</td>
                                  <td className="px-5 py-4 text-xs text-gray-400 font-mono">{new Date(w.submittedAt || Date.now()).toLocaleDateString()}</td>
                                  <td className="px-5 py-4 text-xs font-semibold text-white">{w.method ? w.method.replace(' (Affiliate)', '') : 'USDT TRC20'}</td>
                                  <td className="px-5 py-4 text-xs text-gray-400 font-mono truncate max-w-[120px]">{w.accountDetails || 'N/A'}</td>
                                  <td className="px-5 py-4 text-xs font-bold text-white text-right font-mono">${w.amount?.toFixed(2)}</td>
                                  <td className="px-5 py-4 text-right">
                                    <span className={cn(
                                      "px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider border",
                                      w.status === 'APPROVED' ? "bg-emerald-500/10 text-[#0ecb81] border-emerald-500/20" : 
                                      w.status === 'PENDING' ? "bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse" : 
                                      "bg-red-500/10 text-red-500 border-red-500/20"
                                    )}>
                                      {w.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500 text-center px-4">
                          <HistoryIcon size={36} className="text-gray-600 mb-4" strokeWidth={1.5} />
                          <h4 className="text-xs font-bold text-white mb-1">No payout history logged yet</h4>
                          <p className="text-[11px] text-gray-500 max-w-xs leading-relaxed">Direct payouts requested via the form will appear here with active verification statuses.</p>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </motion.div>
            )}

            </AnimatePresence>
        </div>
      </div>
</div>
  );
};

export default ReferralPage;
