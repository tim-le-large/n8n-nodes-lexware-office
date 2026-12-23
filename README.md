# n8n-nodes-lexware-office

Maintained Community Node for **lexoffice / Lexware Office** in **n8n** (`v0.1.0`).

## Supported Operations
- **Profile:** Get (`/v1/profile`)
- **Contact:** Get / List (`/v1/contacts`)
- **Invoice:** Get (`/v1/invoices/{id}`)
- **Voucher:** Get (`/v1/vouchers/{id}`)
- **Voucher List:** List (`/v1/voucherlist` with type & status filters)

## Installation in n8n
1. Open **Settings → Community Nodes → Install**.
2. Enter: `n8n-nodes-lexware-office`
3. Add **Lexware Office / lexoffice API** credentials with your Bearer API key.

## Pro Workflows & Hosted E-Invoice Sync
Need ready-made templates or hosted XRechnung / DATEV workflows?  
👉 **[https://n8n-lexoffice.xrechnung-klar.de](https://n8n-lexoffice.xrechnung-klar.de)**

## Development & Publishing
```bash
npm install
npm run build
npm login
npm publish --access public
```
