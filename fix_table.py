import re

with open('src/ReferralPage.tsx', 'r') as f:
    content = f.read()

# Replace the TRADERS table headers
old_th = """                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sub-Affiliate / Trader</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Acquisition Date</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">KYC Verification</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">First Time Deposit (FTD)</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Trading Turnover Vol.</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right text-emerald-500">Commissions Paid</th>"""

new_th = """                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sub-Affiliate / Trader</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Network Tier</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Commission Type</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">KYC Verification</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">FTD Amount</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Turnover Vol.</th>
                           <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right text-emerald-500">Commissions</th>"""

content = content.replace(old_th, new_th)

# Replace the TRADERS table row elements
old_td = """                               <td className="px-6 py-4 text-xs text-gray-400 font-mono">{ref.regDate}</td>
                               <td className="px-6 py-4">
                                 <span className={cn(
                                   "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                   ref.kyc === 'Verified' ? "bg-emerald-500/10 text-[#0ecb81] border border-emerald-500/20" :
                                    ref.kyc === 'Pending' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                                    "bg-red-500/10 text-red-500 border border-red-500/20"
                                 )}>
                                   {ref.kyc}
                                 </span>
                               </td>"""

new_td = """                               <td className="px-6 py-4">
                                  <span className="text-[10px] font-bold bg-[#20262d] text-white px-2.5 py-1 rounded-lg border border-[#2c3540] whitespace-nowrap">{ref.tier}</span>
                               </td>
                               <td className="px-6 py-4">
                                  <span className="text-[10px] font-bold bg-blue-500/10 text-blue-500 px-2.5 py-1 rounded-lg border border-blue-500/20 whitespace-nowrap">{ref.type}</span>
                               </td>
                               <td className="px-6 py-4">
                                 <span className={cn(
                                   "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap",
                                   ref.kyc === 'Verified' ? "bg-emerald-500/10 text-[#0ecb81] border border-emerald-500/20" :
                                    ref.kyc === 'Pending' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                                    "bg-red-500/10 text-red-500 border border-red-500/20"
                                 )}>
                                   {ref.kyc}
                                 </span>
                               </td>"""

content = content.replace(old_td, new_td)

with open('src/ReferralPage.tsx', 'w') as f:
    f.write(content)
