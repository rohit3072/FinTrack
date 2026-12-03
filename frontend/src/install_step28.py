from pathlib import Path
import re
p = Path(__file__).resolve().parent / 'App.jsx'
s = p.read_text(encoding='utf-8-sig')
if './pages/Auth' in s:
    print('Authentication routes already installed.')
else:
    matches = list(re.finditer(r'<Routes\s*>', s))
    if len(matches) != 1 or not re.search(r'\bBrowserRouter\b', s):
        raise SystemExit('Unexpected App.jsx structure. No changes made. Send App.jsx output.')
    pos = matches[0].end()
    s = 'import Auth from "./pages/Auth";\n' + s[:pos] + '\n        <Route path="/login" element={<Auth key="login" />} />\n        <Route path="/register" element={<Auth key="register" register />} />\n' + s[pos:]
    p.write_text(s, encoding='utf-8')
    print('Authentication preview routes installed.')
