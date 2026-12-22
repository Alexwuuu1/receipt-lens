const escape=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function render(mode,results){
 const n=results.filter(x=>!x.reasons.length).length
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>ReceiptLens | Stellar Testnet</title>
<style>
body{max-width:940px;margin:5vh auto;background:#f4f3ed;color:#132f3b;padding:0 4%;font:16px/1.5 system-ui}header,summary{display:flex;justify-content:space-between;gap:15px;align-items:center;flex-wrap:wrap}header{border-bottom:2px solid;padding-bottom:12px}small{font:700 12px monospace;letter-spacing:1px}h1{font:normal clamp(30px,5vw,52px) Georgia;margin:36px 0 8px}p{max-width:68ch;margin:0 0 25px}details{border-top:1px solid #c2c9c8;background:white}summary{padding:18px;cursor:pointer}summary:hover{background:#edf4f7}strong{min-width:140px}code{font-size:13px}i{font-style:normal;background:#fbe5cb;color:#843914;padding:4px 10px;border-radius:6px}.ok{background:#d9f2e4;color:#0b674f}table{table-layout:fixed;width:100%;font:13px/1.5 monospace;border-spacing:0}td,th{text-align:left;overflow-wrap:anywhere;padding:8px;border-top:1px solid #e3e5e5}td:first-child,th:first-child{width:15%}tr.diff{background:#fff2e1}footer{margin-top:28px;font-size:14px}
</style><header><b>ReceiptLens</b><small>STELLAR TESTNET / ${mode==='demo'?'SAVED DATA':'LIVE LOOKUP'} / NO REAL FUNDS</small></header>
<h1>${n} matched, ${results.length-n} to review</h1>
<p>Open an invoice to compare it with a specific payment. Two invoices can share a transaction hash when they use different operations.</p>
${results.map(({invoice:a,actual:b,reasons})=>`<details><summary><strong>+ &nbsp; ${escape(a.name)}</strong><code>${escape(a.amount)} ${escape(a.code)} &nbsp; / &nbsp; op …${escape(String(a.id).slice(-6))}</code><i class="${reasons.length?'':'ok'}">${escape(reasons.join(' · ')||'Matched')}</i></summary>
<table><tr><th>Field</th><th>Expected</th><th>Observed</th></tr>${['hash','id','to','from','amount','code','issuer','memoType','memo'].map(k=>`<tr class="${a[k]===b?.[k]?'':'diff'}"><td>${k}</td><td>${escape(a[k])||'—'}</td><td>${escape(b?.[k])||'—'}</td></tr>`).join('')}</table></details>`).join('')}
<footer>Assignments apply to this batch only. The first exact match reserves an operation. A match does not establish ownership or prove a real-world payment.</footer></html>`
}
