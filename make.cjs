// Copies the app's pictures and the release file next to index.html, and writes preview.html (one file, opens anywhere).
//   node docs/leave-lovable/site/make.cjs
const fs = require('fs'), path = require('path')
const APP = path.resolve(__dirname, '../../../app/src/main/res/drawable-nodpi'), WEB = process.env.WEB_REPO || path.resolve(__dirname, '../../../../chai-fy-repo')
const img = path.join(__dirname, 'img'); fs.mkdirSync(img, { recursive: true })
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
const names = [...new Set([...page.matchAll(/(app_logo|(?:game|theme)_[a-z_]+[a-z])\b/g)].map(m => m[1]))].filter(n => fs.existsSync(path.join(APP, n + '.webp')))
for (const n of names) fs.copyFileSync(path.join(APP, n + '.webp'), path.join(img, n + '.webp'))
const release = JSON.parse(fs.readFileSync(path.join(WEB, 'public/app-release.json'), 'utf8'))
fs.writeFileSync(path.join(__dirname, 'app-release.json'), JSON.stringify(release, null, 2) + '\n')
const { version, highlights, apk } = release
const live = page.replace(/\/\*RELEASE\*\/[\s\S]*?\/\*END\*\//, () => '/*RELEASE*/' + JSON.stringify({ version, highlights, apk }) + '/*END*/')
fs.writeFileSync(path.join(__dirname, 'index.html'), live)
const uri = n => 'data:image/webp;base64,' + fs.readFileSync(path.join(img, n + '.webp')).toString('base64')
const pics = Object.fromEntries(names.filter(n => n.startsWith('theme_')).map(n => [n, uri(n)]))
const one = live.replace(/(src|href)="img\/([a-z_]+)\.webp"/g, (_, a, n) => `${a}="${uri(n)}"`).replace('// The same file the app', () => 'var PICS = ' + JSON.stringify(pics) + ';\n// The same file the app')
fs.writeFileSync(path.join(__dirname, 'preview.html'), one)
console.log(names.length + ' pictures, version ' + version + ', preview ' + Math.round(one.length / 1024) + ' KB')
