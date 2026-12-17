# Ledgerdesk · Operator console

A React and Vite client for the [Ledgerdesk Spring Boot API](https://github.com/sharib-code/ledgerdesk-api). Start that service first and choose a local demo password.

## What happens when you click Post transaction?

[![Windows build](https://github.com/sharib-code/ledgerdesk-ui/actions/workflows/verify.yml/badge.svg)](https://github.com/sharib-code/ledgerdesk-ui/actions/workflows/verify.yml)

![Priya's balance after a ₹100 credit, ₹10 debit and ₹25 transfer to Alex](docs/transfer.png)

The operator selects Priya, chooses Alex as the recipient and sends ₹25. Priya's balance falls from ₹90 to ₹65 and Alex's rises from ₹0 to ₹25. The transfer moves money between the two accounts, so their combined balance stays at ₹90.

1. **Prepare the request.** [The React form](src/main.jsx) tracks the selected account and operation with hooks. It creates a UUID for the posting and disables submission while a request is in progress.
2. **Authenticate.** The Vite proxy forwards same-origin requests. Spring Security uses a session cookie, and the client sends a CSRF token on each POST.
3. **Post and refresh.** The server validates the amount and updates balances. After success the client reloads accounts and the latest 100 entries together. It displays the balances returned by the API.
4. **Handle errors.** A rejected debit shows an insufficient funds message. If the server confirms a posting but refresh fails, the UI tells the operator to reload. After an uncertain response, check history before creating another request.

The selected account ID survives a page refresh in session storage. The request UUID lives in React state. A reload or form edit can generate a new ID, so duplicate detection only covers retries using the same ID.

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
