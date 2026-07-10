import re

with open('src/ReferralPage.tsx', 'r') as f:
    content = f.read()

# Update subAffiliatesList to include network tiers
old_list = """  const subAffiliatesList = [
    { email: 'tasm***@gmail.com', regDate: '2026-06-18', kyc: 'Verified', ftd: '$120.00', volume: '$1,850.00', commission: '$46.25' },
    { email: 'mdra***@yahoo.com', regDate: '2026-06-21', kyc: 'Verified', ftd: '$450.00', volume: '$6,400.00', commission: '$160.00' },
    { email: 'subo***@gmail.com', regDate: '2026-06-25', kyc: 'Pending', ftd: 'No Deposit', volume: '$0.00', commission: '$0.00' },
    { email: 'fari***@gmail.com', regDate: '2026-06-29', kyc: 'Verified', ftd: '$80.00', volume: '$420.00', commission: '$10.50' },
    { email: 'pala***@hotmail.com', regDate: '2026-07-01', kyc: 'Not Verified', ftd: 'No Deposit', volume: '$120.00', commission: '$3.00' },
  ].slice(0, Math.max(5, stats.registrations));"""

new_list = """  const subAffiliatesList = [
    { email: 'tasm***@gmail.com', regDate: '2026-06-18', kyc: 'Verified', ftd: '$120.00', volume: '$1,850.00', commission: '$46.25', tier: 'Tier 1', type: 'CPA + RevShare' },
    { email: 'mdra***@yahoo.com', regDate: '2026-06-21', kyc: 'Verified', ftd: '$450.00', volume: '$6,400.00', commission: '$160.00', tier: 'Tier 1', type: 'RevShare' },
    { email: 'subo***@gmail.com', regDate: '2026-06-25', kyc: 'Pending', ftd: 'No Deposit', volume: '$0.00', commission: '$0.00', tier: 'Tier 2', type: 'CPA' },
    { email: 'fari***@gmail.com', regDate: '2026-06-29', kyc: 'Verified', ftd: '$80.00', volume: '$420.00', commission: '$10.50', tier: 'Tier 3', type: 'RevShare' },
    { email: 'pala***@hotmail.com', regDate: '2026-07-01', kyc: 'Not Verified', ftd: 'No Deposit', volume: '$120.00', commission: '$3.00', tier: 'Tier 2', type: 'RevShare' },
  ].slice(0, Math.max(5, stats.registrations));"""

content = content.replace(old_list, new_list)

with open('src/ReferralPage.tsx', 'w') as f:
    f.write(content)
