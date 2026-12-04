from pathlib import Path
import re
root=Path(__file__).resolve().parent
app=root/'App.jsx'; layout=root/'layouts/DashboardLayout.jsx'
a=app.read_text(encoding='utf-8-sig'); l=layout.read_text(encoding='utf-8-sig')
if './pages/Reports' not in a:
    a,n=re.subn(r'(<Route\s+path\s*=\s*["\']/?reports["\']\s+element\s*=\s*)\{[^{}]*\}(\s*/>)',lambda m:m[1]+'{<Reports />}'+m[2],a)
    if n!=1: raise SystemExit('Reports route not recognized; no existing files changed.')
    a='import Reports from "./pages/Reports";\n'+a
if '../pages/Notifications' not in l:
    marker='<Outlet context={{ theme, profile }} />'
    if marker not in l: raise SystemExit('Layout not recognized; no existing files changed.')
    l='import Notifications from "../pages/Notifications";\n'+l.replace(marker,'{profile?.username && <Notifications key={profile.username} account={profile.username} />}\n          '+marker)
for p,s in [(app,a),(layout,l)]: p.write_text(s,encoding='utf-8')
print('V2.2 installed.')
