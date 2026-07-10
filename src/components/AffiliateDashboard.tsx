import React from 'react';
import { Award, Users2, ArrowUpRight, Link as LinkIcon, Copy, Check, Share2, Send, QrCode } from 'lucide-react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { cn } from '../utils';

interface Props {
  stats: any;
  referralLink: string;
  handleCopy: () => void;
  referralStats: any;
  nextTier: any;
  currentFtdProgress: number;
  targetFtd: number;
  progressPercentage: number;
  currentTier: any;
  showQrCode: boolean;
  setShowQrCode: (show: boolean) => void;
  copied: boolean;
  chartData: any[];
}

export const AffiliateDashboard: React.FC<Props> = ({
  stats,
  referralLink,
  handleCopy,
  referralStats,
  nextTier,
  currentFtdProgress,
  targetFtd,
  progressPercentage,
  currentTier,
  showQrCode,
  setShowQrCode,
  copied,
  chartData
}) => {
  return (
    <motion.div 
      key="dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl">
          <h3 className="text-sm font-bold text-white mb-4">Referral Performance (Last 30 Days)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#20262d" />
                <XAxis dataKey="name" stroke="#566270" fontSize={11} tickLine={false} />
                <YAxis stroke="#566270" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#12161a', borderColor: '#20262d', color: '#fff' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="clicks" stroke="#3b82f6" fillOpacity={1} fill="url(#colorClicks)" name="Clicks" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#12161a] border border-[#20262d] p-6 rounded-2xl">
          <h3 className="text-sm font-bold text-white mb-4">Conversion by Traffic Source</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Social Media', conversions: 45 },
                { name: 'Blog/SEO', conversions: 32 },
                { name: 'Direct', conversions: 18 },
                { name: 'Referral', conversions: 25 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#20262d" />
                <XAxis dataKey="name" stroke="#566270" fontSize={11} tickLine={false} />
                <YAxis stroke="#566270" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#12161a', borderColor: '#20262d', color: '#fff' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Bar dataKey="conversions" fill="#0ecb81" radius={[4, 4, 0, 0]} name="Conversions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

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
                  {/* QR Content would go here */}
                  <div className="w-32 h-32 bg-black rounded-lg" />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
