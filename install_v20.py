from pathlib import Path
import re
root=Path(__file__).resolve().parent
settings=root/'backend/config/settings.py'; urls=root/'backend/config/urls.py'; app=root/'frontend/src/App.jsx'; dash=root/'frontend/src/pages/Dashboard.jsx'
s=settings.read_text(encoding='utf-8-sig'); u=urls.read_text(encoding='utf-8-sig'); a=app.read_text(encoding='utf-8-sig'); d=dash.read_text(encoding='utf-8-sig')
if not re.search(r"['\"]planning['\"]",s):
    s,n=re.subn(r'(INSTALLED_APPS\s*=\s*\[)',r"\1\n    'planning',",s,count=1)
    if n!=1: raise SystemExit('Unexpected settings; no existing files changed.')
if 'planning.urls' not in u: u+="\nurlpatterns += [path('api/planning/', include('planning.urls'))]\n"
if './pages/Planning' not in a:
    for route,element in [('budgets','<Planning key="budgets" />'),('savings','<Planning key="goals" goals />')]:
        pattern=r'(<Route\s+path\s*=\s*["\']/?'+route+r'["\']\s+element\s*=\s*)\{[^{}]*\}(\s*/>)'
        a,n=re.subn(pattern,lambda m:m[1]+'{'+element+'}'+m[2],a)
        if n!=1: raise SystemExit('Unexpected '+route+' route; no existing files changed.')
    a='import Planning from "./pages/Planning";\n'+a
old='<p className="mt-3 text-sm text-slate-400">Savings goal tracking will be available in V2.0.</p>'
if old in d:
    d=d.replace(old,'<PlanningSummary />'); d='import PlanningSummary from "../components/dashboard/PlanningSummary";\n'+d
for p,t in [(settings,s),(urls,u),(app,a),(dash,d)]: p.write_text(t,encoding='utf-8')
print('V2.0 routes installed.')
