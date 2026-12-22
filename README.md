# ReceiptLens

A freelancer gets one transaction hash for two invoices. Is it a duplicate? The first two rows in this example share a Stellar transaction but point to different payments. The third row reuses the first payment. ReceiptLens separates the three cases without connecting a wallet.

## How to run

From this directory with Node.js 22 or newer, run `node run.mjs`. Open `review-demo.html` locally and expand INV-101, INV-102 and INV-103. No packages, accounts or environment variables are needed.

Run `node run.mjs live` to read the same operations from Stellar Testnet through Horizon. Open `review-live.html` or inspect `review-live.json`. Only the public transaction hashes go into the lookup URLs. Each distinct hash gets one GET request. There are no signing or transaction submission functions.

Run `node --test test.mjs` for offline checks. An unavailable or unsupported receipt gives the batch exit code 2. Review mismatches in the report even on exit code 0.

## Reproduce the evidence

The eight invoices are synthetic. The four direct payments in fixtures.json are projected from public Testnet records captured on 22 December 2026. These links show the operations and their parent transactions.

- [Two payments under one hash](https://horizon-testnet.stellar.org/transactions/be2af10d8b3e48786e5eec8b18be786bee6457d55a45cdb56e8adff2be41dedb/operations?join=transactions&limit=200)
- [Issued asset](https://horizon-testnet.stellar.org/transactions/4821eafc86cc12e451e1c060c850b8722389cc37bfd3cd4feab2df152785a702/operations?join=transactions&limit=200)
- [Payment alongside a trustline operation](https://horizon-testnet.stellar.org/transactions/18363843aa6b3d8bea9df1477ed4d7f782dd5e6a9c46c4fff1cd46ed1b04d7a0/operations?join=transactions&limit=200)

Expect four matches. INV-103 repeats an assigned operation. INV-104 names a different issuer for the same asset code. INV-105 differs by 0.0000001. INV-107 requires a memo absent from the transaction. A failed comparison leaves the operation available for a later correct invoice.

## Try a new batch

Copy invoices.json and run `node run.mjs live my-invoices.json`. Use a unique name per row. Copy the transaction hash and operation ID as strings. Set the expected sender, recipient, asset code, issuer, amount and memo from your independent invoice terms. Use empty strings for the native issuer and absent memo. Never put private keys in the file. Reports expose the supplied fields locally and are overwritten on the next run in the same mode.

The first exact match in input order reserves the operation for that batch only. Include previously accepted invoices first when checking another batch. Amounts use integer units of 0.0000001. The tool trusts Horizon and handles simple direct payments between distinct standard accounts with no memo, a text memo or an ID memo. It excludes muxed accounts, contract events, path payments, partial payments and conversions. Testnet history can expire. Missing live data never falls back to a saved match.

This prototype cannot verify identity, commercial intent or real income. It was built with OpenAI Codex, including the code, sample invoices, documentation and tests. The public test accounts are unrelated to the author.

