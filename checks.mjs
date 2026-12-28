import {readFileSync, readdirSync, existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const content = readFileSync('courses.js', 'utf8')
const expected = [
  ['anxiety','1687132','3eddd111b1f429aacce262b0d880f6a83d53976f'],
  ['start','1687125','be24f20f5f6dfaaf23f79e113292f1020af6f613'],
  ['close','1687128','d283ce6310fb30b1e3f2e203e9549130cb429732'],
  ['adhd','1687134','3e09b1c7be4d50318be580d1c5f7918a273f4091']
]
const matches = [...content.matchAll(/id: '([a-z]+)', topic:[^]*?widget: '(\d+)', scriptId: '([a-f0-9]+)'/g)]
assert.deepEqual(matches.map(m => m.slice(1)),expected)
const expiry = Date.parse(content.match(/endExclusive: '([^']+)'/)[1])
assert.equal(expiry,Date.UTC(2027,0,10,21))
const markup=readFileSync('dist/index.html','utf8')
for (const [,url] of markup.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)) assert.ok(existsSync('dist/'+url))
const assets=readdirSync('dist/assets')
assert.equal(assets.filter(n=>n.endsWith('.webp')).length,8)
const code=readFileSync('dist/assets/'+assets.find(n=>n.endsWith('.js')),'utf8')
for (const [id,widget,key] of expected) for(const value of [id,widget,key]) assert.ok(code.includes(value))
assert.doesNotMatch(code,/ч[её]рн.{1,3}\s+пятниц|1704978|1704986|1705000|1705036/i)
console.log('Проверены четыре курса, формы, дата завершения и ресурсы сборки.')
const main = readFileSync('main.jsx','utf8')
assert.ok(main.includes('courses.map(course => <Course'))
assert.ok(main.includes('onClick={() => purchase(course)}'))
assert.doesNotMatch(main,/role="tab|aria-selected|scrollIntoView|replaceState|Нажмите на домик/)
