import {readFileSync, readdirSync, writeFileSync, mkdirSync} from 'node:fs'
import {extname} from 'node:path'
const files = readdirSync('dist/assets')
const read = file => readFileSync('dist/assets/' + file)
const one = ext => read(files.find(name => name.endsWith(ext))).toString()
const mime = { '.webp': 'image/webp', '.svg':'image/svg+xml', '.ttf':'font/ttf', '.woff2':'font/woff2' }
let html = readFileSync('dist/index.html','utf-8')
let css = one('.css'), js = one('.js')
for (const file of files) {
  const type = mime[extname(file)]
  if (!type) continue
  const url = 'data:' + type + ';base64,' + read(file).toString('base64')
  html = html.replaceAll('./assets/' + file, url)
  css = css.replaceAll('./' + file, url)
  js = js.replaceAll('new URL("' + file + '",import.meta.url).href', JSON.stringify(url))
}
html = html.replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]+><\/script>/, () => '<script type="module">' + js.replace(/<\/script/gi,'<\\/script') + '</script>')
if (/\.\/assets\/|new URL\("[^"]*\.webp"/.test(html)) throw new Error('Unresolved asset')
mkdirSync('standalone',{recursive:true})
writeFileSync('standalone/Shurov-New-Year.html',html)
