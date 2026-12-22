// Compare whole operations, never the sum of an envelope or a rounded float.
export function units(s) {
  if (typeof s !== 'string' || !/^(0|[1-9]\d{0,11})(\.\d{1,7})?$/.test(s)) throw Error('Use a positive decimal with up to seven places')
  const [a,b='']=s.split('.')
  const value=BigInt(a)*10000000n+BigInt(b.padEnd(7,'0'))
  if(value===0n || value>9223372036854775807n) throw Error('Amount outside Stellar range')
  return value
}
export function receipt(op) {
  const tx=op.transaction
  if(op.type!=='payment' || op.transaction_successful!==true || tx?.successful!==true ||
     !/^[a-f0-9]{64}$/.test(op.transaction_hash) || tx.hash!==op.transaction_hash ||
     typeof op.id!=='string' || !/^\d+$/.test(op.id)) throw Error('Missing or unsuccessful payment')
  if(op.to_muxed || op.from_muxed || ![op.to,op.from].every(a=>/^G[A-Z2-7]{55}$/.test(a)) || op.to===op.from)
    throw Error('Requires two distinct, non-muxed accounts')
  if(!['none','text','id'].includes(tx.memo_type) || (tx.memo_type!=='none' && typeof tx.memo!=='string'))
    throw Error('Unsupported memo')
  const native=op.asset_type==='native'
  if(!native && (!['credit_alphanum4','credit_alphanum12'].includes(op.asset_type) ||
    !/^[A-Za-z0-9]{1,12}$/.test(op.asset_code??'') || !/^G[A-Z2-7]{55}$/.test(op.asset_issuer)))
    throw Error('Unsupported asset')
  units(op.amount)
  return {hash:op.transaction_hash,id:op.id,to:op.to,from:op.from,code:native?'XLM':op.asset_code,
    issuer:native?'':op.asset_issuer,amount:op.amount,memoType:tx.memo_type,memo:tx.memo??''}
}
export function review(invoice,op,used) {
  const proof=receipt(op)
  const reasons=[]
  if(units(invoice.amount)!==units(proof.amount)) reasons.push('Amount')
  for(const [key,name] of Object.entries({to:'Recipient',from:'Sender',code:'Asset',issuer:'Issuer',memoType:'Memo type',memo:'Memo'}))
    if(invoice[key]!==proof[key]) reasons.push(name)
  const key='testnet/'+proof.hash+'/'+proof.id
  if(used.has(key)) reasons.push('Already assigned to '+used.get(key))
  return {key,reasons}
}
export async function fetchPayments(hash) {
  if(!/^[0-9a-f]{64}$/.test(hash)) throw Error('Enter a 64-character transaction hash')
  const url='https://horizon-testnet.stellar.org/transactions/'+hash+'/operations?join=transactions&limit=200'
  const res=await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)})
  if(!res.ok) throw Error('Horizon returned '+res.status+'. No live match.')
  const ops=(await res.json())._embedded.records.filter(x=>x.type==='payment')
  if(!ops.length || ops.some(x=>x.transaction_hash!==hash)) throw Error('No matching direct payments')
  return ops
}
