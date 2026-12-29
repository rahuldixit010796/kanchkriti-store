import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import sql from 'mssql';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const port = Number(process.env.PORT || 4000);
let poolPromise;

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));

const products = [
  { id: 'lamp-collection', name: 'Colour Mosaic Lamp Collection', category: 'Mosaic Lamps', price: null, stock: 10, codEnabled: true, advancePaymentRequired: false },
  { id: 'madhubhani-pot', name: 'Madhubani Mosaic Pot', category: 'Mosaic Pots', price: null, stock: 10, codEnabled: true, advancePaymentRequired: false },
  { id: 'mandala-pot', name: 'Mandala Mosaic Pot', category: 'Mosaic Pots', price: null, stock: 10, codEnabled: true, advancePaymentRequired: false },
  { id: 'lucky-bamboo', name: 'Mosaic Flower Pot', category: 'Flower Pots', price: null, stock: 10, codEnabled: false, advancePaymentRequired: true }
];

function getPool() {
  if (!process.env.DB_SERVER || !process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_PASSWORD) throw new Error('Azure SQL environment variables are not configured');
  if (!poolPromise) poolPromise = sql.connect({
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: { encrypt: process.env.DB_ENCRYPT !== 'false', trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' },
    connectionTimeout: 30000,
    requestTimeout: 30000
  });
  return poolPromise;
}

const normalizePhone = phone => String(phone || '').replace(/[^0-9+]/g, '');
const validPhone = phone => /^\+?[0-9]{10,15}$/.test(phone);
const newOtp = () => String(Math.floor(100000 + Math.random() * 900000));

async function sendFast2SmsOtp(phone, otp) {
  if (!process.env.FAST2SMS_API_KEY) throw new Error('FAST2SMS_API_KEY is not configured');
  const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: { authorization: process.env.FAST2SMS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ route: 'otp', variables_values: otp, flash: 0, numbers: phone.replace(/^\+91/, '') })
  });
  if (!response.ok) throw new Error(`Fast2SMS returned ${response.status}`);
  const result = await response.json();
  if (result.return === false) throw new Error(result.message || 'Fast2SMS rejected the request');
}

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'kanchkriti-api' }));
app.get('/api/products', (req, res) => res.json({ products }));

app.post('/api/auth/signup/request-otp', async (req, res, next) => {
  try {
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = normalizePhone(req.body?.phone);
    if (!fullName || !/^\S+@\S+\.\S+$/.test(email) || !validPhone(phone)) return res.status(400).json({ message: 'Name, valid email, and valid phone number are required.' });
    const pool = await getPool();
    const existing = await pool.request().input('email', sql.NVarChar(320), email).input('phone', sql.VarChar(20), phone).query('SELECT TOP 1 customer_id FROM dbo.Customers WHERE email = @email OR phone_number = @phone');
    if (existing.recordset.length) return res.status(409).json({ message: 'An account already exists with this email or phone number.' });
    const otp = newOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    await pool.request().input('phone', sql.VarChar(20), phone).input('otpHash', sql.NVarChar(255), otpHash).input('expiresAt', sql.DateTime2, new Date(Date.now() + 10 * 60 * 1000)).query("INSERT INTO dbo.OtpVerifications (phone_number, otp_hash, purpose, expires_at) VALUES (@phone, @otpHash, 'signup', @expiresAt)");
    await sendFast2SmsOtp(phone, otp);
    res.status(202).json({ message: 'A 6-digit OTP was sent to your mobile number.', phone });
  } catch (error) { next(error); }
});

app.post('/api/auth/signup/verify-otp', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    const otp = String(req.body?.otp || '').trim();
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!validPhone(phone) || !/^\d{6}$/.test(otp)) return res.status(400).json({ message: 'Enter the 6-digit OTP sent to your phone.' });
    const pool = await getPool();
    const result = await pool.request().input('phone', sql.VarChar(20), phone).query("SELECT TOP 1 otp_id, otp_hash FROM dbo.OtpVerifications WHERE phone_number = @phone AND purpose = 'signup' AND verified_at IS NULL AND expires_at > SYSUTCDATETIME() ORDER BY created_at DESC");
    if (!result.recordset.length || !(await bcrypt.compare(otp, result.recordset[0].otp_hash))) return res.status(400).json({ message: 'Invalid or expired OTP.' });
    await pool.request().input('otpId', sql.BigInt, result.recordset[0].otp_id).query('UPDATE dbo.OtpVerifications SET verified_at = SYSUTCDATETIME() WHERE otp_id = @otpId');
    res.json({ verificationToken: jwt.sign({ purpose: 'signup', fullName, email, phone }, process.env.JWT_SECRET, { expiresIn: '10m' }) });
  } catch (error) { next(error); }
});

app.post('/api/auth/signup/complete', async (req, res, next) => {
  try {
    const token = jwt.verify(String(req.body?.verificationToken || ''), process.env.JWT_SECRET);
    if (token.purpose !== 'signup') return res.status(400).json({ message: 'Invalid signup verification.' });
    const username = normalizePhone(req.body?.username);
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    if (username !== token.phone) return res.status(400).json({ message: 'Username must be your registered phone number.' });
    if (password.length < 8 || password !== confirmPassword) return res.status(400).json({ message: 'Passwords must match and contain at least 8 characters.' });
    const pool = await getPool();
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.request().input('fullName', sql.NVarChar(120), token.fullName).input('email', sql.NVarChar(320), token.email).input('phone', sql.VarChar(20), token.phone).input('passwordHash', sql.NVarChar(255), passwordHash).query("INSERT INTO dbo.Customers (full_name, email, phone_number, password_hash, is_phone_verified) OUTPUT INSERTED.customer_id VALUES (@fullName, @email, @phone, @passwordHash, 1)");
    res.status(201).json({ message: 'User ID and password created successfully.', customerId: result.recordset[0].customer_id });
  } catch (error) { if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') return res.status(400).json({ message: 'Signup verification expired. Please start again.' }); next(error); }
});

app.post('/api/auth/signin', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.username);
    const password = String(req.body?.password || '');
    const pool = await getPool();
    const result = await pool.request().input('phone', sql.VarChar(20), phone).query('SELECT TOP 1 customer_id, full_name, phone_number, password_hash FROM dbo.Customers WHERE phone_number = @phone AND is_phone_verified = 1');
    if (!result.recordset.length || !(await bcrypt.compare(password, result.recordset[0].password_hash))) return res.status(401).json({ message: 'Invalid username or password.' });
    const customer = result.recordset[0];
    res.json({ token: jwt.sign({ customerId: customer.customer_id, phone: customer.phone_number }, process.env.JWT_SECRET, { expiresIn: '7d' }), customer: { id: customer.customer_id, name: customer.full_name, phone: customer.phone_number } });
  } catch (error) { next(error); }
});

app.post('/api/payments/razorpay/order', (req, res) => res.status(501).json({ message: 'Razorpay order persistence is not configured yet.' }));
app.post('/api/payments/razorpay/webhook', (req, res) => res.status(501).json({ message: 'Razorpay webhook persistence is not configured yet.' }));
app.post('/api/orders', (req, res) => res.status(501).json({ message: 'Configure the order repository before creating orders.' }));
app.use((error, req, res, next) => { console.error(error); res.status(503).json({ message: error.message || 'Unexpected server error' }); });
app.listen(port, () => console.log(`Kanchkriti API listening on http://localhost:${port}`));
