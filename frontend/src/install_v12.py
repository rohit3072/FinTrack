from pathlib import Path
import re
p = Path(__file__).resolve().parent / 'App.jsx'
s = p.read_text(encoding='utf-8-sig')
if './pages/Analytics' in s:
    print('Analytics route already installed.')
else:
    pattern = r'(<Route\s+path\s*=\s*["\']/?analytics["\']\s+element\s*=\s*)\{[^{}]*\}(\s*/>)'
    updated, count = re.subn(pattern, r'\1{<Analytics />}\2', s)
    if count != 1:
        raise SystemExit('Unexpected analytics route. No changes made. Send App.jsx output.')
    p.write_text('import Analytics from "./pages/Analytics";\n'+updated, encoding='utf-8')
    print('Analytics route installed.')
