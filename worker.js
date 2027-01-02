// Jaika API — Cloudflare Worker + D1 (binding DB) + Supabase (linked, see supabase-schema.sql).
// Restaurants/menu read from Supabase when its tables exist and have rows; orders are
// mirrored to Supabase best-effort. D1 remains the fallback/source for auth, admin and
// everything else, so Jaika keeps working if Supabase is empty or unreachable.
// Email via Resend if RESEND_API_KEY secret set. Status update: POST /orders/:id/status {status:0-3}
// (if ADMIN_KEY secret set, requires header x-admin-key).
const SEED={"restaurants": [{"id": "pakghar", "name": "Pakghar Assamese Kitchen", "cuisine": "Assamese, Thali", "area": "Christian Basti", "rating": 4.3, "ratings": 187, "time": 28, "dist": 1.2, "cost": 350, "offer": "50% OFF up to \u20b9100", "emo": "\ud83c\udf5b", "color": "#0a7a45", "veg": 0}, {"id": "juti", "name": "Juti Home Kitchen", "cuisine": "Home Food, Assamese", "area": "Ganeshguri", "rating": 4.6, "ratings": 93, "time": 22, "dist": 0.8, "cost": 300, "offer": "Free delivery", "emo": "\ud83c\udfe0", "color": "#f2762e", "veg": 0}, {"id": "momoadda", "name": "Momo Adda", "cuisine": "Momos, Fast Food, Chinese", "area": "Zoo Road", "rating": 4.1, "ratings": 412, "time": 18, "dist": 1.5, "cost": 250, "offer": "Buy 1 Get 1 Free", "emo": "\ud83e\udd5f", "color": "#d63a2f", "veg": 0}, {"id": "sattvik", "name": "Sattvik Pure Veg", "cuisine": "North Indian, Pure Veg", "area": "Paltan Bazaar", "rating": 4.4, "ratings": 268, "time": 25, "dist": 2.1, "cost": 400, "offer": "30% OFF up to \u20b975", "emo": "\ud83e\udd57", "color": "#2e9e4f", "veg": 1}, {"id": "biryanihut", "name": "Biryani Hut", "cuisine": "Biryani, Mughlai, Rolls", "area": "Fancy Bazaar", "rating": 3.9, "ratings": 537, "time": 32, "dist": 2.8, "cost": 450, "offer": "\u20b9100 OFF above \u20b9399", "emo": "\ud83c\udf57", "color": "#8a4b12", "veg": 0}, {"id": "mitha", "name": "Mitha Mukh Sweets & Chai", "cuisine": "Sweets, Snacks, Tea", "area": "Ulubari", "rating": 4.5, "ratings": 76, "time": 15, "dist": 0.6, "cost": 200, "offer": "Free delivery", "emo": "\ud83c\udf6e", "color": "#c2185b", "veg": 1}], "menu": [{"id": "thali", "restaurant_id": "pakghar", "name": "Assamese Veg Thali", "cat": "Thali", "price": 149, "desc": "Rice, dal, sabzi, pitika, pickle and papad.", "emo": "\ud83c\udf5b", "veg": 1, "bestseller": 1, "rating": 4.4}, {"id": "chicken", "restaurant_id": "pakghar", "name": "Chicken Curry Meal", "cat": "Thali", "price": 219, "desc": "Home-style chicken curry with steamed rice.", "emo": "\ud83c\udf57", "veg": 0, "bestseller": 1, "rating": 4.2}, {"id": "fish", "restaurant_id": "pakghar", "name": "Masor Tenga Meal", "cat": "Thali", "price": 249, "desc": "Tangy Assamese fish curry with rice.", "emo": "\ud83d\udc1f", "veg": 0, "bestseller": 0, "rating": 4.1}, {"id": "duck", "restaurant_id": "pakghar", "name": "Duck Curry with Rice", "cat": "Special", "price": 349, "desc": "Slow-cooked duck, Assamese spices.", "emo": "\ud83e\udd86", "veg": 0, "bestseller": 0, "rating": 4.6}, {"id": "khar", "restaurant_id": "juti", "name": "Khar Thali", "cat": "Thali", "price": 129, "desc": "Traditional khar, dal, sabzi and rice.", "emo": "\ud83c\udf5a", "veg": 1, "bestseller": 1, "rating": 4.7}, {"id": "pork", "restaurant_id": "juti", "name": "Pork with Lai Xaak", "cat": "Special", "price": 279, "desc": "Smoked pork with mustard greens.", "emo": "\ud83c\udf56", "veg": 0, "bestseller": 1, "rating": 4.5}, {"id": "aloopitika", "restaurant_id": "juti", "name": "Aloo Pitika Meal", "cat": "Thali", "price": 119, "desc": "Mashed potato pitika, dal and rice.", "emo": "\ud83e\udd54", "veg": 1, "bestseller": 0, "rating": 4.3}, {"id": "pitha", "restaurant_id": "juti", "name": "Pitha Platter", "cat": "Snacks & Sweets", "price": 89, "desc": "Traditional Assamese pitha, fresh made.", "emo": "\ud83c\udf58", "veg": 1, "bestseller": 0, "rating": 4.0}, {"id": "momo", "restaurant_id": "momoadda", "name": "Chicken Momos (8 pc)", "cat": "Momos", "price": 129, "desc": "Steamed momos with spicy chutney.", "emo": "\ud83e\udd5f", "veg": 0, "bestseller": 1, "rating": 4.4}, {"id": "vegmomo", "restaurant_id": "momoadda", "name": "Veg Momos (8 pc)", "cat": "Momos", "price": 99, "desc": "Cabbage-carrot momos, spicy chutney.", "emo": "\ud83e\udd5f", "veg": 1, "bestseller": 0, "rating": 3.9}, {"id": "chow", "restaurant_id": "momoadda", "name": "Veg Chowmein", "cat": "Chinese", "price": 99, "desc": "Wok-tossed noodles with fresh vegetables.", "emo": "\ud83c\udf5c", "veg": 1, "bestseller": 1, "rating": 4.1}, {"id": "hakka", "restaurant_id": "momoadda", "name": "Chicken Hakka Noodles", "cat": "Chinese", "price": 149, "desc": "Smoky wok noodles, chicken strips.", "emo": "\ud83c\udf5d", "veg": 0, "bestseller": 0, "rating": 4.2}, {"id": "paneer", "restaurant_id": "sattvik", "name": "Paneer Butter Masala", "cat": "Main Course", "price": 199, "desc": "Creamy tomato gravy, soft paneer.", "emo": "\ud83e\uddc0", "veg": 1, "bestseller": 1, "rating": 4.5}, {"id": "dalmakhani", "restaurant_id": "sattvik", "name": "Dal Makhani + Naan", "cat": "Main Course", "price": 179, "desc": "Black dal simmered overnight, butter naan.", "emo": "\ud83e\uded3", "veg": 1, "bestseller": 0, "rating": 4.3}, {"id": "vegbiryani", "restaurant_id": "sattvik", "name": "Veg Dum Biryani", "cat": "Biryani", "price": 169, "desc": "Layered basmati, raita and mirchi salan.", "emo": "\ud83c\udf5a", "veg": 1, "bestseller": 1, "rating": 4.0}, {"id": "chole", "restaurant_id": "sattvik", "name": "Chole Bhature", "cat": "Snacks", "price": 129, "desc": "Amritsari chole, fluffy bhature.", "emo": "\ud83c\udf5b", "veg": 1, "bestseller": 0, "rating": 4.2}, {"id": "chbiryani", "restaurant_id": "biryanihut", "name": "Chicken Dum Biryani", "cat": "Biryani", "price": 229, "desc": "Seeraga samba rice, mirchi salan, raita.", "emo": "\ud83c\udf57", "veg": 0, "bestseller": 1, "rating": 4.3}, {"id": "mutbiryani", "restaurant_id": "biryanihut", "name": "Mutton Biryani", "cat": "Biryani", "price": 329, "desc": "Tender mutton layered with basmati.", "emo": "\ud83c\udf56", "veg": 0, "bestseller": 1, "rating": 4.6}, {"id": "roll", "restaurant_id": "biryanihut", "name": "Egg Roll", "cat": "Rolls", "price": 79, "desc": "Flaky paratha, egg, onion and sauce.", "emo": "\ud83c\udf2f", "veg": 0, "bestseller": 0, "rating": 3.8}, {"id": "chroll", "restaurant_id": "biryanihut", "name": "Chicken Kathi Roll", "cat": "Rolls", "price": 139, "desc": "Charred chicken, mint mayo, paratha.", "emo": "\ud83c\udf2f", "veg": 0, "bestseller": 0, "rating": 4.1}, {"id": "doi", "restaurant_id": "mitha", "name": "Mishti Doi", "cat": "Sweets", "price": 69, "desc": "Sweet curd cup, chilled.", "emo": "\ud83c\udf6e", "veg": 1, "bestseller": 1, "rating": 4.6}, {"id": "chai", "restaurant_id": "mitha", "name": "Masala Chai", "cat": "Tea", "price": 39, "desc": "Strong spiced tea, 200 ml.", "emo": "\u2615", "veg": 1, "bestseller": 1, "rating": 4.4}, {"id": "rosogolla", "restaurant_id": "mitha", "name": "Rosogolla (4 pc)", "cat": "Sweets", "price": 89, "desc": "Soft spongy rosogolla.", "emo": "\ud83c\udf61", "veg": 1, "bestseller": 0, "rating": 4.2}, {"id": "singara", "restaurant_id": "mitha", "name": "Singara (2 pc)", "cat": "Snacks", "price": 49, "desc": "Crisp potato singara with chutney.", "emo": "\ud83e\udd5f", "veg": 1, "bestseller": 0, "rating": 3.9}]};
const OFFERS=[
 {code:'JAIKA50',title:'50% OFF up to ₹100',desc:'On orders above ₹199',type:'percent',value:50,cap:100,min:199},
 {code:'FREEDEL',title:'Free delivery',desc:'On orders above ₹149',type:'freedel',value:0,cap:30,min:149},
 {code:'FIRST100',title:'₹100 OFF',desc:'On orders above ₹399',type:'flat',value:100,cap:100,min:399}];
function cors(req){const o=req.headers.get('Origin')||'';const ok=/^https:\/\/(www\.)?sauravhhh\.com$/.test(o)||/^https:\/\/jaika[a-z0-9-]*\.vercel\.app$/.test(o)||o==='https://sauravhhhgithubio.vercel.app'||o.startsWith('http://localhost')||o.startsWith('http://127.0.0.1');
 return {'Access-Control-Allow-Origin':ok?o:'https://sauravhhh.com','Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type,x-admin-key,Authorization','Vary':'Origin'}}
const json=(req,o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json',...cors(req)}});
// Supabase link (publishable key is public-safe; RLS in supabase-schema.sql limits it to
// reading restaurants/menu and inserting orders). Override with SUPABASE_URL /
// SUPABASE_PUBLISHABLE_KEY Worker variables if the project ever changes.
const SUPABASE_URL_DEFAULT='https://kpozgjzqaynoexgisxen.supabase.co';
const SUPABASE_KEY_DEFAULT='sb_publishable_YptMG9pHDd7YIqBpUyWUzg_iRglWI1q';
const sbConf=env=>({url:String(env.SUPABASE_URL||SUPABASE_URL_DEFAULT).replace(/\/+$/,''),
 key:env.SUPABASE_PUBLISHABLE_KEY||env.SUPABASE_ANON_KEY||SUPABASE_KEY_DEFAULT});
async function sb(env,path,opts={}){
 const {url,key}=sbConf(env);
 try{
  const r=await fetch(url+'/rest/v1/'+path,{...opts,headers:{apikey:key,Authorization:'Bearer '+key,
   'Content-Type':'application/json',...(opts.headers||{})}});
  const text=await r.text();let data=null;try{data=text?JSON.parse(text):null}catch(e){}
  return {ok:r.ok,status:r.status,data};
 }catch(e){return {ok:false,status:0,data:null}}
}
const sbBool=v=>v===true?1:v===false?0:(v===null||v===undefined?v:Number(v)||0);
const sbRest=r=>r?{...r,veg:sbBool(r.veg),open:r.open===null||r.open===undefined?1:sbBool(r.open),
 rating:Number(r.rating),dist:Number(r.dist)}:r;
const sbItem=m=>m?{...m,veg:sbBool(m.veg),bestseller:sbBool(m.bestseller),
 available:m.available===null||m.available===undefined?1:sbBool(m.available),rating:Number(m.rating)}:m;
async function sbRestaurants(env){
 const r=await sb(env,'restaurants?select=*&open=eq.true');
 return r.ok&&Array.isArray(r.data)&&r.data.length?r.data.map(sbRest):null;
}
async function sbStatus(env){
 const r=await sb(env,'restaurants?select=id&limit=1');
 return {linked:true,tables:r.ok,httpStatus:r.status,
  database:r.ok?'supabase+d1-fallback':'d1-fallback'};
}
async function sbMirrorOrder(env,o){
 const r=await sb(env,'orders',{method:'POST',
  headers:{Prefer:'return=minimal,resolution=ignore-duplicates'},
  body:JSON.stringify({id:o.id,restaurant_id:o.restaurant_id,items:o.items,name:o.name,
   phone:o.phone,addr:o.addr,pay:o.pay,subtotal:o.subtotal,discount:o.discount,
   delivery:o.delivery,promo:o.promo,total:o.total,status:0,placed_at:o.placedAt})});
 if(r.ok)return 'mirrored';
 if(r.status===404||(r.data&&(r.data.code==='PGRST205'||r.data.code==='42P01')))return 'pending-schema';
 return 'failed-'+r.status;
}
function statusOf(t){const m=(Date.now()-t)/60000;return m<1?0:m<3?1:m<6?2:3}
// Delivery partner pool — auto-assigned (least busy first) when an order goes Out for delivery.
const RIDERS=[
 {id:'rahul',name:'Rahul Das',vehicle:'Bike',rating:4.4},
 {id:'bikash',name:'Bikash Kalita',vehicle:'Scooter',rating:4.2},
 {id:'dipak',name:'Dipak Bora',vehicle:'Bike',rating:4.6},
 {id:'sanjay',name:'Sanjay Nath',vehicle:'Scooter',rating:4.3}];
const guyOf=r=>r&&r.delivery_guy_id?{id:r.delivery_guy_id,name:r.delivery_guy_name,vehicle:r.delivery_guy_vehicle,rating:r.delivery_guy_rating}:null;
async function assignDeliveryGuy(env,orderId){
 const cur=await env.DB.prepare('SELECT delivery_guy_id,delivery_guy_name,delivery_guy_vehicle,delivery_guy_rating FROM orders WHERE id=?').bind(orderId).first();
 if(!cur)return null;
 if(cur.delivery_guy_id)return guyOf(cur);
 const busy=(await env.DB.prepare("SELECT delivery_guy_id,COUNT(*) c FROM orders WHERE status=2 AND delivery_guy_id IS NOT NULL GROUP BY delivery_guy_id").all()).results;
 const load=Object.fromEntries(busy.map(x=>[x.delivery_guy_id,x.c]));
 const seed=[...orderId].reduce((a,c)=>a+c.charCodeAt(0),0);
 const guy=[...RIDERS].sort((a,b)=>((load[a.id]||0)-(load[b.id]||0))||(((seed+RIDERS.indexOf(a))%RIDERS.length)-((seed+RIDERS.indexOf(b))%RIDERS.length)))[0];
 await env.DB.prepare('UPDATE orders SET delivery_guy_id=?,delivery_guy_name=?,delivery_guy_vehicle=?,delivery_guy_rating=? WHERE id=? AND delivery_guy_id IS NULL')
  .bind(guy.id,guy.name,guy.vehicle,guy.rating,orderId).run();
 const after=await env.DB.prepare('SELECT delivery_guy_id,delivery_guy_name,delivery_guy_vehicle,delivery_guy_rating FROM orders WHERE id=?').bind(orderId).first();
 return guyOf(after)||guy;
}
async function ensureDeliveryGuy(env,r){
 const st=(r.status===null||r.status===undefined)?statusOf(r.placed_at):r.status;
 if(st>=2&&!r.delivery_guy_id){const g=await assignDeliveryGuy(env,r.id);
  if(g){r.delivery_guy_id=g.id;r.delivery_guy_name=g.name;r.delivery_guy_vehicle=g.vehicle;r.delivery_guy_rating=g.rating}}
 return r;
}
async function init(env){
 await env.DB.batch([
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS restaurants(id TEXT PRIMARY KEY,name TEXT,cuisine TEXT,area TEXT,rating REAL,ratings INTEGER,time INTEGER,dist REAL,cost INTEGER,offer TEXT,emo TEXT,color TEXT,veg INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS menu_items(id TEXT PRIMARY KEY,restaurant_id TEXT,name TEXT,cat TEXT,price INTEGER,desc TEXT,emo TEXT,veg INTEGER,bestseller INTEGER,rating REAL)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,items TEXT,name TEXT,phone TEXT,addr TEXT,pay TEXT,total INTEGER,placed_at INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY,name TEXT,email TEXT UNIQUE,phone TEXT,pass_hash TEXT,salt TEXT,address TEXT,google_sub TEXT,created_at INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,customer_id TEXT,expires_at INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS oauth_states(state_hash TEXT PRIMARY KEY,verifier TEXT,return_url TEXT,expires_at INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS x_login_codes(code_hash TEXT PRIMARY KEY,customer_id TEXT,expires_at INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS oauth_login_codes(code_hash TEXT PRIMARY KEY,customer_id TEXT,expires_at INTEGER)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS email_otps(email TEXT PRIMARY KEY,code_hash TEXT,expires_at INTEGER,attempts INTEGER DEFAULT 0,created_at INTEGER)`)]);
 for(const c of ['restaurant_id TEXT','status INTEGER','promo TEXT','discount INTEGER DEFAULT 0','delivery INTEGER DEFAULT 0','subtotal INTEGER DEFAULT 0','stars INTEGER','review TEXT','delivery_guy_id TEXT','delivery_guy_name TEXT','delivery_guy_vehicle TEXT','delivery_guy_rating REAL','customer_id TEXT'])
  try{await env.DB.prepare(`ALTER TABLE orders ADD COLUMN ${c}`).run()}catch(e){}
 for(const c of ['x_id TEXT','x_username TEXT','fb_id TEXT','github_id TEXT','github_username TEXT'])
  try{await env.DB.prepare(`ALTER TABLE customers ADD COLUMN ${c}`).run()}catch(e){}
 for(const c of ['link_hash TEXT','link_expires_at INTEGER','name TEXT'])
  try{await env.DB.prepare(`ALTER TABLE email_otps ADD COLUMN ${c}`).run()}catch(e){}
 try{await env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_x_id ON customers(x_id) WHERE x_id IS NOT NULL').run()}catch(e){}
 try{await env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_fb_id ON customers(fb_id) WHERE fb_id IS NOT NULL').run()}catch(e){}
 try{await env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_github_id ON customers(github_id) WHERE github_id IS NOT NULL').run()}catch(e){}
 for(const [t,c] of [['restaurants','open INTEGER DEFAULT 1'],['menu_items','available INTEGER DEFAULT 1']])
  try{await env.DB.prepare(`ALTER TABLE ${t} ADD COLUMN ${c}`).run()}catch(e){}
 const n=await env.DB.prepare('SELECT COUNT(*) c FROM restaurants').first();
 if(!n.c){
  const stmts=[];
  for(const r of SEED.restaurants)stmts.push(env.DB.prepare('INSERT OR IGNORE INTO restaurants(id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)')
   .bind(r.id,r.name,r.cuisine,r.area,r.rating,r.ratings,r.time,r.dist,r.cost,r.offer,r.emo,r.color,r.veg));
  for(const m of SEED.menu)stmts.push(env.DB.prepare('INSERT OR IGNORE INTO menu_items(id,restaurant_id,name,cat,price,desc,emo,veg,bestseller,rating) VALUES(?,?,?,?,?,?,?,?,?,?)')
   .bind(m.id,m.restaurant_id,m.name,m.cat,m.price,m.desc,m.emo,m.veg,m.bestseller,m.rating));
  await env.DB.batch(stmts);
 }
}
async function notifyEmail(env,o,rest,lines){
 if(!env.RESEND_API_KEY)return 'skipped-no-key';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const when=new Date(o.placedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
 const itemRows=String(lines||'').split('\n').filter(Boolean).map(line=>{
  const m=line.match(/^(.*) x (\d+) = Rs\.(\d+)$/);
  const name=m?m[1]:line,qty=m?m[2]:'',amt=m?m[3]:'';
  return `<tr><td style="padding:12px 0;border-bottom:1px solid #f0f0f5"><span style="display:inline-block;background:#e8f8ee;color:#1c7c43;font-size:11px;font-weight:700;padding:2px 7px;border-radius:4px;margin-right:8px">ITEM</span><span style="font-size:15px;color:#1c1c28;font-weight:600">${esc(name)}</span>${qty?`<span style="color:#69697a;font-size:13px"> &times; ${esc(qty)}</span>`:''}</td><td align="right" style="padding:12px 0;border-bottom:1px solid #f0f0f5;font-size:15px;color:#1c1c28;font-weight:600;white-space:nowrap">${amt?'&#8377;'+esc(amt):''}</td></tr>`;
 }).join('');
 const billRow=(label,value,bold,color)=>`<tr><td style="padding:5px 0;font-size:14px;color:${color||'#69697a'};${bold?'font-weight:700;color:#1c1c28;font-size:16px':''}">${label}</td><td align="right" style="padding:5px 0;font-size:14px;color:${color||'#1c1c28'};${bold?'font-weight:800;font-size:17px':''}">${value}</td></tr>`;
 const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(28,28,40,.08)">
<tr><td style="background:#e23744;padding:28px 32px">
 <div style="font-size:30px;font-weight:800;color:#ffffff;letter-spacing:-.5px">Jaika</div>
 <div style="font-size:15px;color:#ffd9dc;margin-top:4px">New order received</div>
</td></tr>
<tr><td style="padding:28px 32px 8px">
 <div style="display:inline-block;background:#e8f8ee;color:#1c7c43;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px">&#10003; ORDER PLACED</div>
 <h1 style="margin:14px 0 6px;font-size:24px;line-height:1.25;color:#1c1c28">Order ${esc(o.id)}</h1>
 <p style="margin:0;font-size:14px;line-height:1.6;color:#69697a">From <strong style="color:#1c1c28">${esc(rest?rest.name:'Jaika')}</strong>${rest&&rest.area?' &middot; '+esc(rest.area):''}<br>${esc(when)} IST</p>
</td></tr>
<tr><td style="padding:18px 32px 4px">
 <div style="font-size:12px;font-weight:800;letter-spacing:1.2px;color:#9c9cae;margin-bottom:4px">ORDER SUMMARY</div>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table>
</td></tr>
<tr><td style="padding:16px 32px 4px">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;border:1px solid #f0f0f5;border-radius:12px;padding:14px 18px">
  ${billRow('Subtotal','&#8377;'+esc(o.subtotal))}
  ${o.discount?billRow('Discount'+(o.promo?' ('+esc(o.promo)+')':''),'-&#8377;'+esc(o.discount),false,'#1c7c43'):''}
  ${billRow('Delivery fee',o.delivery?'&#8377;'+esc(o.delivery):'FREE',false,o.delivery?'':'#1c7c43')}
  <tr><td colspan="2" style="border-top:1px dashed #d9d9e3;padding-top:8px"></td></tr>
  ${billRow('Total to collect','&#8377;'+esc(o.total),true)}
  ${billRow('Payment',esc(o.pay))}
 </table>
</td></tr>
<tr><td style="padding:20px 32px 4px">
 <div style="font-size:12px;font-weight:800;letter-spacing:1.2px;color:#9c9cae;margin-bottom:10px">DELIVER TO</div>
 <div style="font-size:16px;font-weight:700;color:#1c1c28">${esc(o.name)}</div>
 <div style="font-size:14px;line-height:1.65;color:#69697a;margin-top:4px">${esc(o.addr)}</div>
</td></tr>
<tr><td style="padding:24px 32px 30px">
 <a href="https://jaikafood.vercel.app/admin/" style="display:block;text-align:center;background:#e23744;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;padding:15px 24px;border-radius:12px">Open Jaika Admin</a>
 <a href="https://jaikafood.vercel.app/" style="display:block;text-align:center;color:#e23744;font-size:14px;font-weight:700;text-decoration:none;padding:14px 24px 0">Track order ${esc(o.id)} on Jaika</a>
</td></tr>
<tr><td style="background:#1c1c28;padding:22px 32px;text-align:center">
 <div style="font-size:16px;font-weight:800;color:#ffffff">Jaika</div>
 <div style="font-size:12px;line-height:1.7;color:#9c9cae;margin-top:5px">Order food online in Assam<br><a href="https://jaikafood.vercel.app/" style="color:#ffffff;text-decoration:none">jaikafood.vercel.app</a> &middot; by ANEK</div>
</td></tr>
</table>
<div style="font-size:11px;color:#9c9cae;padding:16px 8px 0">This is an automatic order notification from Jaika.</div>
</td></tr></table></body></html>`;
 const text=`New Jaika order ${o.id} from ${rest?rest.name:''}\n\n${lines}\n\nSubtotal: Rs.${o.subtotal}\nDiscount: -Rs.${o.discount}${o.promo?' ('+o.promo+')':''}\nDelivery: Rs.${o.delivery}\nTotal: Rs.${o.total}\nPayment: ${o.pay}\n\nName: ${o.name}\nAddress: ${o.addr}\nTime: ${when} IST\nAdmin: https://jaikafood.vercel.app/admin/`;
 try{const r=await fetch('https://api.resend.com/emails',{method:'POST',
  headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
  body:JSON.stringify({from:env.EMAIL_FROM||'Jaika <jaika@sauravhhh.com>',to:[env.EMAIL_TO||'thesaurabhsaha@gmail.com'],
   subject:`New Jaika order ${o.id} - Rs.${o.total}`,html,text})});
  return r.ok?'sent':'failed-'+r.status}catch(e){return 'failed'}
}
const pubOrder=r=>({id:r.id,restaurant_id:r.restaurant_id,items:JSON.parse(r.items),name:r.name,pay:r.pay,
 subtotal:r.subtotal,discount:r.discount,delivery:r.delivery,promo:r.promo,total:r.total,placedAt:r.placed_at,
 status:(r.status===null||r.status===undefined)?statusOf(r.placed_at):r.status,stars:r.stars,review:r.review,
 delivery_guy:guyOf(r)});

const isAdmin=(req,env)=>!env.ADMIN_KEY||req.headers.get('x-admin-key')===env.ADMIN_KEY;
const slug=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,40)||('id'+Date.now().toString(36));
const num=(v,d=0)=>{const n=parseFloat(v);return isNaN(n)?d:n};
const adminOrder=r=>({...pubOrder(r),phone:r.phone,addr:r.addr,restaurant_name:r.restaurant_name});
const routeOf=r=>{const parts=String(r.addr||'').split(',').map(s=>s.trim()).filter(Boolean);
 if(parts.length>2&&/^india$/i.test(parts[parts.length-1]))parts.pop();
 return {from:r.restaurant_name||'',from_area:r.restaurant_area||'',
  to:parts.slice(-2).join(', ')||'Your address',
  distance_km:(r.restaurant_dist===undefined?null:r.restaurant_dist),
  eta_min:(r.restaurant_time===undefined?null:r.restaurant_time)}};

// Customer sign-in: email + password (PBKDF2) and Google OAuth (set GOOGLE_CLIENT_ID var to enable). Session token stored hashed in D1.
const enc=new TextEncoder();
const toHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const fromHex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
async function sha256hex(str){return toHex(await crypto.subtle.digest('SHA-256',enc.encode(str)))}
async function hashPass(pass,saltHex){
 const key=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:fromHex(saltHex),iterations:100000,hash:'SHA-256'},key,256);
 return toHex(bits)}
const pubUser=c=>({id:c.id,name:c.name,email:c.email||'',phone:c.phone||'',address:c.address||'',google:!!c.google_sub,x:!!c.x_id,xUsername:c.x_username||'',facebook:!!c.fb_id,github:!!c.github_id,githubUsername:c.github_username||''});
async function makeSession(env,customerId){
 const token=toHex(crypto.getRandomValues(new Uint8Array(32)));
 await env.DB.prepare('INSERT INTO sessions(token_hash,customer_id,expires_at) VALUES(?,?,?)')
  .bind(await sha256hex(token),customerId,Date.now()+90*86400000).run();
 return token}
async function authUser(req,env){
 const h=req.headers.get('Authorization')||'';
 if(!h.startsWith('Bearer '))return null;
 const row=await env.DB.prepare('SELECT c.* FROM sessions s JOIN customers c ON c.id=s.customer_id WHERE s.token_hash=? AND s.expires_at>?')
  .bind(await sha256hex(h.slice(7)),Date.now()).first();
 return row||null}

async function sendOtpEmail(env,email,code,link){
 if(!env.RESEND_API_KEY)return false;
 const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(28,28,40,.08)">
<tr><td style="background:#e23744;padding:26px 32px"><div style="font-size:30px;font-weight:800;color:#ffffff">Jaika</div><div style="font-size:15px;color:#ffd9dc;margin-top:4px">Sign-in code</div></td></tr>
<tr><td style="padding:30px 32px 10px;text-align:center">
<p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#69697a">Use this code to sign in to Jaika.</p>
<div style="display:inline-block;background:#fff5f6;border:1.5px dashed #e23744;border-radius:14px;padding:16px 34px;font-size:38px;font-weight:800;letter-spacing:10px;color:#1c1c28">${code}</div>
<p style="margin:20px 0 0;font-size:14px;line-height:1.65;color:#69697a">This code expires in <strong style="color:#1c1c28">5 minutes</strong>.<br>Do not share it with anyone.</p>
<p style="margin:22px 0 0;font-size:14px;color:#69697a">Or sign in with one tap:</p>
<p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#9c9cae">If you did not ask for this code, ignore this email. Your account stays safe.</p>
</td></tr>
<tr><td style="padding:14px 32px 8px"><a href="${link}" style="display:block;text-align:center;background:#e23744;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;padding:15px 24px;border-radius:12px">Sign in to Jaika</a>
<p style="margin:12px 0 0;text-align:center;font-size:12px;line-height:1.6;color:#9c9cae">Sign-in link expires in 15 minutes and works only once.</p></td></tr>
<tr><td style="padding:8px 32px 28px"><a href="https://jaikafood.vercel.app/" style="display:block;text-align:center;color:#e23744;font-size:14px;font-weight:700;text-decoration:none;padding:8px">Open Jaika</a></td></tr>
<tr><td style="background:#1c1c28;padding:20px 32px;text-align:center"><div style="font-size:12px;line-height:1.7;color:#9c9cae">Jaika &middot; Order food online in Assam<br><a href="https://jaikafood.vercel.app/" style="color:#ffffff;text-decoration:none">jaikafood.vercel.app</a> &middot; by ANEK</div></td></tr>
</table></td></tr></table></body></html>`;
 const text=`Your Jaika sign-in code is ${code}\n\nThis code expires in 5 minutes. Do not share it with anyone.\n\nOr sign in with this link (expires in 15 minutes, works only once):\n${link}\n\nIf you did not ask for this code, ignore this email.\n\nJaika - https://jaikafood.vercel.app/`;
 try{const r=await fetch('https://api.resend.com/emails',{method:'POST',
  headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
  body:JSON.stringify({from:env.EMAIL_FROM||'Jaika <jaika@sauravhhh.com>',to:[email],
   subject:'Your Jaika sign-in code',html,text})});
  return r.ok}catch(e){return false}
}
// X OAuth 2.0 authorization code + PKCE. Public client (Native/Single-page app type)
// needs no secret: client_id goes in the token request body. If the X app is a
// confidential Web App, set X_CLIENT_SECRET on the Worker and Basic auth is used.
const X_CLIENT_ID_DEFAULT='dXlVbDhkQjB4emtiYjE1TGcxMWw6MTpjaQ';
const X_REDIRECT_URI='https://jaika-api.saurabhh.workers.dev/auth/x/callback';
// GitHub OAuth app (Jaika). Client ID is public; the client secret must only be
// set as the GITHUB_CLIENT_SECRET secret on this Worker in Cloudflare (never in
// chat or code). Until that secret exists, /health reports github:false and the
// start route sends the user back with a 'not set up yet' message.
const GITHUB_CLIENT_ID_DEFAULT='Ov23liaVWxzTOLzZ7BS5';
const GITHUB_REDIRECT_URI='https://jaika-api.saurabhh.workers.dev/auth/github/callback';
const b64url=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const randStr=n=>b64url(crypto.getRandomValues(new Uint8Array(n)));
function validReturn(v){
 try{const u=new URL(v);
  if(u.protocol==='https:'&&(/^(www\.)?sauravhhh\.com$/.test(u.hostname)||/^jaika[a-z0-9-]*\.vercel\.app$/.test(u.hostname)))return u.origin+u.pathname;
  if(u.protocol==='http:'&&(u.hostname==='localhost'||u.hostname==='127.0.0.1'))return u.origin+u.pathname;
 }catch(e){}
 return 'https://jaikafood.vercel.app/'}
const xRedirect=(ret,params)=>new Response(null,{status:302,headers:{Location:ret+(ret.includes('?')?'&':'?')+new URLSearchParams(params)}});
export default{async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{headers:cors(req)});
 const u=new URL(req.url),p=u.pathname;
 try{
  await init(env);
  if(p==='/health'){let xType='unknown';try{xType=atob((env.X_CLIENT_ID||X_CLIENT_ID_DEFAULT).replace(/-/g,'+').replace(/_/g,'/')).split(':').pop()}catch(e){}
   const supabase=await sbStatus(env);
   return json(req,{ok:true,service:'jaika-api',email:env.RESEND_API_KEY?'configured':'no-key',version:11,admin:true,auth:true,otp:!!env.RESEND_API_KEY,loginLink:!!env.RESEND_API_KEY,google:!!env.GOOGLE_CLIENT_ID,x:true,xPublic:!env.X_CLIENT_SECRET,xClientType:xType,facebook:!!(env.FB_APP_ID&&env.FB_APP_SECRET),github:!!env.GITHUB_CLIENT_SECRET,riders:RIDERS.length,supabase:supabase.linked,supabaseTables:supabase.tables,database:supabase.database})}
  if(p==='/offers')return json(req,{offers:OFFERS});
  if(p==='/restaurants'&&req.method==='GET'){
   const q=(u.searchParams.get('q')||'').toLowerCase(),veg=u.searchParams.get('veg')==='1',
    minR=parseFloat(u.searchParams.get('minRating')||0),sort=u.searchParams.get('sort')||'rating';
   let rows=await sbRestaurants(env);const source=rows?'supabase':'d1';
   if(!rows)rows=(await env.DB.prepare('SELECT * FROM restaurants WHERE COALESCE(open,1)=1').all()).results;
   if(q){let dishRest=null;
    if(source==='supabase'){const sr=await sb(env,'menu_items?select=restaurant_id&name=ilike.'+encodeURIComponent('*'+q+'*'));
     if(sr.ok&&Array.isArray(sr.data))dishRest=new Set(sr.data.map(x=>x.restaurant_id))}
    if(!dishRest)dishRest=new Set((await env.DB.prepare('SELECT restaurant_id FROM menu_items WHERE lower(name) LIKE ?').bind('%'+q+'%').all()).results.map(x=>x.restaurant_id));
    rows=rows.filter(r=>(r.name+' '+r.cuisine+' '+r.area).toLowerCase().includes(q)||dishRest.has(r.id))}
   if(veg)rows=rows.filter(r=>r.veg);
   rows=rows.filter(r=>r.rating>=minR);
   rows.sort((a,b)=>sort==='time'?a.time-b.time:sort==='cost'?a.cost-b.cost:sort==='dist'?a.dist-b.dist:b.rating-a.rating);
   return json(req,{restaurants:rows,source});
  }
  let m=p.match(/^\/restaurants\/([\w-]+)$/);
  if(m&&req.method==='GET'){
   const sr=await sb(env,'restaurants?select=*&id=eq.'+encodeURIComponent(m[1])+'&limit=1');
   if(sr.ok&&Array.isArray(sr.data)&&sr.data.length){
    const sm=await sb(env,'menu_items?select=*&restaurant_id=eq.'+encodeURIComponent(m[1])+'&available=eq.true&order=bestseller.desc,cat.asc,name.asc');
    if(sm.ok&&Array.isArray(sm.data))
     return json(req,{restaurant:sbRest(sr.data[0]),menu:sm.data.map(sbItem),source:'supabase'});
   }
   const r=await env.DB.prepare('SELECT * FROM restaurants WHERE id=?').bind(m[1]).first();
   if(!r)return json(req,{error:'restaurant not found'},404);
   const menu=(await env.DB.prepare('SELECT * FROM menu_items WHERE restaurant_id=? AND COALESCE(available,1)=1 ORDER BY bestseller DESC,cat,name').bind(m[1]).all()).results;
   return json(req,{restaurant:r,menu,source:'d1'});
  }
  if(p==='/menu'&&req.method==='GET'){
   const q=(u.searchParams.get('q')||'').toLowerCase();
   const sr=await sb(env,'menu_items?select=*,restaurants(name)&or='+encodeURIComponent('(name.ilike.*'+q+'*,cat.ilike.*'+q+'*)'));
   if(sr.ok&&Array.isArray(sr.data)&&sr.data.length)
    return json(req,{menu:sr.data.map(x=>({...sbItem(x),restaurant_name:x.restaurants?x.restaurants.name:'',restaurants:undefined})),source:'supabase'});
   const rows=(await env.DB.prepare('SELECT m.*,r.name restaurant_name FROM menu_items m JOIN restaurants r ON r.id=m.restaurant_id WHERE lower(m.name) LIKE ? OR lower(m.cat) LIKE ?').bind('%'+q+'%','%'+q+'%').all()).results;
   return json(req,{menu:rows,source:'d1'});
  }

  if(p==='/auth/signup'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);if(!b)return json(req,{error:'bad json'},400);
   const name=String(b.name||'').trim(),email=String(b.email||'').trim().toLowerCase(),
    phone=String(b.phone||'').trim(),pass=String(b.password||'');
   if(name.length<3)return json(req,{error:'Enter your full name'},400);
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(req,{error:'Enter a valid email address'},400);
   if(phone&&!/^[6-9]\d{9}$/.test(phone))return json(req,{error:'Enter a valid 10-digit mobile number'},400);
   if(pass.length<6)return json(req,{error:'Password must be at least 6 characters'},400);
   const exists=await env.DB.prepare('SELECT id FROM customers WHERE email=?').bind(email).first();
   if(exists)return json(req,{error:'Account already exists. Sign in instead.'},409);
   const salt=toHex(crypto.getRandomValues(new Uint8Array(16)));
   const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
   await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,created_at) VALUES(?,?,?,?,?,?,?,?)')
    .bind(id,name,email,phone||null,await hashPass(pass,salt),salt,String(b.address||'').trim().slice(0,300),Date.now()).run();
   const token=await makeSession(env,id);
   return json(req,{token,user:{id,name,email,phone,address:String(b.address||'').trim(),google:false,x:false,xUsername:'',facebook:false,github:false,githubUsername:''}},201);
  }
  if(p==='/auth/login'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);if(!b)return json(req,{error:'bad json'},400);
   const email=String(b.email||'').trim().toLowerCase(),pass=String(b.password||'');
   const c=await env.DB.prepare('SELECT * FROM customers WHERE email=?').bind(email).first();
   if(!c||!c.pass_hash||await hashPass(pass,c.salt)!==c.pass_hash)
    return json(req,{error:c&&!c.pass_hash&&c.google_sub?'This account uses Google sign-in':c&&!c.pass_hash&&c.fb_id?'This account uses Facebook sign-in':c&&!c.pass_hash&&c.github_id?'This account uses GitHub sign-in':c&&!c.pass_hash?'This account uses email code sign-in':'Wrong email or password'},401);
   const token=await makeSession(env,c.id);
   return json(req,{token,user:pubUser(c)});
  }

  if(p==='/auth/otp/request'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);if(!b)return json(req,{error:'bad json'},400);
   const email=String(b.email||'').trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(req,{error:'Enter a valid email address'},400);
   if(!env.RESEND_API_KEY)return json(req,{error:'Email sign-in is not set up yet'},501);
   const now=Date.now();
   const prev=await env.DB.prepare('SELECT created_at FROM email_otps WHERE email=?').bind(email).first();
   if(prev&&now-prev.created_at<60000){
    const wait=Math.ceil((60000-(now-prev.created_at))/1000);
    return json(req,{error:`Please wait ${wait} seconds before asking for a new code`,retryAfter:wait},429);
   }
   const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
   const linkToken=randStr(32);
   const base=validReturn(String(b.return_url||b.returnUrl||''));
   const link=base+(base.includes('?')?'&':'?')+'login_token='+encodeURIComponent(linkToken);
   await env.DB.prepare('INSERT INTO email_otps(email,code_hash,expires_at,attempts,created_at,link_hash,link_expires_at,name) VALUES(?,?,?,0,?,?,?,?) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0,created_at=excluded.created_at,link_hash=excluded.link_hash,link_expires_at=excluded.link_expires_at,name=excluded.name')
    .bind(email,await sha256hex(email+':'+code),now+5*60000,now,await sha256hex(linkToken),now+15*60000,String(b.name||'').trim().slice(0,80)||null).run();
   const sent=await sendOtpEmail(env,email,code,link);
   if(!sent){await env.DB.prepare('DELETE FROM email_otps WHERE email=?').bind(email).run();
    return json(req,{error:'Could not send the code. Try again.'},502)}
   return json(req,{ok:true,email,expiresIn:300,linkExpiresIn:900});
  }
  if(p==='/auth/otp/verify'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);if(!b)return json(req,{error:'bad json'},400);
   const email=String(b.email||'').trim().toLowerCase(),code=String(b.code||'').trim();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(req,{error:'Enter a valid email address'},400);
   if(!/^\d{6}$/.test(code))return json(req,{error:'Enter the 6-digit code from your email'},400);
   const row=await env.DB.prepare('SELECT * FROM email_otps WHERE email=?').bind(email).first();
   if(!row)return json(req,{error:'No code found. Ask for a new code.'},400);
   if(Date.now()>row.expires_at){
    await env.DB.prepare('DELETE FROM email_otps WHERE email=?').bind(email).run();
    return json(req,{error:'Code expired. Ask for a new code.'},400);
   }
   if(await sha256hex(email+':'+code)!==row.code_hash){
    const attempts=(row.attempts||0)+1;
    if(attempts>=5){await env.DB.prepare('DELETE FROM email_otps WHERE email=?').bind(email).run();
     return json(req,{error:'Too many wrong tries. Ask for a new code.'},429)}
    await env.DB.prepare('UPDATE email_otps SET attempts=? WHERE email=?').bind(attempts,email).run();
    return json(req,{error:'Wrong code. Check your email and try again.'},401);
   }
   await env.DB.prepare('DELETE FROM email_otps WHERE email=?').bind(email).run();
   let c=await env.DB.prepare('SELECT * FROM customers WHERE email=?').bind(email).first();
   if(!c){
    const name=String(b.name||'').trim().slice(0,80)||email.split('@')[0];
    const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
    await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,created_at) VALUES(?,?,?,NULL,NULL,NULL,?,?)')
     .bind(id,name,email,'',Date.now()).run();
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();
   }
   const token=await makeSession(env,c.id);
   return json(req,{token,user:pubUser(c)});
  }

  if(p==='/auth/otp/link'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);if(!b)return json(req,{error:'bad json'},400);
   const token=String(b.token||'').trim();
   if(!token||token.length<20)return json(req,{error:'Sign-in link is invalid. Ask for a new code.'},400);
   const row=await env.DB.prepare('SELECT * FROM email_otps WHERE link_hash=?').bind(await sha256hex(token)).first();
   if(!row)return json(req,{error:'Sign-in link is invalid or already used. Ask for a new code.'},401);
   if(Date.now()>(row.link_expires_at||0)){
    await env.DB.prepare('DELETE FROM email_otps WHERE email=?').bind(row.email).run();
    return json(req,{error:'Sign-in link expired. Ask for a new code.'},400);
   }
   await env.DB.prepare('DELETE FROM email_otps WHERE email=?').bind(row.email).run();
   let c=await env.DB.prepare('SELECT * FROM customers WHERE email=?').bind(row.email).first();
   if(!c){
    const name=(row.name||'').trim().slice(0,80)||row.email.split('@')[0];
    const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
    await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,created_at) VALUES(?,?,?,NULL,NULL,NULL,?,?)')
     .bind(id,name,row.email,'',Date.now()).run();
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();
   }
   const session=await makeSession(env,c.id);
   return json(req,{token:session,user:pubUser(c)});
  }
  // Google OAuth: ready, enabled once GOOGLE_CLIENT_ID var is set on the Worker
  // (same Web Client ID goes into GOOGLE_CLIENT_ID in index.html).
  if(p==='/auth/google'&&req.method==='POST'){
   if(!env.GOOGLE_CLIENT_ID)return json(req,{error:'Google sign-in is not set up yet'},501);
   const b=await req.json().catch(()=>null);
   const cred=String((b&&b.credential)||'');if(!cred)return json(req,{error:'missing Google credential'},400);
   let info=null;
   try{const r=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(cred));
    if(r.ok)info=await r.json()}catch(e){}
   if(!info||info.aud!==env.GOOGLE_CLIENT_ID||!info.email||info.email_verified!=='true')
    return json(req,{error:'Google sign-in could not be verified'},401);
   const email=String(info.email).toLowerCase();
   let c=await env.DB.prepare('SELECT * FROM customers WHERE google_sub=? OR email=?').bind(info.sub,email).first();
   if(!c){
    const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
    await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,google_sub,created_at) VALUES(?,?,?,?,NULL,NULL,?,?,?)')
     .bind(id,String(info.name||email.split('@')[0]).slice(0,80),email,null,'',info.sub,Date.now()).run();
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();
   }else if(!c.google_sub){
    await env.DB.prepare('UPDATE customers SET google_sub=? WHERE id=?').bind(info.sub,c.id).run();c.google_sub=info.sub;
   }
   const token=await makeSession(env,c.id);
   return json(req,{token,user:pubUser(c)});
  }
  // Facebook Login: ready, enabled once FB_APP_ID is set in index.html (auth layer)
  // and FB_APP_ID variable + FB_APP_SECRET secret are set on the Worker.
  // Frontend sends the FB JS SDK access token; Worker verifies it with debug_token
  // (must be valid and issued for this app), then reads id/name/email from Graph.
  if(p==='/auth/facebook'&&req.method==='POST'){
   if(!env.FB_APP_ID||!env.FB_APP_SECRET)return json(req,{error:'Facebook sign-in is not set up yet'},501);
   const b=await req.json().catch(()=>null);
   const accessToken=String((b&&b.accessToken)||'');
   if(!accessToken)return json(req,{error:'missing Facebook access token'},400);
   let dbg=null;
   try{const r=await fetch('https://graph.facebook.com/debug_token?input_token='+encodeURIComponent(accessToken)
     +'&access_token='+encodeURIComponent(env.FB_APP_ID+'|'+env.FB_APP_SECRET));
    if(r.ok)dbg=(await r.json()).data}catch(e){}
   if(!dbg||!dbg.is_valid||String(dbg.app_id)!==String(env.FB_APP_ID)||(dbg.expires_at&&dbg.expires_at*1000<Date.now()))
    return json(req,{error:'Facebook sign-in could not be verified'},401);
   let me=null;
   try{const r=await fetch('https://graph.facebook.com/me?fields=id,name,email&access_token='+encodeURIComponent(accessToken));
    if(r.ok)me=await r.json()}catch(e){}
   if(!me||!me.id||String(me.id)!==String(dbg.user_id))
    return json(req,{error:'Could not read your Facebook profile'},401);
   const email=me.email?String(me.email).toLowerCase():null;
   let c=await env.DB.prepare('SELECT * FROM customers WHERE fb_id=? OR (? IS NOT NULL AND email=?)')
    .bind(String(me.id),email,email).first();
   if(!c){
    const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
    await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,google_sub,x_id,x_username,fb_id,created_at) VALUES(?,?,?,NULL,NULL,NULL,?,NULL,NULL,NULL,?,?)')
     .bind(id,String(me.name||(email?email.split('@')[0]:'Facebook user')).slice(0,80),email,'',String(me.id),Date.now()).run();
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();
   }else if(!c.fb_id){
    await env.DB.prepare('UPDATE customers SET fb_id=? WHERE id=?').bind(String(me.id),c.id).run();c.fb_id=String(me.id);
   }
   const token=await makeSession(env,c.id);
   return json(req,{token,user:pubUser(c)});
  }
  // X sign-in: start -> x.com authorize (PKCE S256) -> callback -> one-time login code -> /auth/x/complete
  if(p==='/auth/x/start'&&req.method==='GET'){
   const ret=validReturn(u.searchParams.get('return')||'');
   const state=randStr(32),verifier=randStr(48);
   const challenge=b64url(await crypto.subtle.digest('SHA-256',enc.encode(verifier)));
   await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at<?').bind(Date.now()).run();
   await env.DB.prepare('INSERT INTO oauth_states(state_hash,verifier,return_url,expires_at) VALUES(?,?,?,?)')
    .bind(await sha256hex(state),verifier,ret,Date.now()+10*60000).run();
   const q=new URLSearchParams({response_type:'code',client_id:env.X_CLIENT_ID||X_CLIENT_ID_DEFAULT,
    redirect_uri:X_REDIRECT_URI,scope:'tweet.read users.read',state,
    code_challenge:challenge,code_challenge_method:'S256'});
   return new Response(null,{status:302,headers:{Location:'https://x.com/i/oauth2/authorize?'+q}});
  }
  if(p==='/auth/x/callback'&&req.method==='GET'){
   const state=u.searchParams.get('state')||'',code=u.searchParams.get('code')||'';
   const row=state?await env.DB.prepare('SELECT * FROM oauth_states WHERE state_hash=? AND expires_at>?')
    .bind(await sha256hex(state),Date.now()).first():null;
   if(row)await env.DB.prepare('DELETE FROM oauth_states WHERE state_hash=?').bind(await sha256hex(state)).run();
   const ret=row?row.return_url:'https://jaikafood.vercel.app/';
   if(u.searchParams.get('error'))return xRedirect(ret,{xerror:'X sign-in was cancelled'});
   if(!row||!code)return xRedirect(ret,{xerror:'X sign-in expired. Try again.'});
   const clientId=env.X_CLIENT_ID||X_CLIENT_ID_DEFAULT;
   const form=new URLSearchParams({grant_type:'authorization_code',code,
    redirect_uri:X_REDIRECT_URI,code_verifier:row.verifier});
   const headers={'Content-Type':'application/x-www-form-urlencoded'};
   if(env.X_CLIENT_SECRET)headers.Authorization='Basic '+btoa(clientId+':'+env.X_CLIENT_SECRET);
   else form.set('client_id',clientId); // public PKCE client, no secret
   let tok=null,tokErr='';
   try{const r=await fetch('https://api.x.com/2/oauth2/token',{method:'POST',headers,body:form});
    tok=await r.json().catch(()=>null);
    if(!r.ok||!tok||!tok.access_token)tokErr=(tok&&(tok.error_description||tok.error))||('X token error '+r.status);
   }catch(e){tokErr='Could not reach X. Try again.'}
   if(tokErr){
    console.log('X token exchange failed:',tokErr);
    return xRedirect(ret,{xerror:'X sign-in could not finish ('+String(tokErr).slice(0,80)+'). Please try again.'});
   }
   let me=null;
   try{const r=await fetch('https://api.x.com/2/users/me?user.fields=username,name,profile_image_url',
     {headers:{Authorization:'Bearer '+tok.access_token}});
    const d=await r.json().catch(()=>null);if(r.ok&&d)me=d.data;
   }catch(e){}
   if(!me||!me.id)return xRedirect(ret,{xerror:'Could not read your X profile. Try again.'});
   let c=await env.DB.prepare('SELECT * FROM customers WHERE x_id=?').bind(String(me.id)).first();
   if(!c){
    const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
    await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,google_sub,x_id,x_username,created_at) VALUES(?,?,NULL,NULL,NULL,NULL,?,NULL,?,?,?)')
     .bind(id,String(me.name||me.username||'X user').slice(0,80),'',String(me.id),String(me.username||''),Date.now()).run();
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();
   }else if(me.username&&c.x_username!==me.username){
    await env.DB.prepare('UPDATE customers SET x_username=? WHERE id=?').bind(String(me.username),c.id).run();
   }
   const loginCode=randStr(32);
   await env.DB.prepare('DELETE FROM x_login_codes WHERE expires_at<?').bind(Date.now()).run();
   await env.DB.prepare('INSERT INTO x_login_codes(code_hash,customer_id,expires_at) VALUES(?,?,?)')
    .bind(await sha256hex(loginCode),c.id,Date.now()+5*60000).run();
   return xRedirect(ret,{xlogin:loginCode});
  }
  if(p==='/auth/x/complete'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);
   const code=String((b&&b.code)||'');if(!code)return json(req,{error:'missing X login code'},400);
   const row=await env.DB.prepare('SELECT * FROM x_login_codes WHERE code_hash=? AND expires_at>?')
    .bind(await sha256hex(code),Date.now()).first();
   if(!row)return json(req,{error:'X sign-in expired. Try again.'},401);
   await env.DB.prepare('DELETE FROM x_login_codes WHERE code_hash=?').bind(await sha256hex(code)).run();
   const c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(row.customer_id).first();
   if(!c)return json(req,{error:'account not found'},404);
   const token=await makeSession(env,c.id);
   return json(req,{token,user:pubUser(c)});
  }

  // GitHub sign-in: start -> github.com authorize -> callback -> one-time login
  // code -> /auth/github/complete. Needs GITHUB_CLIENT_SECRET on the Worker.
  if(p==='/auth/github/start'&&req.method==='GET'){
   const ret=validReturn(u.searchParams.get('return')||'');
   if(!env.GITHUB_CLIENT_SECRET)return xRedirect(ret,{gherror:'GitHub sign-in is not set up yet. Use email or X for now.'});
   const state=randStr(32);
   await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at<?').bind(Date.now()).run();
   await env.DB.prepare('INSERT INTO oauth_states(state_hash,verifier,return_url,expires_at) VALUES(?,?,?,?)')
    .bind(await sha256hex(state),'github',ret,Date.now()+10*60000).run();
   const q=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID||GITHUB_CLIENT_ID_DEFAULT,
    redirect_uri:GITHUB_REDIRECT_URI,scope:'read:user user:email',state,allow_signup:'true'});
   return new Response(null,{status:302,headers:{Location:'https://github.com/login/oauth/authorize?'+q}});
  }
  if(p==='/auth/github/callback'&&req.method==='GET'){
   const state=u.searchParams.get('state')||'',code=u.searchParams.get('code')||'';
   const row=state?await env.DB.prepare('SELECT * FROM oauth_states WHERE state_hash=? AND expires_at>?')
    .bind(await sha256hex(state),Date.now()).first():null;
   if(row)await env.DB.prepare('DELETE FROM oauth_states WHERE state_hash=?').bind(await sha256hex(state)).run();
   const ret=row?row.return_url:'https://jaikafood.vercel.app/';
   if(u.searchParams.get('error'))return xRedirect(ret,{gherror:'GitHub sign-in was cancelled'});
   if(!row||row.verifier!=='github'||!code)return xRedirect(ret,{gherror:'GitHub sign-in expired. Try again.'});
   if(!env.GITHUB_CLIENT_SECRET)return xRedirect(ret,{gherror:'GitHub sign-in is not set up yet. Use email or X for now.'});
   let tok=null,tokErr='';
   try{const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',
     headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json','User-Agent':'Jaika'},
     body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID||GITHUB_CLIENT_ID_DEFAULT,
      client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:GITHUB_REDIRECT_URI})});
    tok=await r.json().catch(()=>null);
    if(!r.ok||!tok||!tok.access_token)tokErr=(tok&&(tok.error_description||tok.error))||('GitHub token error '+r.status);
   }catch(e){tokErr='Could not reach GitHub. Try again.'}
   if(tokErr){
    console.log('GitHub token exchange failed:',tokErr);
    return xRedirect(ret,{gherror:'GitHub sign-in could not finish. Please try again.'});
   }
   const ghHeaders={Authorization:'Bearer '+tok.access_token,Accept:'application/vnd.github+json','User-Agent':'Jaika'};
   let me=null;
   try{const r=await fetch('https://api.github.com/user',{headers:ghHeaders});
    if(r.ok)me=await r.json().catch(()=>null);
   }catch(e){}
   if(!me||!me.id)return xRedirect(ret,{gherror:'Could not read your GitHub profile. Try again.'});
   let email=me.email?String(me.email).toLowerCase():null;
   if(!email){
    try{const r=await fetch('https://api.github.com/user/emails',{headers:ghHeaders});
     const list=r.ok?await r.json().catch(()=>null):null;
     if(Array.isArray(list)){
      const pick=list.find(e=>e.primary&&e.verified)||list.find(e=>e.verified);
      if(pick&&pick.email)email=String(pick.email).toLowerCase();
     }
    }catch(e){}
   }
   let c=await env.DB.prepare('SELECT * FROM customers WHERE github_id=? OR (? IS NOT NULL AND email=?)')
    .bind(String(me.id),email,email).first();
   if(!c){
    const id='cu'+Date.now().toString(36)+toHex(crypto.getRandomValues(new Uint8Array(4)));
    await env.DB.prepare('INSERT INTO customers(id,name,email,phone,pass_hash,salt,address,google_sub,x_id,x_username,fb_id,github_id,github_username,created_at) VALUES(?,?,?,NULL,NULL,NULL,?,NULL,NULL,NULL,NULL,?,?,?)')
     .bind(id,String(me.name||me.login||'GitHub user').slice(0,80),email,'',String(me.id),String(me.login||''),Date.now()).run();
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();
   }else{
    await env.DB.prepare('UPDATE customers SET github_id=?,github_username=? WHERE id=?')
     .bind(String(me.id),String(me.login||c.github_username||''),c.id).run();
    if(email&&!c.email){
     try{await env.DB.prepare('UPDATE customers SET email=? WHERE id=?').bind(email,c.id).run()}catch(e){}
    }
    c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(c.id).first();
   }
   const loginCode=randStr(32);
   await env.DB.prepare('DELETE FROM oauth_login_codes WHERE expires_at<?').bind(Date.now()).run();
   await env.DB.prepare('INSERT INTO oauth_login_codes(code_hash,customer_id,expires_at) VALUES(?,?,?)')
    .bind(await sha256hex(loginCode),c.id,Date.now()+5*60000).run();
   return xRedirect(ret,{ghlogin:loginCode});
  }
  if(p==='/auth/github/complete'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);
   const code=String((b&&b.code)||'');if(!code)return json(req,{error:'missing GitHub login code'},400);
   const row=await env.DB.prepare('SELECT * FROM oauth_login_codes WHERE code_hash=? AND expires_at>?')
    .bind(await sha256hex(code),Date.now()).first();
   if(!row)return json(req,{error:'GitHub sign-in expired. Try again.'},401);
   await env.DB.prepare('DELETE FROM oauth_login_codes WHERE code_hash=?').bind(await sha256hex(code)).run();
   const c=await env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(row.customer_id).first();
   if(!c)return json(req,{error:'account not found'},404);
   const token=await makeSession(env,c.id);
   return json(req,{token,user:pubUser(c)});
  }
  if(p==='/auth/me'&&req.method==='GET'){
   const c=await authUser(req,env);if(!c)return json(req,{error:'not signed in'},401);
   return json(req,{user:pubUser(c)});
  }
  if(p==='/auth/logout'&&req.method==='POST'){
   const h=req.headers.get('Authorization')||'';
   if(h.startsWith('Bearer '))await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256hex(h.slice(7))).run();
   return json(req,{ok:true});
  }
  if(p==='/auth/profile'&&req.method==='POST'){
   const c=await authUser(req,env);if(!c)return json(req,{error:'not signed in'},401);
   const b=await req.json().catch(()=>({}));
   const name=String(b.name||c.name).trim().slice(0,80),address=String(b.address!==undefined?b.address:(c.address||'')).trim().slice(0,300),
    phone=String(b.phone!==undefined?b.phone:(c.phone||'')).trim();
   if(name.length<3)return json(req,{error:'Enter your full name'},400);
   if(phone&&!/^[6-9]\d{9}$/.test(phone))return json(req,{error:'Enter a valid 10-digit mobile number'},400);
   await env.DB.prepare('UPDATE customers SET name=?,address=?,phone=? WHERE id=?').bind(name,address,phone||null,c.id).run();
   return json(req,{user:{id:c.id,name,email:c.email||'',phone,address,google:!!c.google_sub,x:!!c.x_id,xUsername:c.x_username||'',facebook:!!c.fb_id,github:!!c.github_id,githubUsername:c.github_username||''}});
  }
  if(p==='/auth/orders'&&req.method==='GET'){
   const c=await authUser(req,env);if(!c)return json(req,{error:'not signed in'},401);
   const rows=(await env.DB.prepare('SELECT o.*,r.name restaurant_name,r.area restaurant_area,r.dist restaurant_dist,r.time restaurant_time FROM orders o LEFT JOIN restaurants r ON r.id=o.restaurant_id WHERE o.customer_id=? OR o.phone=? ORDER BY o.placed_at DESC LIMIT 20').bind(c.id,c.phone||'').all()).results;
   for(const r of rows)await ensureDeliveryGuy(env,r);
   return json(req,{orders:rows.map(r=>({...pubOrder(r),restaurant_name:r.restaurant_name,route:routeOf(r)}))});
  }
  if(p==='/orders'&&req.method==='POST'){
   const b=await req.json().catch(()=>null);if(!b)return json(req,{error:'bad json'},400);
   const name=String(b.name||'').trim(),phone=String(b.phone||'').trim(),addr=String(b.addr||'').trim(),pay=String(b.pay||'Cash on Delivery');
   if(name.length<3||!/^[6-9]\d{9}$/.test(phone)||addr.length<12)return json(req,{error:'invalid details'},400);
   const rid=String(b.restaurantId||b.restaurant_id||'');
   const rest=await env.DB.prepare('SELECT * FROM restaurants WHERE id=?').bind(rid).first();
   if(!rest)return json(req,{error:'restaurant not found'},400);
   const menu=(await env.DB.prepare('SELECT * FROM menu_items WHERE restaurant_id=? AND COALESCE(available,1)=1').bind(rid).all()).results;
   const byId=Object.fromEntries(menu.map(x=>[x.id,x]));
   const items={};let sub=0;const lines=[];
   for(const[k,v]of Object.entries(b.items||{})){if(!(k in byId))continue;const q=Math.min(50,Math.max(0,parseInt(v)||0));
    if(q){items[k]=q;sub+=byId[k].price*q;lines.push(`${byId[k].name} x ${q} = Rs.${byId[k].price*q}`)}}
   if(!sub)return json(req,{error:'empty cart'},400);
   let discount=0,delivery=sub>=299?0:30,promo=null;
   const code=String(b.promo||'').trim().toUpperCase();
   if(code){const o=OFFERS.find(x=>x.code===code);
    if(!o)return json(req,{error:'invalid promo code'},400);
    if(sub<o.min)return json(req,{error:`${code} needs order above Rs.${o.min}`},400);
    promo=code;
    if(o.type==='percent')discount=Math.min(o.cap,Math.floor(sub*o.value/100));
    else if(o.type==='flat')discount=o.value;
    else if(o.type==='freedel')delivery=0;}
   const total=sub-discount+delivery,id='JK'+Date.now().toString().slice(-6)+Math.floor(Math.random()*90+10),placedAt=Date.now();
   const cust=await authUser(req,env);
   await env.DB.prepare('INSERT INTO orders(id,items,name,phone,addr,pay,total,placed_at,restaurant_id,status,promo,discount,delivery,subtotal,customer_id) VALUES(?,?,?,?,?,?,?,?,?,NULL,?,?,?,?,?)')
    .bind(id,JSON.stringify(items),name,phone,addr,pay,total,placedAt,rid,promo,discount,delivery,sub,cust?cust.id:null).run();
   if(cust)await env.DB.prepare('UPDATE customers SET address=? WHERE id=?').bind(addr,cust.id).run();
   const order={id,restaurant_id:rid,items,name,phone,addr,pay,subtotal:sub,discount,delivery,promo,total,placedAt,status:0};
   const email=await notifyEmail(env,order,rest,lines.join('\n'));
   const supabase=await sbMirrorOrder(env,order); // best-effort mirror; D1 order above is authoritative
   const route=routeOf({addr,restaurant_name:rest.name,restaurant_area:rest.area,restaurant_dist:rest.dist,restaurant_time:rest.time});
   return json(req,{...order,restaurant_name:rest.name,route,delivery_guy:null,email,supabase},201);
  }
  m=p.match(/^\/orders\/((?:KH|JK)\d+)$/i);
  if(m&&req.method==='GET'){
   const r=await env.DB.prepare('SELECT o.*,r.name restaurant_name,r.area restaurant_area,r.dist restaurant_dist,r.time restaurant_time FROM orders o LEFT JOIN restaurants r ON r.id=o.restaurant_id WHERE o.id=?').bind(m[1].toUpperCase()).first();
   if(!r)return json(req,{error:'not found'},404);
   await ensureDeliveryGuy(env,r);
   return json(req,{...pubOrder(r),restaurant_name:r.restaurant_name,route:routeOf(r)});
  }
  m=p.match(/^\/orders\/((?:KH|JK)\d+)\/status$/i);
  if(m&&(req.method==='POST'||req.method==='PATCH')){
   if(env.ADMIN_KEY&&req.headers.get('x-admin-key')!==env.ADMIN_KEY)return json(req,{error:'unauthorized'},401);
   const b=await req.json().catch(()=>({}));const s=parseInt(b.status);
   if(!(s>=0&&s<=3))return json(req,{error:'status must be 0-3'},400);
   const r=await env.DB.prepare('UPDATE orders SET status=? WHERE id=?').bind(s,m[1].toUpperCase()).run();
   if(!r.meta.changes)return json(req,{error:'not found'},404);
   const delivery_guy=s>=2?await assignDeliveryGuy(env,m[1].toUpperCase()):null;
   return json(req,{id:m[1].toUpperCase(),status:s,delivery_guy});
  }
  m=p.match(/^\/orders\/((?:KH|JK)\d+)\/rate$/i);
  if(m&&req.method==='POST'){
   const b=await req.json().catch(()=>({}));const stars=parseInt(b.stars);
   if(!(stars>=1&&stars<=5))return json(req,{error:'stars must be 1-5'},400);
   const r=await env.DB.prepare('UPDATE orders SET stars=?,review=? WHERE id=?').bind(stars,String(b.review||'').slice(0,300),m[1].toUpperCase()).run();
   if(!r.meta.changes)return json(req,{error:'not found'},404);
   return json(req,{id:m[1].toUpperCase(),stars});
  }

  if(p.startsWith('/admin/')){
   if(!isAdmin(req,env))return json(req,{error:'unauthorized - set correct admin key'},401);
   if(p==='/admin/stats'&&req.method==='GET'){
    const day=Date.now()-86400000;
    const t=await env.DB.prepare('SELECT COUNT(*) orders,COALESCE(SUM(total),0) revenue FROM orders WHERE placed_at>?').bind(day).first();
    const live=await env.DB.prepare('SELECT COUNT(*) c FROM orders WHERE COALESCE(status,0)<3 AND placed_at>?').bind(day).first();
    const rc=await env.DB.prepare('SELECT COUNT(*) c FROM restaurants').first();
    const mc=await env.DB.prepare('SELECT COUNT(*) c FROM menu_items').first();
    return json(req,{todayOrders:t.orders,todayRevenue:t.revenue,liveOrders:live.c,restaurants:rc.c,menuItems:mc.c,adminKeySet:!!env.ADMIN_KEY});
   }
   if(p==='/admin/orders'&&req.method==='GET'){
    const st=u.searchParams.get('status'),lim=Math.min(200,Math.max(1,parseInt(u.searchParams.get('limit')||50)));
    let q='SELECT o.*,r.name restaurant_name FROM orders o LEFT JOIN restaurants r ON r.id=o.restaurant_id';
    const binds=[];
    if(st!==null&&st!==''){q+=' WHERE COALESCE(o.status,0)=?';binds.push(parseInt(st))}
    q+=' ORDER BY o.placed_at DESC LIMIT ?';binds.push(lim);
    const rows=(await env.DB.prepare(q).bind(...binds).all()).results;
    for(const r of rows)await ensureDeliveryGuy(env,r);
    // resolve item names
    const menu=(await env.DB.prepare('SELECT id,name,price FROM menu_items').all()).results;
    const byId=Object.fromEntries(menu.map(x=>[x.id,x]));
    return json(req,{orders:rows.map(r=>{const o=adminOrder(r);
      o.itemLines=Object.entries(o.items||{}).map(([k,v])=>({id:k,name:byId[k]?byId[k].name:k,qty:v,price:byId[k]?byId[k].price:0}));
      if(o.status===null||o.status===undefined)o.status=statusOf(r.placed_at);
      return o}),serverTime:Date.now()});
   }
   m=p.match(/^\/admin\/orders\/((?:KH|JK)\d+)\/status$/i);
   if(m&&(req.method==='POST'||req.method==='PATCH')){
    const b=await req.json().catch(()=>({}));const st=parseInt(b.status);
    if(!(st>=0&&st<=3))return json(req,{error:'status must be 0-3'},400);
    const r=await env.DB.prepare('UPDATE orders SET status=? WHERE id=?').bind(st,m[1].toUpperCase()).run();
    if(!r.meta.changes)return json(req,{error:'not found'},404);
    const delivery_guy=st>=2?await assignDeliveryGuy(env,m[1].toUpperCase()):null;
    return json(req,{id:m[1].toUpperCase(),status:st,delivery_guy});
   }
   if(p==='/admin/restaurants'&&req.method==='GET'){
    const rows=(await env.DB.prepare('SELECT r.*,(SELECT COUNT(*) FROM menu_items m WHERE m.restaurant_id=r.id) menu_count FROM restaurants r ORDER BY r.name').all()).results;
    return json(req,{restaurants:rows});
   }
   if(p==='/admin/restaurants'&&req.method==='POST'){
    const b=await req.json().catch(()=>null);if(!b||!String(b.name||'').trim())return json(req,{error:'name required'},400);
    const id=slug(b.id||b.name);
    await env.DB.prepare(`INSERT INTO restaurants(id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,
     rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,
     color=excluded.color,veg=excluded.veg,open=excluded.open`)
     .bind(id,String(b.name).trim(),String(b.cuisine||''),String(b.area||''),num(b.rating,4.5),parseInt(b.ratings)||0,
      parseInt(b.time)||30,num(b.dist,1),parseInt(b.cost)||300,String(b.offer||''),String(b.emo||'🍽️'),
      String(b.color||'#0a7a45'),b.veg?1:0,b.open===0||b.open===false?0:1).run();
    const r=await env.DB.prepare('SELECT * FROM restaurants WHERE id=?').bind(id).first();
    return json(req,{restaurant:r},201);
   }
   m=p.match(/^\/admin\/restaurants\/([\w-]+)$/);
   if(m&&req.method==='DELETE'){
    await env.DB.prepare('DELETE FROM menu_items WHERE restaurant_id=?').bind(m[1]).run();
    const r=await env.DB.prepare('DELETE FROM restaurants WHERE id=?').bind(m[1]).run();
    if(!r.meta.changes)return json(req,{error:'not found'},404);
    return json(req,{deleted:m[1]});
   }
   if(p==='/admin/menu'&&req.method==='GET'){
    const rid=u.searchParams.get('restaurant_id')||'';
    const rows=rid?(await env.DB.prepare('SELECT m.*,r.name restaurant_name FROM menu_items m JOIN restaurants r ON r.id=m.restaurant_id WHERE m.restaurant_id=? ORDER BY m.cat,m.name').bind(rid).all()).results
     :(await env.DB.prepare('SELECT m.*,r.name restaurant_name FROM menu_items m JOIN restaurants r ON r.id=m.restaurant_id ORDER BY r.name,m.cat,m.name').all()).results;
    return json(req,{menu:rows});
   }
   if(p==='/admin/menu'&&req.method==='POST'){
    const b=await req.json().catch(()=>null);
    if(!b||!String(b.name||'').trim()||!b.restaurant_id)return json(req,{error:'name and restaurant_id required'},400);
    const rest=await env.DB.prepare('SELECT id FROM restaurants WHERE id=?').bind(String(b.restaurant_id)).first();
    if(!rest)return json(req,{error:'restaurant not found'},400);
    const price=parseInt(b.price);if(!(price>0))return json(req,{error:'price must be above 0'},400);
    const id=slug(b.id||(b.restaurant_id+'-'+b.name));
    await env.DB.prepare(`INSERT INTO menu_items(id,restaurant_id,name,cat,price,desc,emo,veg,bestseller,rating,available)
     VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET restaurant_id=excluded.restaurant_id,name=excluded.name,
     cat=excluded.cat,price=excluded.price,desc=excluded.desc,emo=excluded.emo,veg=excluded.veg,
     bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available`)
     .bind(id,String(b.restaurant_id),String(b.name).trim(),String(b.cat||'Main Course'),price,String(b.desc||''),
      String(b.emo||'🍽️'),b.veg?1:0,b.bestseller?1:0,num(b.rating,4.5),b.available===0||b.available===false?0:1).run();
    const item=await env.DB.prepare('SELECT * FROM menu_items WHERE id=?').bind(id).first();
    return json(req,{item},201);
   }
   m=p.match(/^\/admin\/menu\/([\w-]+)$/);
   if(m&&req.method==='DELETE'){
    const r=await env.DB.prepare('DELETE FROM menu_items WHERE id=?').bind(m[1]).run();
    if(!r.meta.changes)return json(req,{error:'not found'},404);
    return json(req,{deleted:m[1]});
   }
   return json(req,{error:'admin route not found'},404);
  }
  return json(req,{error:'not found'},404);
 }catch(e){return json(req,{error:'server error'},500)}
}};
