from pathlib import Path
import re
p = Path(__file__).resolve().parent / 'App.jsx'
s = p.read_text(encoding='utf-8-sig')
if './pages/Transactions' in s:
    print('Transactions route already installed.')
else:
    pattern = r'(<Route\s+path\s*=\s*["\']/?transactions["\']\s+element\s*=\s*)\{[^{}]*\}(\s*/>)'
    updated, count = re.subn(pattern, r'\1{<Transactions />}\2', s)
    if count != 1:
        raise SystemExit('Unexpected transactions route. No changes made. Send App.jsx output.')
    p.write_text('import Transactions from "./pages/Transactions";\n'+updated, encoding='utf-8')
    print('Transactions route installed.')
