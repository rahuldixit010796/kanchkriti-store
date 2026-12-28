import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

const app=express();
const port=Number(process.env.PORT||4000);
app.use(helmet({crossOriginResourcePolicy:false}));
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173',credentials:true}));
app.use(express.json({limit:'1mb'}));
app.use(morgan('tiny'));

const products=[
 {id:'lamp-collection',name:'Colour Mosaic Lamp Collection',category:'Mosaic Lamps',price:null,stock:10,codEnabled:true,advancePaymentRequired:false},
 {id:'madhubani-pot',name:'Madhubani Mosaic Pot',category:'Mosaic Pots',price:null,stock:10,codEnabled:true,advancePaymentRequired:false},
 {id:'mandala-pot',name:'Mandala Mosaic Pot',category:'Mosaic Pots',price:null,stock:10,codEnabled:true,advancePaymentRequired:false},
 {id:'lucky-bamboo',name:'Mosaic Flower Pot',category:'Flower Pots',price:null,stock:10,codEnabled:false,advancePaymentRequired:true}
];
const otpAttempts=new Map();
app.get('/api/health',(req,res)=>res.json({ok:true,service:'kanchkriti-api'}));
app.get('/api/products',(req,res)=>res.json({products}));
app.post('/api/auth/request-otp',(req,res)=>{const email=String(req.body?.email||'').trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(email))return res.status(400).json({message:'Valid email is required'});const now=Date.now(),attempt=otpAttempts.get(email)||{count:0,at:now};if(now-attempt.at>15*60*1000){attempt.count=0;attempt.at=now}if(attempt.count>=5)return res.status(429).json({message:'Too many OTP requests. Try again later.'});attempt.count++;otpAttempts.set(email,attempt);res.status(202).json({message:'OTP request accepted. Configure SMTP to deliver the email.',expiresInSeconds:600});});
app.post('/api/auth/verify-otp',(req,res)=>{const otp=String(req.body?.otp||'');if(!/^\d{6}$/.test(otp))return res.status(400).json({message:'OTP must be six digits'});res.status(501).json({message:'OTP persistence and email delivery require the configured database/SMTP adapter.'});});
app.post('/api/payments/razorpay/order',(req,res)=>{if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)return res.status(503).json({message:'Razorpay is not configured'});res.status(501).json({message:'Connect the order repository before enabling live payments.'});});
app.post('/api/payments/razorpay/webhook',(req,res)=>{if(!process.env.RAZORPAY_WEBHOOK_SECRET)return res.status(503).json({message:'Webhook secret is not configured'});res.status(501).json({message:'Webhook persistence is not configured'});});
app.post('/api/orders',(req,res)=>res.status(501).json({message:'Configure the database adapter before creating orders.'}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:'Unexpected server error'});});
app.listen(port,()=>console.log(`Kanchkriti API listening on http://localhost:${port}`));
