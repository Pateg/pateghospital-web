
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
const USERS={admin:{pin:'1234',role:'Admin'},doctor:{pin:'1111',role:'Doctor'},nurse:{pin:'2222',role:'Nurse'},reception:{pin:'3333',role:'Receptionist'},pharmacy:{pin:'4444',role:'Pharmacist'},accountant:{pin:'5555',role:'Accountant'}};
const modules={patients:['name','age','gender','phone','blood','address','diagnosis'],doctors:['name','specialty','phone'],appointments:['patient','doctor','date','time','reason','status'],admissions:['patient','ward','bed','diagnosis','status'],prescriptions:['patient','doctor','drug','dosage'],pharmacy:['drug','qty','price','expiry'],bills:['patient','item','amount','paid'],labs:['patient','test','result','status']};
let db=JSON.parse(localStorage.getItem('pateghospital2')||localStorage.getItem('pateghospital')||'{}');
Object.keys(modules).forEach(k=>db[k]=db[k]||[]);
if(!db.doctors.length)db.doctors=[{name:'Dr. Sample',specialty:'General Medicine',phone:'08030000000'}];
if(!db.pharmacy.length)db.pharmacy=[{drug:'Paracetamol 500mg',qty:100,price:500,expiry:''},{drug:'Amoxicillin',qty:5,price:2000,expiry:''}];
const save=()=>localStorage.setItem('pateghospital2',JSON.stringify(db));save();
let user=JSON.parse(sessionStorage.getItem('ph_user')||'null'), editIndex=-1, current='dashboard';
const nav=document.getElementById('nav'),view=document.getElementById('view');
function logout(){sessionStorage.removeItem('ph_user');user=null;render()}
function login(){let u=document.getElementById('u').value.trim().toLowerCase(),p=document.getElementById('p').value;
 if(USERS[u]&&USERS[u].pin===p){user={name:u,role:USERS[u].role};sessionStorage.setItem('ph_user',JSON.stringify(user));render()}else alert('Wrong username or PIN')}
function render(){ if(!user){nav.innerHTML='';view.innerHTML=`<div class="card"><h2>Pateg Demo Hospital</h2><p>Hospital Management System — Demo<br><small>Designed by Pateg Web Design</small></p><h3>Login</h3><input id="u" placeholder="username e.g. admin"><input id="p" type="password" inputmode="numeric" placeholder="PIN"><button class="btn" onclick="login()">Login</button>
 <p><b>Demo logins:</b><br>admin / 1234<br>doctor / 1111 &nbsp; nurse / 2222<br>reception / 3333 &nbsp; pharmacy / 4444<br>accountant / 5555</p></div>`;return;}
 nav.innerHTML='';['dashboard',...Object.keys(modules),'wards','reports'].forEach(m=>{let b=document.createElement('button');b.textContent=m[0].toUpperCase()+m.slice(1);b.onclick=()=>{editIndex=-1;show(m)};nav.appendChild(b)});
 show(current);}
function money(n){return '₦'+Number(n||0).toLocaleString()}
function show(m){current=m;
 if(m==='dashboard'){let income=db.bills.filter(b=>String(b.paid).toLowerCase().startsWith('y')||b.paid==1).reduce((s,b)=>s+Number(b.amount||0),0);
  view.innerHTML=`<p>Welcome <b>${user.role}</b> (${user.name})</p><div class="grid">${Object.keys(modules).map(k=>`<div class="card"><div class="big">${db[k].length}</div>${k}</div>`).join('')}
  <div class="card"><div class="big">${money(income)}</div>Paid income</div></div>
  <div class="card"><h3>Install / Backup</h3><p>Chrome ⋮ → Add to Home screen. Works offline.</p><button class="btn" onclick="exportData()">Export Backup</button>
  <input type="file" accept=".json" onchange="importData(event)"></div>`;return;}
 if(m==='wards'){let beds=[];for(let i=1;i<=20;i++){let a=db.admissions.find(x=>x.bed==i&&x.status!=='Discharged');beds.push(`<span class="bed ${a?'occupied':'free'}">Bed ${i}<br><small>${a?a.patient:'Free'}</small></span>`)}
  view.innerHTML=`<div class="card"><h2>Ward / Bed Board</h2>${beds.join('')}</div>`;return;}
 if(m==='reports'){let low=db.pharmacy.filter(x=>Number(x.qty)<=10);let today=new Date().toISOString().slice(0,10);
  view.innerHTML=`<div class="card"><h2>Reports</h2><p>Appointments today: <b>${db.appointments.filter(a=>a.date===today).length}</b></p>
  <p>Total bills: <b>${money(db.bills.reduce((s,b)=>s+Number(b.amount||0),0))}</b></p>
  <p>Unpaid bills: <b>${db.bills.filter(b=>!String(b.paid).toLowerCase().startsWith('y')).length}</b></p>
  <h3>Low drug stock (≤10)</h3>${low.map(x=>`<p>⚠️ ${x.drug} — ${x.qty} left</p>`).join('')||'<p>None</p>'}
  <button class="btn no-print" onclick="window.print()">Print Report</button></div>`;return;}
 let f=modules[m],r=editIndex>=0?db[m][editIndex]:{};
 view.innerHTML=`<div class="card"><h2>${editIndex>=0?'Edit':'Add'} ${m.slice(0,-1)}</h2>
 ${f.map(x=>`<input id="f_${x}" placeholder="${x}" value="${r[x]||''}" type="${x=='date'||x=='expiry'?'date':x=='time'?'time':'text'}">`).join('')}
 <button class="btn" onclick="add('${m}')">${editIndex>=0?'Update':'Save'}</button></div>
 <div class="card"><input placeholder="🔍 Search ${m}..." oninput="filterRows(this.value)"></div>
 <div style="overflow:auto"><table id="tbl"><tr>${f.map(x=>`<th>${x}</th>`).join('')}<th>Action</th></tr>
 ${db[m].map((row,i)=>`<tr>${f.map(x=>`<td>${x=='amount'?money(row[x]):(row[x]||'')}</td>`).join('')}
 <td><button class="small edit" onclick="editRow('${m}',${i})">Edit</button><button class="small del" onclick="del('${m}',${i})">Delete</button>
 ${m=='patients'?`<button class="small" style="background:#7c3aed" onclick="profile(${i})">Profile</button>`:''}
 ${m=='bills'?`<button class="small" style="background:#7c3aed" onclick="receipt(${i})">Receipt</button>`:''}
 ${m=='prescriptions'?`<button class="small" style="background:#7c3aed" onclick="printRx(${i})">Print</button>`:''}
 </td></tr>`).join('')}</table></div>`;}
function filterRows(q){q=q.toLowerCase();document.querySelectorAll('#tbl tr').forEach((tr,i)=>{if(i)tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'})}
function add(m){let o={};modules[m].forEach(x=>o[x]=document.getElementById('f_'+x).value);
 if(!Object.values(o)[0])return alert('Enter first field');
 if(editIndex>=0)db[m][editIndex]=o;else{db[m].unshift(o);fetch('/api/'+m,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).catch(()=>{})}
 editIndex=-1;save();show(m)}
function editRow(m,i){editIndex=i;show(m);window.scrollTo(0,0)}
function del(m,i){if(confirm('Delete this record?')){db[m].splice(i,1);save();show(m)}}
function profile(i){let p=db.patients[i],n=p.name;
 let rel=k=>db[k].filter(x=>(x.patient||'').toLowerCase()===n.toLowerCase());
 view.innerHTML=`<div class="card"><h2>👤 ${n}</h2><p>${p.age||''} yrs • ${p.gender||''} • Blood: ${p.blood||'-'}<br>${p.phone||''}<br>${p.address||''}<br>Diagnosis: ${p.diagnosis||'-'}</p>
 ${['appointments','admissions','prescriptions','labs','bills'].map(k=>`<h3>${k}</h3>${rel(k).map(x=>`<p>${Object.values(x).join(' • ')}</p>`).join('')||'<p>None</p>'}`).join('')}
 <button class="btn no-print" onclick="show('patients')">Back</button> <button class="btn no-print" onclick="window.print()">Print Profile</button></div>`}
function receipt(i){let b=db.bills[i];view.innerHTML=`<div class="card"><h2>🏥 Pateg Demo Hospital Receipt<br><small>Designed by Pateg Web Design</small></h2><p>Patient: <b>${b.patient}</b><br>Item: ${b.item}<br>Amount: <b>${money(b.amount)}</b><br>Paid: ${b.paid}<br>Date: ${new Date().toLocaleString()}</p>
 <button class="btn no-print" onclick="window.print()">Print / Save PDF</button> <button class="btn no-print" onclick="show('bills')">Back</button></div>`}
function printRx(i){let r=db.prescriptions[i];view.innerHTML=`<div class="card"><h2>💊 Prescription</h2><p>Patient: <b>${r.patient}</b><br>Doctor: ${r.doctor}<br>Drug: <b>${r.drug}</b><br>Dosage: ${r.dosage}</p>
 <button class="btn no-print" onclick="window.print()">Print</button> <button class="btn no-print" onclick="show('prescriptions')">Back</button></div>`}
function exportData(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='pateghospital-backup.json';a.click()}
function importData(e){let f=e.target.files[0];f.text().then(t=>{db=JSON.parse(t);save();alert('Backup restored');show('dashboard')})}
fetch('/api/health').then(r=>r.json()).then(d=>document.getElementById('mode').textContent=d.db?'Connected to PostgreSQL':'Offline mode — saving on this phone').catch(()=>{});
render();
