from pathlib import Path
root=Path(__file__).resolve().parent
app=root/'App.jsx'; layout=root/'layouts/DashboardLayout.jsx'
a=app.read_text(encoding='utf-8-sig'); l=layout.read_text(encoding='utf-8-sig')
import re
if './pages/Insights' not in a:
    pattern=r'(<Route\s+path\s*=\s*["\']/?analytics["\']\s+element\s*=\s*\{<Analytics\s*/>\}\s*/>)'
    a,n=re.subn(pattern,r'\1\n          <Route path="insights" element={<Insights />} />',a)
    if n!=1: raise SystemExit('Analytics route not recognized. No existing files changed.')
    a='import Insights from "./pages/Insights";\n'+a
if 'to="/insights"' not in l:
    marker='<Outlet context={{ theme, profile }} />'
    if marker not in l: raise SystemExit('Dashboard layout not recognized. No existing files changed.')
    l=l.replace(marker,'<div className="mb-4"><Link to="/insights" className="text-sm font-semibold text-emerald-400">Smart insights →</Link></div>\n          '+marker)
    l,n=re.subn(r'import\s*\{\s*Outlet,\s*useNavigate\s*\}', 'import { Link, Outlet, useNavigate }',l,count=1)
    if n!=1: raise SystemExit('Layout imports not recognized. No existing files changed.')
for p,s in [(app,a),(layout,l)]: p.write_text(s,encoding='utf-8')
print('V2.1 insights installed.')
