import re

with open('src/ReferralPage.tsx', 'r') as f:
    content = f.read()

# Replace the progress display with CPA & RevShare tags
old_stats = """                      <div className="flex items-center gap-3 pt-2">
                        <div className="text-xs px-2.5 py-1 rounded bg-[#20262d] border border-gray-700/50 text-gray-300">
                          Current Commission: <span className="font-bold text-[#0ecb81]">{stats.revenueShare}%</span>
                        </div>
                        {nextTier && (
                          <div className="text-xs px-2.5 py-1 rounded bg-[#20262d] border border-gray-700/50 text-gray-300">
                            Next Level: <span className="font-bold text-amber-500">{nextTier.level} ({nextTier.percentage}%)</span>
                          </div>
                        )}
                      </div>"""

new_stats = """                      <div className="flex items-center gap-3 pt-2 flex-wrap">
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
                      </div>"""

content = content.replace(old_stats, new_stats)

with open('src/ReferralPage.tsx', 'w') as f:
    f.write(content)
