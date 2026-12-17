# Ledgerdesk · Operator console

A React and Vite client for the [Ledgerdesk Spring Boot API](https://github.com/sharib-code/ledgerdesk-api). Start that service first and choose a local demo password.

## Start the console

Use Node.js 22 and npm. Run in a separate terminal.

```sh
git clone https://github.com/sharib-code/ledgerdesk-ui.git ledgerdesk-ui
cd ledgerdesk-ui
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Sign in as **operator** with the password chosen at API startup. Vite forwards /api to 127.0.0.1 on port 8080. Run npm run build to generate the static files in dist. A deployed build needs a same-origin /api reverse proxy.

## Try a transfer

1. Open two sample accounts. The newest account becomes active.
2. Credit ₹100 and debit ₹10 from that account.
3. Select Transfer and send ₹25 to the first account.
4. Check for balances of ₹65 and ₹25. Try debiting ₹70 from the ₹65 account to see the rejection.
5. Check the activity list and sign out.
