# Kanchkriti Render backend

Deploy this folder as a Render Web Service.

- Build command: `npm install`
- Start command: `npm start`
- Add `CLIENT_ORIGIN` with the deployed Vercel URL. You may provide both domains separated by a comma: `https://www.kanchkriti.com,https://kanchkriti.com`.

Required Render environment variables:

```text
DB_SERVER=kanchkriti-sql-rahul-2026.database.windows.net
DB_NAME=kanchkriti-db
DB_USER=your-sql-admin-login
DB_PASSWORD=your-sql-admin-password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=false
JWT_SECRET=a-long-random-secret
CLIENT_ORIGIN=https://www.kanchkriti.com,https://kanchkriti.com
BREVO_API_KEY=your-brevo-v3-api-key
BREVO_SENDER_EMAIL=the-verified-sender-email
BREVO_SENDER_NAME=Kanchkriti
```

Before deploying, run `database/email-auth-migration.sql` once in Azure SQL. Never put `BREVO_API_KEY`, database credentials, or `JWT_SECRET` in Vercel.
