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
ADMIN_1_PHONE=8073387567
ADMIN_1_PASSWORD=your-first-admin-password
ADMIN_2_PHONE=7979848495
ADMIN_2_PASSWORD=your-second-admin-password
AZURE_STORAGE_CONNECTION_STRING=your-storage-connection-string
AZURE_STORAGE_CONTAINER=product-images
AZURE_STORAGE_PUBLIC_BASE_URL=https://yourstorageaccount.blob.core.windows.net/product-images
```

Before deploying, run `database/email-auth-migration.sql` and `database/admin-products-migration.sql` once in Azure SQL. Never put `BREVO_API_KEY`, database credentials, admin passwords, storage connection strings, or `JWT_SECRET` in Vercel or GitHub.
