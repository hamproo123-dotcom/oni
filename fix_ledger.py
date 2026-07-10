import re

with open('src/ReferralPage.tsx', 'r') as f:
    content = f.read()

old_ledger_header = """                   <div className="p-5 border-b border-[#20262d] flex justify-between items-center">
                     <h3 className="text-sm font-bold text-white">Daily Performance Ledger</h3>
                     <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Active UTC Cycle</span>
                   </div>"""

new_ledger_header = """                   <div className="p-5 border-b border-[#20262d] flex justify-between items-center flex-wrap gap-4">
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
                   </div>"""

content = content.replace(old_ledger_header, new_ledger_header)

with open('src/ReferralPage.tsx', 'w') as f:
    f.write(content)
