import re

with open('src/ReferralPage.tsx', 'r') as f:
    content = f.read()

# 1. Remove | 'SUPPORT'
content = content.replace(" | 'SUPPORT'", "")

# 2. Remove the SUPPORT tab object
content = re.sub(r"\s*\{ id: 'SUPPORT', label: 'Affiliate Support', icon: <LifeBuoy size=\{18\} /> \},?", "", content)

# 3. Remove the Contact Manager action button
# Note: it's the last element in the array, so we need to make sure we remove the comma from the previous element or handle it carefully.
content = re.sub(r",\s*\{\s*title:\s*'Contact Manager'[^}]+bg-amber-500/10'\s*\}", "", content)

# 4. Remove the Support tab block
# Find {/* TAB: SUPPORT */} and the block that follows. We can use a regex or string index manipulation.
start_tab = content.find("{/* TAB: SUPPORT */}")
if start_tab != -1:
    end_tab = content.find("</AnimatePresence>", start_tab)
    if end_tab != -1:
        content = content[:start_tab] + content[end_tab:]

# 5. Remove the Invite Friends FAB
start_fab = content.find("{/* Invite Friends FAB */}")
if start_fab != -1:
    # Find the closing tag of the motion.div or just the end of the file before </div>\n    </div>\n  );\n};
    end_fab = content.find("</div>\n  );\n};", start_fab)
    if end_fab != -1:
        # However, there might be </div> wrapping the main container. Let's trace it properly.
        pass

with open('src/ReferralPage.tsx', 'w') as f:
    f.write(content)
print("Initial fixes applied")
