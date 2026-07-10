import React from 'react';
import { Trophy, Award, Medal } from 'lucide-react';
import { cn } from '../utils';

interface Affiliate {
  name: string;
  referrals: number;
  earnings: number;
}

interface Props {
  affiliates: Affiliate[];
}

export const AffiliateLeaderboard: React.FC<Props> = ({ affiliates }) => {
  return (
    <div className="bg-[#12161a] border border-[#20262d] rounded-2xl p-6 shadow-md">
      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <Trophy className="text-amber-500" size={20} />
        Top Affiliates
      </h3>
      <div className="space-y-4">
        {affiliates.map((affiliate, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-[#161a1f] rounded-xl border border-[#20262d]">
            <div className="flex items-center gap-4">
              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm", 
                index === 0 ? "bg-amber-500/20 text-amber-500" :
                index === 1 ? "bg-gray-400/20 text-gray-400" :
                index === 2 ? "bg-orange-700/20 text-orange-700" : "bg-[#20262d] text-gray-500"
              )}>
                {index === 0 ? <Trophy size={16} /> : index === 1 ? <Medal size={16} /> : index === 2 ? <Award size={16} /> : index + 1}
              </div>
              <span className="font-semibold text-white">{affiliate.name}</span>
            </div>
            <div className="text-right">
              <div className="text-white font-bold">{affiliate.referrals} Referrals</div>
              <div className="text-xs text-[#0ecb81]">${affiliate.earnings.toFixed(2)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
