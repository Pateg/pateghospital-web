
require('dotenv').config();
const express=require('express'); const path=require('path');
const app=express(); app.use(express.json()); app.use(express.static(path.join(__dirname,'public')));
let pool=null;
if(process.env.DATABASE_URL){ try{ const {Pool}=require('pg'); pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false}}); pool.query('SELECT 1').then(()=>console.log('PostgreSQL connected')).catch(e=>{console.log('DB offline, using browser storage:',e.message);pool=null;}); }catch(e){console.log(e.message)} }
else console.log('No DATABASE_URL - OFFLINE MODE: data saves in phone browser (localStorage)');
const tables=['patients','doctors','appointments','admissions','pharmacy','bills','labs','prescriptions'];
app.get('/api/health',(req,res)=>res.json({ok:true,app:'pateghospital',db:!!pool,mode:pool?'postgresql':'offline-localStorage'}));
app.get('/api/:table',async(req,res)=>{ if(!tables.includes(req.params.table))return res.status(404).json({error:'bad table'}); if(!pool)return res.json([]); try{res.json((await pool.query(`SELECT * FROM ${req.params.table} ORDER BY id DESC`)).rows)}catch(e){res.status(500).json({error:e.message})} });
app.post('/api/:table',async(req,res)=>{ if(!tables.includes(req.params.table))return res.status(404).json({error:'bad table'}); if(!pool)return res.json({ok:true,offline:true,...req.body}); const k=Object.keys(req.body); try{const q=`INSERT INTO ${req.params.table}(${k.join(',')}) VALUES(${k.map((_,i)=>'$'+(i+1)).join(',')}) RETURNING *`; res.json((await pool.query(q,Object.values(req.body))).rows[0])}catch(e){res.status(500).json({error:e.message})} });
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
const PORT=process.env.PORT||3001; app.listen(PORT,()=>console.log(`pateghospital running: http://127.0.0.1:${PORT}`));
