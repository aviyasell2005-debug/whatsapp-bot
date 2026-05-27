const{Client,LocalAuth}=require('whatsapp-web.js');
const qrcode=require('qrcode-terminal');
const fs=require('fs');
const axios=require('axios');
const crypto=require('crypto');
const APP_KEY='535226';
const APP_SECRET='uk06q5aXVPVcHT4DyLxXu7KMT8QCTUQG';
const TRACKING_ID='default';
const SFILE='subscribers.json';
function load(){if(fs.existsSync(SFILE))return JSON.parse(fs.readFileSync(SFILE));return[];}
function save(s){fs.writeFileSync(SFILE,JSON.stringify(s));}
async function getCoupons(){try{const p={app_key:APP_KEY,timestamp:Date.now().toString(),sign_method:'sha256',method:'aliexpress.affiliate.hotproduct.query',tracking_id:TRACKING_ID,page_size:'5'};const sorted=Object.keys(p).sort().map(k=>k+p[k]).join('');p.sign=crypto.createHmac('sha256',APP_SECRET).update(APP_SECRET+sorted+APP_SECRET).digest('hex').toUpperCase();const r=await axios.get('https://api-sg.aliexpress.com/sync',{params:p});const items=r.data?.aliexpress_affiliate_hotproduct_query_response?.result?.products?.product||[];return items.map(i=>({title:i.product_title,link:i.promotion_link||i.product_detail_url,price:i.target_sale_price}));}catch(e){console.log('API error:',e.message);return[];}}
const client=new Client({authStrategy:new LocalAuth()});
client.on('qr',(qr)=>{console.log('סרוק:');qrcode.generate(qr,{small:true});});
client.on('ready',()=>{console.log('הבוט מוכן!');});
client.on('message',async(msg)=>{const s=load();const sender=msg.from;const body=msg.body.trim();
if(body==='הסר'){const i=s.indexOf(sender);if(i>-1){s.splice(i,1);save(s);await msg.reply('הוסרת');}return;}
if(body==='קופון'){const c=await getCoupons();if(c.length>0){await msg.reply('קופון חם!\n\n'+c[0].title+'\n\n'+c[0].link);}else{await msg.reply('אין קופונים כרגע');}return;}
if(!s.includes(sender)){s.push(sender);save(s);await msg.reply('ברוך הבא! נרשמת לקבלת קופונים\n\nלקופון שלח: קופון\nלביטול: הסר');}else{await msg.reply('שלום! לקופון שלח: קופון');}});
client.initialize();
