import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import sql from 'mssql';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { BlobServiceClient } from '@azure/storage-blob';

const app = express();
const port = Number(process.env.PORT || 4000);
let poolPromise;
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(origin => origin.trim()).filter(Boolean);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('Origin is not allowed by CORS')), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const products = [
  { id: 'lamp-collection', name: 'Colour Mosaic Lamp Collection', category: 'Mosaic Lamps', price: null, stock: 10, codEnabled: true, advancePaymentRequired: false },
  { id: 'madhubhani-pot', name: 'Madhubani Mosaic Pot', category: 'Mosaic Pots', price: null, stock: 10, codEnabled: true, advancePaymentRequired: false },
  { id: 'mandala-pot', name: 'Mandala Mosaic Pot', category: 'Mosaic Pots', price: null, stock: 10, codEnabled: true, advancePaymentRequired: false },
  { id: 'lucky-bamboo', name: 'Mosaic Flower Pot', category: 'Flower Pots', price: null, stock: 10, codEnabled: false, advancePaymentRequired: true }
];

function getPool() {
  if (!process.env.DB_SERVER || !process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_PASSWORD) throw new Error('Azure SQL environment variables are not configured');
  if (!poolPromise) poolPromise = sql.connect({ server: process.env.DB_SERVER, database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD, options: { encrypt: process.env.DB_ENCRYPT !== 'false', trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' }, connectionTimeout: 30000, requestTimeout: 30000 });
  return poolPromise;
}

const validEmail = email => /^\S+@\S+\.\S+$/.test(email) && email.length <= 320;
const normalizePhone = phone => String(phone || '').replace(/[^0-9+]/g, '');
const validPhone = phone => /^\+?[0-9]{10,15}$/.test(phone);
const newOtp = () => String(Math.floor(100000 + Math.random() * 900000));
const escapeHtml = value => String(value).replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
const adminUsers = [
  { phone: process.env.ADMIN_1_PHONE || '8073387567', password: process.env.ADMIN_1_PASSWORD, name: 'Admin' },
  { phone: process.env.ADMIN_2_PHONE || '7979848495', password: process.env.ADMIN_2_PASSWORD, name: 'Admin' }
];
let blobContainer;

function getBlobContainer() {
  if (!process.env.AZURE_STORAGE_CONNECTION_STRING) throw new Error('Azure Storage is not configured');
  if (!blobContainer) blobContainer = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING).getContainerClient(process.env.AZURE_STORAGE_CONTAINER || 'product-images');
  return blobContainer;
}

const slugify = value => String(value || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'product';
async function nextProductId(pool) {
  const result = await pool.request().query("SELECT MAX(TRY_CONVERT(INT, product_id)) AS max_id FROM dbo.StoreProducts WHERE TRY_CONVERT(INT, product_id) BETWEEN 1000 AND 9999");
  const next = Number(result.recordset[0]?.max_id || 999) + 1;
  if (next > 9999) throw new Error('No four-digit product IDs are available.');
  return String(next).padStart(4, '0');
}

function requireAdmin(req, res, next) {
  try {
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ message: 'Admin access required.' });
    req.admin = payload;
    next();
  } catch { res.status(401).json({ message: 'Admin session expired. Please sign in again.' }); }
}

async function sendBrevoEmail({ to, name, subject, htmlContent }) {
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) throw new Error('Brevo email environment variables are not configured');
  const response = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': process.env.BREVO_API_KEY, accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || 'Kanchkriti' }, to: [{ email: to, name }], subject, htmlContent }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Brevo email failed (${response.status}): ${result.message || 'request rejected'}`);
}

function otpEmail(name, otp) {
  return `<div style="margin:0;background:#f7f0e4;padding:32px;font-family:Arial,sans-serif;color:#342116"><div style="max-width:560px;margin:auto;background:#fffaf2;border:1px solid #e6d9c8;padding:32px"><div style="color:#d1a04d;font-size:13px;font-weight:bold;letter-spacing:3px">KANCHKRITI™</div><h1 style="font-size:30px;margin:24px 0 12px">Verify your email</h1><p>Hello ${escapeHtml(name)},</p><p>Use this one-time code to create your Kanchkriti account. It expires in 10 minutes.</p><div style="background:#342116;color:#edc97b;font-size:34px;letter-spacing:8px;text-align:center;padding:18px;margin:26px 0;font-weight:bold">${otp}</div><p style="font-size:12px;color:#75665a">If you did not request this code, you can safely ignore this email.</p></div></div>`;
}

function welcomeEmail(name, username, customerId) {
  return `<div style="margin:0;background:#f7f0e4;padding:32px;font-family:Arial,sans-serif;color:#342116"><div style="max-width:560px;margin:auto;background:#fffaf2;border:1px solid #e6d9c8;padding:32px"><div style="color:#d1a04d;font-size:13px;font-weight:bold;letter-spacing:3px">KANCHKRITI™</div><h1 style="font-size:30px;margin:24px 0 12px">Your account is ready</h1><p>Hello ${escapeHtml(name)},</p><p>Your Kanchkriti account was created successfully.</p><p><strong>Customer ID:</strong> ${escapeHtml(customerId)}</p><p><strong>Username:</strong> ${escapeHtml(username)}</p><p>Your password was securely set during signup and is not included in email. Please do not share it with anyone.</p><p style="font-size:12px;color:#75665a">Handcrafted mosaic art for modern spaces.</p></div></div>`;
}

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'kanchkriti-api' }));
app.get('/api/products', async (req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT product_id, name, category, description, price, stock, cod_enabled, advance_payment_required, image_url FROM dbo.StoreProducts WHERE is_active = 1 AND is_deleted = 0 ORDER BY created_at DESC");
    const images = await pool.request().query('SELECT product_id, image_url FROM dbo.StoreProductImages WHERE is_deleted = 0 ORDER BY product_id, image_order');
    const grouped = images.recordset.reduce((map, image) => { (map[image.product_id] ||= []).push(image.image_url); return map; }, {});
    const fallbackImages = { 'lamp-collection': 'mosaic-lamp-collection.png', 'madhubhani-pot': 'mosaic-pot-madhubani.png', 'mandala-pot': 'mosaic-pot-mandala.png', 'lucky-bamboo': 'mosaic-flower-pot.png' };
    res.json({ products: result.recordset.map(product => ({ id: product.product_id, name: product.name, category: product.category, description: product.description, price: product.price == null ? null : Number(product.price), stock: product.stock, cod: Boolean(product.cod_enabled), advancePaymentRequired: Boolean(product.advance_payment_required), image: grouped[product.product_id]?.[0] || product.image_url || fallbackImages[product.product_id], images: grouped[product.product_id] || (product.image_url ? [product.image_url] : []) })) });
  } catch { res.json({ products }); }
});

app.get('/api/hero-images', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT image_url FROM dbo.HeroImages WHERE is_deleted = 0 ORDER BY image_order, image_id');
    res.json({ images: result.recordset.map(image => image.image_url) });
  } catch {
    res.json({ images: [] });
  }
});

app.post('/api/auth/admin/signin', async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const password = String(req.body?.password || '');
  const admin = adminUsers.find(user => user.phone === phone && user.password && user.password === password);
  if (!admin) return res.status(401).json({ message: 'Invalid admin phone number or password.' });
  res.json({ token: jwt.sign({ role: 'admin', phone: admin.phone, name: admin.name }, process.env.JWT_SECRET, { expiresIn: '8h' }), admin: { name: admin.name, phone: admin.phone } });
});

app.get('/api/admin/products', requireAdmin, async (req, res, next) => {
  try { const pool = await getPool(); const result = await pool.request().query('SELECT product_id, name, category, description, price, stock, cod_enabled, advance_payment_required, image_url, is_active, is_deleted, is_created, created_at, deleted_at FROM dbo.StoreProducts WHERE is_active = 1 AND is_deleted = 0 ORDER BY created_at DESC'); const images = await pool.request().query('SELECT product_id, image_url FROM dbo.StoreProductImages WHERE is_deleted = 0 ORDER BY product_id, image_order'); const grouped = images.recordset.reduce((map, image) => { (map[image.product_id] ||= []).push(image.image_url); return map; }, {}); res.json({ products: result.recordset.map(product => ({ ...product, images: grouped[product.product_id] || (product.image_url ? [product.image_url] : []) })) }); }
  catch (error) { next(error); }
});

app.get('/api/admin/products/next-id', requireAdmin, async (req, res, next) => {
  try { res.json({ productId: await nextProductId(await getPool()) }); } catch (error) { next(error); }
});

app.get('/api/admin/hero-images', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT image_id, image_url, image_order, created_at FROM dbo.HeroImages WHERE is_deleted = 0 ORDER BY image_order, image_id');
    res.json({ images: result.recordset });
  } catch (error) { next(error); }
});

app.post('/api/admin/products/upload-images', requireAdmin, upload.array('images', 5), async (req, res, next) => {
  try {
    if (!req.files?.length || req.files.length > 5 || req.files.some(file => !/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype))) return res.status(400).json({ message: 'Upload between 1 and 5 JPG, PNG, WEBP, or GIF images.' });
    const productId = String(req.body?.productId || '').trim();
    const productName = String(req.body?.productName || '').trim();
    if (!/^\d{4}$/.test(productId) || !productName) return res.status(400).json({ message: 'A four-digit product ID and product name are required before uploading images.' });
    const container = getBlobContainer();
    await container.createIfNotExists();
    await container.setAccessPolicy('blob');
    const folder = `product/${productId}_${slugify(productName)}`;
    const imageUrls = [];
    for (const [index, file] of req.files.entries()) { const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-'); const blob = container.getBlockBlobClient(`${folder}/${String(index + 1).padStart(2, '0')}-${Date.now()}-${safeName}`); await blob.uploadData(file.buffer, { blobHTTPHeaders: { blobContentType: file.mimetype } }); imageUrls.push(process.env.AZURE_STORAGE_PUBLIC_BASE_URL ? `${process.env.AZURE_STORAGE_PUBLIC_BASE_URL.replace(/\/$/, '')}/${blob.name}` : blob.url); }
    res.json({ imageUrls });
  } catch (error) { next(error); }
});

app.post('/api/admin/hero-images/upload', requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file || !/^image\/(jpeg|png|webp|gif)$/.test(req.file.mimetype)) return res.status(400).json({ message: 'Upload a JPG, PNG, WEBP, or GIF image.' });
    const pool = await getPool();
    const countResult = await pool.request().query('SELECT COUNT(*) AS total FROM dbo.HeroImages WHERE is_deleted = 0');
    if (Number(countResult.recordset[0]?.total || 0) >= 7) return res.status(400).json({ message: 'You can upload up to 7 home hero images.' });
    const container = getBlobContainer();
    await container.createIfNotExists();
    await container.setAccessPolicy('blob');
    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
    const imageOrder = Number(countResult.recordset[0]?.total || 0) + 1;
    const blob = container.getBlockBlobClient(`hero/${String(imageOrder).padStart(2, '0')}-${Date.now()}-${safeName}`);
    await blob.uploadData(req.file.buffer, { blobHTTPHeaders: { blobContentType: req.file.mimetype } });
    const imageUrl = process.env.AZURE_STORAGE_PUBLIC_BASE_URL ? `${process.env.AZURE_STORAGE_PUBLIC_BASE_URL.replace(/\/$/, '')}/${blob.name}` : blob.url;
    await pool.request().input('imageUrl', sql.NVarChar(2048), imageUrl).input('imageOrder', sql.Int, imageOrder).query('INSERT INTO dbo.HeroImages (image_url, image_order) VALUES (@imageUrl, @imageOrder)');
    res.status(201).json({ imageUrl });
  } catch (error) { next(error); }
});

app.delete('/api/admin/hero-images/:id', requireAdmin, async (req, res, next) => {
  try {
    await getPool().then(pool => pool.request().input('id', sql.Int, Number(req.params.id)).query('UPDATE dbo.HeroImages SET is_deleted = 1 WHERE image_id = @id'));
    res.json({ message: 'Hero image deleted successfully.' });
  } catch (error) { next(error); }
});

app.post('/api/admin/products', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const productId = String(req.body?.productId || '').trim() || await nextProductId(pool);
    const name = String(req.body?.name || '').trim();
    const category = String(req.body?.category || '').trim();
    const description = String(req.body?.description || '').trim();
    if (!productId || !name || !category || !description) return res.status(400).json({ message: 'Product ID, name, category, and description are required.' });
    if (!/^\d{4}$/.test(productId)) return res.status(400).json({ message: 'New products must use a four-digit product ID.' });
    const imageUrls = Array.isArray(req.body.imageUrls) ? req.body.imageUrls.slice(0, 5) : [];
    await pool.request().input('id', sql.NVarChar(100), productId).input('name', sql.NVarChar(200), name).input('category', sql.NVarChar(100), category).input('description', sql.NVarChar(2000), description).input('price', sql.Decimal(12, 2), req.body.price === '' || req.body.price == null ? null : Number(req.body.price)).input('stock', sql.Int, Number(req.body.stock || 0)).input('cod', sql.Bit, Boolean(req.body.cod)).input('advance', sql.Bit, Boolean(req.body.advancePaymentRequired)).input('imageUrl', sql.NVarChar(2048), imageUrls[0] || String(req.body.imageUrl || '')).query("INSERT INTO dbo.StoreProducts (product_id, name, category, description, price, stock, cod_enabled, advance_payment_required, image_url, is_active, is_deleted, is_created) VALUES (@id, @name, @category, @description, @price, @stock, @cod, @advance, @imageUrl, 1, 0, 1)");
    for (const [index, imageUrl] of imageUrls.entries()) await pool.request().input('productId', sql.NVarChar(100), productId).input('imageUrl', sql.NVarChar(2048), imageUrl).input('order', sql.Int, index + 1).query('INSERT INTO dbo.StoreProductImages (product_id, image_url, image_order) VALUES (@productId, @imageUrl, @order)');
    res.status(201).json({ message: 'Product created successfully.' });
  } catch (error) { next(error); }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const imageUrls = Array.isArray(req.body.imageUrls) ? req.body.imageUrls.slice(0, 5) : [];
    await pool.request().input('id', sql.NVarChar(100), req.params.id).input('name', sql.NVarChar(200), String(req.body?.name || '').trim()).input('category', sql.NVarChar(100), String(req.body?.category || '').trim()).input('description', sql.NVarChar(2000), String(req.body?.description || '').trim()).input('price', sql.Decimal(12, 2), req.body.price === '' || req.body.price == null ? null : Number(req.body.price)).input('stock', sql.Int, Number(req.body.stock || 0)).input('cod', sql.Bit, Boolean(req.body.cod)).input('advance', sql.Bit, Boolean(req.body.advancePaymentRequired)).input('imageUrl', sql.NVarChar(2048), imageUrls[0] || String(req.body.imageUrl || '')).query('UPDATE dbo.StoreProducts SET name=@name, category=@category, description=@description, price=@price, stock=@stock, cod_enabled=@cod, advance_payment_required=@advance, image_url=@imageUrl, updated_at=SYSUTCDATETIME() WHERE product_id=@id AND is_deleted=0');
    if (imageUrls.length) { await pool.request().input('id', sql.NVarChar(100), req.params.id).query('UPDATE dbo.StoreProductImages SET is_deleted=1 WHERE product_id=@id'); for (const [index, imageUrl] of imageUrls.entries()) await pool.request().input('productId', sql.NVarChar(100), req.params.id).input('imageUrl', sql.NVarChar(2048), imageUrl).input('order', sql.Int, index + 1).query('INSERT INTO dbo.StoreProductImages (product_id, image_url, image_order) VALUES (@productId, @imageUrl, @order)'); }
    res.json({ message: 'Product updated successfully.' });
  } catch (error) { next(error); }
});

app.put('/api/admin/products/:id/images', requireAdmin, async (req, res, next) => {
  try {
    const imageUrls = Array.isArray(req.body?.imageUrls) ? req.body.imageUrls.slice(0, 5).filter(Boolean) : [];
    const pool = await getPool();
    await pool.request().input('id', sql.NVarChar(100), req.params.id).input('imageUrl', sql.NVarChar(2048), imageUrls[0] || '').query('UPDATE dbo.StoreProducts SET image_url=@imageUrl, updated_at=SYSUTCDATETIME() WHERE product_id=@id AND is_deleted=0');
    await pool.request().input('id', sql.NVarChar(100), req.params.id).query('UPDATE dbo.StoreProductImages SET is_deleted=1 WHERE product_id=@id');
    for (const [index, imageUrl] of imageUrls.entries()) await pool.request().input('productId', sql.NVarChar(100), req.params.id).input('imageUrl', sql.NVarChar(2048), imageUrl).input('order', sql.Int, index + 1).query('INSERT INTO dbo.StoreProductImages (product_id, image_url, image_order) VALUES (@productId, @imageUrl, @order)');
    res.json({ message: 'Product images saved successfully.' });
  } catch (error) { next(error); }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res, next) => {
  try { await getPool().then(pool => pool.request().input('id', sql.NVarChar(100), req.params.id).query('UPDATE dbo.StoreProducts SET is_active=0, is_deleted=1, deleted_at=SYSUTCDATETIME(), updated_at=SYSUTCDATETIME() WHERE product_id=@id')); res.json({ message: 'Product deleted successfully.' }); }
  catch (error) { next(error); }
});

app.post('/api/auth/signup/request-otp', async (req, res, next) => {
  try {
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = normalizePhone(req.body?.phone);
    if (!fullName || !validEmail(email) || !validPhone(phone)) return res.status(400).json({ message: 'Name, valid email address, and valid phone number are required.' });
    const pool = await getPool();
    const existing = await pool.request().input('email', sql.NVarChar(320), email).input('phone', sql.VarChar(20), phone).query('SELECT TOP 1 customer_id FROM dbo.Customers WHERE email = @email OR phone_number = @phone');
    if (existing.recordset.length) return res.status(409).json({ message: 'User already exists. Please sign in.' });
    const otp = newOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const inserted = await pool.request().input('email', sql.NVarChar(320), email).input('otpHash', sql.NVarChar(255), otpHash).input('expiresAt', sql.DateTime2, new Date(Date.now() + 10 * 60 * 1000)).query("INSERT INTO dbo.OtpVerifications (email_address, otp_hash, purpose, expires_at) OUTPUT INSERTED.otp_id VALUES (@email, @otpHash, 'signup', @expiresAt)");
    try { await sendBrevoEmail({ to: email, name: fullName, subject: 'Your Kanchkriti verification code', htmlContent: otpEmail(fullName, otp) }); }
    catch (error) { await pool.request().input('otpId', sql.BigInt, inserted.recordset[0].otp_id).query('DELETE FROM dbo.OtpVerifications WHERE otp_id = @otpId'); throw error; }
    res.status(202).json({ message: 'A 6-digit OTP was sent to your email address.' });
  } catch (error) { next(error); }
});

app.post('/api/auth/signup/verify-otp', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = normalizePhone(req.body?.phone);
    const otp = String(req.body?.otp || '').trim();
    const fullName = String(req.body?.fullName || '').trim();
    if (!validEmail(email) || !validPhone(phone) || !/^\d{6}$/.test(otp)) return res.status(400).json({ message: 'Enter a valid phone number and the 6-digit OTP sent to your email.' });
    const pool = await getPool();
    const result = await pool.request().input('email', sql.NVarChar(320), email).query("SELECT TOP 1 otp_id, otp_hash FROM dbo.OtpVerifications WHERE email_address = @email AND purpose = 'signup' AND verified_at IS NULL AND expires_at > SYSUTCDATETIME() ORDER BY created_at DESC");
    if (!result.recordset.length || !(await bcrypt.compare(otp, result.recordset[0].otp_hash))) return res.status(400).json({ message: 'Invalid or expired OTP.' });
    await pool.request().input('otpId', sql.BigInt, result.recordset[0].otp_id).query('UPDATE dbo.OtpVerifications SET verified_at = SYSUTCDATETIME() WHERE otp_id = @otpId');
    res.json({ verificationToken: jwt.sign({ purpose: 'signup', fullName, email, phone }, process.env.JWT_SECRET, { expiresIn: '10m' }) });
  } catch (error) { next(error); }
});

app.post('/api/auth/signup/complete', async (req, res, next) => {
  try {
    const token = jwt.verify(String(req.body?.verificationToken || ''), process.env.JWT_SECRET);
    if (token.purpose !== 'signup') return res.status(400).json({ message: 'Invalid signup verification.' });
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    if (username !== token.phone) return res.status(400).json({ message: 'Username must be your registered phone number.' });
    if (password.length < 8 || password !== confirmPassword) return res.status(400).json({ message: 'Passwords must match and contain at least 8 characters.' });
    const pool = await getPool();
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.request().input('fullName', sql.NVarChar(120), token.fullName).input('email', sql.NVarChar(320), token.email).input('phone', sql.VarChar(20), token.phone).input('passwordHash', sql.NVarChar(255), passwordHash).query("INSERT INTO dbo.Customers (full_name, email, phone_number, password_hash, is_phone_verified, is_email_verified) OUTPUT INSERTED.customer_id VALUES (@fullName, @email, @phone, @passwordHash, 0, 1)");
    const customerId = result.recordset[0].customer_id;
    await sendBrevoEmail({ to: token.email, name: token.fullName, subject: 'Welcome to Kanchkriti', htmlContent: welcomeEmail(token.fullName, token.phone, customerId) });
    res.status(201).json({ message: 'User ID and password created successfully. A confirmation email was sent.', customerId });
  } catch (error) { if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') return res.status(400).json({ message: 'Signup verification expired. Please start again.' }); next(error); }
});

app.post('/api/auth/signin', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.username);
    const password = String(req.body?.password || '');
    const pool = await getPool();
    const result = await pool.request().input('phone', sql.VarChar(20), phone).query('SELECT TOP 1 customer_id, full_name, email, phone_number, password_hash FROM dbo.Customers WHERE phone_number = @phone AND is_email_verified = 1');
    if (!result.recordset.length || !(await bcrypt.compare(password, result.recordset[0].password_hash))) return res.status(401).json({ message: 'Invalid username or password.' });
    const customer = result.recordset[0];
    res.json({ token: jwt.sign({ customerId: customer.customer_id, phone: customer.phone_number }, process.env.JWT_SECRET, { expiresIn: '7d' }), customer: { id: customer.customer_id, name: customer.full_name, email: customer.email, phone: customer.phone_number } });
  } catch (error) { next(error); }
});

app.post('/api/payments/razorpay/order', (req, res) => res.status(501).json({ message: 'Razorpay order persistence is not configured yet.' }));
app.post('/api/payments/razorpay/webhook', (req, res) => res.status(501).json({ message: 'Razorpay webhook persistence is not configured yet.' }));
app.post('/api/orders', (req, res) => res.status(501).json({ message: 'Configure the order repository before creating orders.' }));
app.use((error, req, res, next) => { console.error(error); res.status(503).json({ message: error.message || 'Unexpected server error' }); });
app.listen(port, () => console.log(`Kanchkriti API listening on http://localhost:${port}`));
