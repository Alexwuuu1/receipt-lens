import fs from 'node:fs/promises'
import {receipt,review,fetchPayments} from './check.mjs'
import {render} from './report.mjs'
const [mode='demo',input='invoices.json']=process.argv.slice(2)
if(!['demo','live'].includes(mode)) throw Error('Usage: node run.mjs [demo|live] [invoices.json]')
const invoices=JSON.parse(await fs.readFile(input,'utf8'))
const fixtures=mode==='demo'?JSON.parse(await fs.readFile('fixtures.json','utf8')):[]
const used=new Map(),cache=new Map(),names=new Set(),results=[]
for(const invoice of invoices) {
  const {name,hash,id}=invoice
  if(typeof name!=='string'|| !name.trim() || names.has(name)) throw Error('Each invoice needs a unique name')
  names.add(name)
  let reasons=[],actual
  try {
    if(!cache.has(hash)) cache.set(hash,mode==='live'?fetchPayments(hash):fixtures.filter(x=>x.transaction_hash===hash))
    const ops=await cache.get(hash)
    const matches=ops.filter(x=>x.id===id)
    if(matches.length!==1) throw Error('No unique payment for that operation ID')
    actual=receipt(matches[0])
    const verdict=review(invoice,matches[0],used)
    reasons=verdict.reasons
    if(!reasons.length) used.set(verdict.key,name)
  } catch(e) { reasons=[e.message] }
  results.push({invoice,actual,reasons})
  console.log(name,reasons.length?reasons.join(', '):'Matched on testnet')
}
const base='review-'+mode
await fs.writeFile(base+'.json',JSON.stringify({network:'testnet',mode,results},null,2))
await fs.writeFile(base+'.html',render(mode,results))
console.log(used.size,'of',results.length,'matched. No real funds. Open',base+'.html')
if(results.some(r=>!r.actual)) process.exitCode=2
