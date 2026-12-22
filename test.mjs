import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {units,review,receipt,fetchPayments} from './check.mjs'
import {render} from './report.mjs'
const [op,second,credit]=JSON.parse(fs.readFileSync('fixtures.json'))
const bill=receipt(op)
test('decimal boundaries',()=>{
  assert.equal(units('1'),units('1.0000000'))
  assert.equal(units('922337203685.4775807'),9223372036854775807n)
  for(const x of ['922337203685.4775808','1e2','-1','0','0.00000001',1]) assert.throws(()=>units(x))
})
test('one transaction can pay two invoices, never twice with the same operation',()=>{
  const ledger=new Map()
  const a=review(bill,op,ledger)
  assert.deepEqual(a.reasons,[])
  ledger.set(a.key,'first')
  assert.equal(second.transaction_hash,op.transaction_hash)
  assert.deepEqual(review(receipt(second),second,ledger).reasons,[])
  assert.deepEqual(review(bill,op,ledger).reasons,['Already assigned to first'])
})
test('reject missing, failed and unsupported evidence',()=>{
  for(const patch of [{transaction_successful:false},{transaction:null},{id:Number(op.id)},{type:'create_account'},{to_muxed:'M'},{from:op.to},{transaction:{...op.transaction,successful:false}}])
    assert.throws(()=>receipt({...op,...patch}))
})
test('reject a changed field even for the same symbol',()=>{
  for(const k of ['issuer','to','from','memoType','memo','code','amount']){
    const inv={...receipt(credit),[k]:k==='amount'?'20.0000001':'wrong'}
    assert.equal(review(inv,credit,new Map()).reasons.length,1)
  }
})
test('hash input cannot change the endpoint',async()=>assert.rejects(fetchPayments('../other')))
test('untrusted invoice labels stay text',()=>assert.ok(!render('demo',[{invoice:{...bill,name:'<img src=x>'},reasons:[]}]).includes('<img')))
