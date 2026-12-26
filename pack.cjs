// Puts exactly what goes on GitHub Pages into site/upload, after make.cjs.
//   node docs/leave-lovable/site/pack.cjs
// Two things for later, not in the folder yet:
//  - CNAME (one line, chaibreak.life): only on the day the domain moves. With it, github.io already sends everyone to the domain.
//  - api/public/apk: the release APK itself under this name without an ending. Apps up to 2.0.38 load their update from
//    chaibreak.life/api/public/apk, and GitHub Pages cannot forward them to the release.
const fs = require('fs'), path = require('path'), out = path.join(__dirname, 'upload')
const put = (name, text) => { fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true }); fs.writeFileSync(path.join(out, name), text) }
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
put('index.html', page)
put('app-release.json', fs.readFileSync(path.join(__dirname, 'app-release.json')))
// Files must be served as they are, not built with Jekyll.
put('.nojekyll', '')
put('robots.txt', 'User-agent: *\nAllow: /\n')
// Old links (a profile, the ranking) end on the front page.
put('404.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mewolf</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#170a2e;color:#f6f1ff;font:17px/1.5 Roboto,"Segoe UI",sans-serif;text-align:center}a{color:#ffd23f}</style></head>
<body><p>This page has moved.<br><a id="home" href="/">Open the Mewolf page</a></p>
<script>var home = /\\.github\\.io$/.test(location.hostname) ? '/' + location.pathname.split('/')[1] + '/' : '/'; document.getElementById('home').href = home; if (location.pathname !== home) location.replace(home);</script></body></html>
`)
const used = [...new Set([...page.matchAll(/(app_logo|(?:game|theme)_[a-z_]+[a-z])\b/g)].map(m => m[1]))].filter(n => fs.existsSync(path.join(__dirname, 'img', n + '.webp')))
for (const n of used) put('img/' + n + '.webp', fs.readFileSync(path.join(__dirname, 'img', n + '.webp')))
const all = fs.readdirSync(out, { recursive: true }).filter(f => fs.statSync(path.join(out, f)).isFile())
console.log(all.length + ' files, ' + Math.round(all.reduce((s, f) => s + fs.statSync(path.join(out, f)).size, 0) / 1024) + ' KB in ' + out)
