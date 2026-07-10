import re

with open('src/ReferralPage.tsx', 'r') as f:
    content = f.read()

start_fab = content.find("{/* Invite Friends FAB */}")
if start_fab != -1:
    end_fab = content.find("</motion.div>", start_fab)
    if end_fab != -1:
        end_fab += len("</motion.div>")
        content = content[:start_fab].rstrip() + "\n" + content[end_fab:].lstrip()

with open('src/ReferralPage.tsx', 'w') as f:
    f.write(content)
print("FAB removed")
