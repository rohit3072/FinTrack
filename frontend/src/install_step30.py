from pathlib import Path
import re
root = Path(__file__).resolve().parent
p = root / 'App.jsx'
s = p.read_text(encoding='utf-8-sig')
if './components/common/ProtectedRoute' not in s:
    start = list(re.finditer(r'<Route\s+element\s*=\s*\{\s*<DashboardLayout\s*/>\s*\}\s*>', s))
    if len(start) != 1:
        raise SystemExit('Unexpected dashboard route. No App.jsx changes made. Send App.jsx output.')
    end = re.search(r'</Route\s*>', s[start[0].end():])
    if not end:
        raise SystemExit('Dashboard route closing tag not found. No changes made.')
    a = start[0].start(); b = start[0].end()+end.end()
    s = 'import ProtectedRoute from "./components/common/ProtectedRoute";\n' + s[:a] + '<Route element={<ProtectedRoute />}>\n' + s[a:b] + '\n</Route>' + s[b:]
    p.write_text(s, encoding='utf-8')
a = root / 'pages/Auth.jsx'
s = a.read_text(encoding='utf-8-sig').replace('← Dashboard preview','← FinTrack home')
a.write_text(s, encoding='utf-8')
print('Protected dashboard routes installed.')
