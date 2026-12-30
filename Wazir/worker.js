import {seed,fields,visible,flags,numeric,dates,media,choices} from './public/model.js'
const uuid=()=>crypto.randomUUID(), enc=s=>new TextEncoder().encode(s)
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}})
function requireThat(ok,msg='Invalid entry',status=400){if(!ok)throw json({error:msg},status)}
async function password(p,id){
 requireThat(typeof p==='string'&&p.length>=10&&p.length<=160,'Use 10–160 characters.')
 const key=await crypto.subtle.importKey('raw',enc(p),'PBKDF2',false,['deriveBits'])
 return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:100000,salt:enc(id)},key,256))))
}
function clean(kind,d){
 let obj={}
 for(let f of fields[kind].split(' ')){
  let k=f.replace('!',''),v=String(d[k]??'').trim()
  requireThat(!f.endsWith('!')||v,'Required field — '+k)
  requireThat(v.length<=5000,'Too long — '+k)
  if(flags.includes(k)){obj[k]=d[k]===true;continue}
  if(!v){obj[k]='';continue}
  if(numeric.includes(k))requireThat(/^\d{1,9}(\.\d{1,2})?$/.test(v)&&(k!=='amount'||Number(v)>0),'Check '+k)
  if(dates.includes(k))requireThat(/^\d{4}-\d\d-\d\d$/.test(v),'Check date')
  if(Object.hasOwn(choices,k))requireThat(choices[k].includes(v),'Check '+k)
  if(['phone','whatsapp'].includes(k))requireThat(/^\d{10}$/.test(v),'Enter a 10 digit phone number')
  if(['link','instagram','facebook',...media].includes(k))requireThat(/^https:\/\/[^\s]+$/i.test(v)||/^\/(media|img)\/[\w.-]+$/.test(v),'Use an HTTPS address or upload a file.')
  obj[k]=v
 }
 return obj
}
async function run(req,e){
 const u=new URL(req.url), route=u.pathname.slice(5),db=e.DB,q=(s,...a)=>db.prepare(s).bind(...a),all=async(s,...a)=>(await q(s,...a).all()).results
 const now=Date.now(),post=req.method==='POST'
 if(u.pathname.startsWith('/media/')){
  const file=await e.FILES.get(u.pathname.slice(1))
  return file?new Response(file.body,{headers:{'Content-Type':file.httpMetadata.contentType,'X-Content-Type-Options':'nosniff','Content-Security-Policy':'sandbox'}}):new Response('Not found',{status:404})
 }
 if(!u.pathname.startsWith('/api/'))return e.ASSETS.fetch(req)
 requireThat(post||req.method==='GET')
 if(post)requireThat(req.headers.get('Origin')===u.origin&&req.headers.get('X-Wazir')==='1','Origin rejected',403)
 const token=req.headers.get('cookie')?.match(/(?:^|; )wz=([\w-]+)/)?.[1]||'-'
 const cookie=(x,seconds)=>({'Set-Cookie':'wz='+x+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+seconds+(u.protocol==='https:'?'; Secure':'')})
 const get=async id=>{let r=await q('SELECT * FROM records WHERE id=?',id).first();return r?{...JSON.parse(r.body),id,kind:r.kind}:seed.find(x=>x.id===id)}
 const save=(kind,id,obj)=>q('INSERT INTO records VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,updated=excluded.updated',id,kind,JSON.stringify(obj),now)
 async function records(where='',...a){
  let m=new Map(seed.map(r=>[r.id,r]))
  for(let r of await all('SELECT * FROM records '+where+' ORDER BY updated',...a))m.set(r.id,{...JSON.parse(r.body),kind:r.kind,id:r.id})
  return [...m.values()].filter(x=>!x.deleted)
 }
 if(route==='site'){
  const list=await records('WHERE kind IN ('+visible.map(()=>'?').join()+')',...visible)
  return json(list.filter(x=>!x.hidden))
 }
 const limited={login:12,register:5,enquiry:10,track:12,visit:120}
 if(Object.hasOwn(limited,route)){
  requireThat(post)
  const key=route+':'+(req.headers.get('CF-Connecting-IP')||'local')+':'+Math.floor(now/600000)
  const {n}=await q('INSERT INTO limits VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n',key,now+600000).first()
  requireThat(n<=limited[route],'Please retry in 10 minutes.',429)
 }
 if(route==='visit'){await q("INSERT INTO visits VALUES(date('now','+330 minutes'),1) ON CONFLICT(day) DO UPDATE SET n=n+1").run();return json({})}
 const upload=route==='upload'
 let d={}
 if(post&&!upload){
  requireThat(Number(req.headers.get('content-length'))<=64000)
  d=await req.json().catch(()=>null);requireThat(d&&typeof d==='object')
 }
 const id=String(d.id||u.searchParams.get('id')||'').trim()
 if(route==='verify'){
  const r=await get(id)
  requireThat(r&&!r.deleted&&!r.revoked&&['students','certificates'].includes(r.kind),'No valid record found.',404)
  let st=r.kind==='students'?r:await get(r.student)
  requireThat(st?.state==='Approved'&&!st.deleted,'Inactive student',404)
  return json({name:st.name,course:st.course,document:r.kind==='students'?'Student ID':r.name,date:r.date||''})
 }
 if(route==='track'){
  let r=await get(id)
  requireThat(r?.kind==='applications'&&!r.deleted&&r.pin&&r.pin===d.pin,'Check ID and PIN.',404)
  return json({service:r.service,status:r.status,requirements:r.requirements,collection:r.collection})
 }
 if(route==='enquiry'){
  let obj=clean('enquiries',{...d,resolved:false})
  await save('enquiries',uuid(),{...obj,created:now}).run();return json({ok:true})
 }
 const email=String(d.email||'').trim().toLowerCase()
 if(route==='register'){
  requireThat(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&email.length<180,'Check your email')
  const sid=uuid(),hash=await password(d.password,sid)
  const student=clean('students',{name:d.name,phone:d.phone,dob:d.dob,address:d.address,course:d.course,state:'Pending'})
  try{await db.batch([q('INSERT INTO users VALUES(?,?,?)',email,sid,hash),save('students',sid,{...student,email,created:now})])}
  catch(err){if(String(err).includes('UNIQUE'))throw json({error:'This email is already registered.'},409);throw err}
  return json({ok:true})
 }
 if(route==='login'){
  let who='owner'
  if(d.owner===true){
   requireThat(e.ADMIN_PASSWORD?.length>=16,'Owner secret not configured.',503)
   const a=await crypto.subtle.digest('SHA-256',enc(String(d.password))),b=await crypto.subtle.digest('SHA-256',enc(e.ADMIN_PASSWORD))
   requireThat(crypto.subtle.timingSafeEqual(a,b),'Invalid login.',401)
  }else{
   const user=await q('SELECT * FROM users WHERE email=?',email).first()
   requireThat(user&&await password(d.password,user.id)===user.hash,'Invalid login.',401)
   who=user.id;const st=await get(who)
   requireThat(st.state==='Approved','Account status — '+st.state,403)
  }
  let key=uuid();await db.batch([q('DELETE FROM sessions WHERE token=?',token),q('INSERT INTO sessions VALUES(?,?,?)',key,who,now+28800000)])
  return json({ok:true},200,cookie(key,28800))
 }
 if(route==='logout'&&post){await q('DELETE FROM sessions WHERE token=?',token).run();return json({},200,cookie('',0))}
 const who=(await q('SELECT who FROM sessions WHERE token=? AND expires>?',token,now).first())?.who
 requireThat(who,'Sign in to continue.',401)
 const owner=who==='owner'
 if(!owner){
  const st=await get(who)
  requireThat(st.state==='Approved','Account inactive',403)
  if(route==='profile'&&post){
   const update=clean('students',{...st,phone:d.phone,address:d.address})
   await q("UPDATE records SET body=json_set(body,'$.phone',?,'$.address',?),updated=? WHERE id=?",update.phone,update.address,now,who).run()
   return json({})
  }
  if(route==='password'&&post){
   const user=await q('SELECT hash FROM users WHERE id=?',who).first()
   requireThat(user&&user.hash===await password(d.current,who),'Incorrect current password')
   await db.batch([q('UPDATE users SET hash=? WHERE id=?',await password(d.password,who),who),q('DELETE FROM sessions WHERE who=? AND token<>?',who,token)])
   return json({})
  }
  requireThat(route==='student','Owner access required.',403)
  delete st.notes
  let list=(await records("WHERE kind IN ('attendance','payments','materials','certificates','batches')")).filter(r=>['attendance','payments','certificates','materials','batches'].includes(r.kind)&&!r.revoked&&(r.student===who||r.kind==='materials'&&(!r.batch||r.batch===st.batch)||r.kind==='batches'&&r.id===st.batch))
  for(let item of list)if(item.kind!=='materials')delete item.notes
  return json({list:[st,...list]})
 }
 if(route==='admin')return json({list:await records(),audit:await all('SELECT * FROM audit ORDER BY at DESC LIMIT 100'),visits:await all('SELECT * FROM visits ORDER BY day DESC LIMIT 90')})
 requireThat(post)
 if(upload){
  const type=req.headers.get('content-type')
  requireThat(['image/jpeg','image/png','image/webp','application/pdf'].includes(type)&&Number(req.headers.get('content-length'))<=5000000,'Use JPG, PNG, WebP or PDF under 5 MB.')
  const bytes=await req.arrayBuffer(),start=new Uint8Array(bytes)
  const match=(offset,str)=>[...str].every((c,i)=>start[offset+i]===c.charCodeAt(0))
  requireThat(type==='image/png'?start[0]===137&&match(1,'PNG'):type==='image/webp'?match(0,'RIFF')&&match(8,'WEBP'):type==='image/jpeg'?start[0]===255&&start[1]===216:match(0,'%PDF-'),'File contents do not match file type.')
  const key='media/'+uuid()
  await e.FILES.put(key,bytes,{httpMetadata:{contentType:type}})
  return json({url:'/'+key})
 }
 if(route==='backup'){await backup(e);return json({ok:true})}
 const old=id?await get(id):null,kind=d.kind
 requireThat(Object.hasOwn(fields,kind)&&(!id||old?.kind===kind&&!old.deleted))
 const key=id||uuid(),jobs=[]
 if(route==='reset'&&kind==='students'&&old?.email){
  await db.batch([q('UPDATE users SET hash=? WHERE id=?',await password(d.password,id),id),q('DELETE FROM sessions WHERE who=?',id),q('INSERT INTO audit VALUES(?,?,?)',now,'Password reset',id)])
  return json({})
 }
 requireThat(route==='save'||route==='delete')
 let obj={}
 if(route==='delete'){
  requireThat(old&&!['students','settings'].includes(kind),'Suspend the account instead.')
  if(kind==='batches')requireThat(!await q("SELECT id FROM records WHERE json_extract(body,'$.batch')=?",id).first(),'Reassign students and materials first.')
  obj={deleted:true}
 }else{
  obj={...clean(kind,d),created:old?.created||now}
  if(kind==='settings'){
   requireThat(key==='site')
   requireThat(obj.opens<obj.closes,'Set opening time before closing time.')
  }
  if(kind==='batches'&&old)requireThat(old.course===obj.course||!await q("SELECT id FROM records WHERE kind='students' AND json_extract(body,'$.batch')=?",id).first(),'Reassign students before changing this batch course.')
  if(kind==='students'&&obj.batch){
   let batch=await get(obj.batch)
   requireThat(batch?.kind==='batches'&&!batch.deleted,'Select a current batch.')
   if(batch.seats&&obj.state==='Approved'){
    const usage=await q("SELECT COUNT(*) AS n FROM records WHERE kind='students' AND id<>? AND json_extract(body,'$.state')='Approved' AND json_extract(body,'$.batch')=?",key,obj.batch).first()
    requireThat(usage.n<Number(batch.seats),'This batch is full.')
   }
  }
  if(kind==='students'){
   if(old?.email)obj.email=old.email
   if(obj.state!=='Approved')jobs.push(q('DELETE FROM sessions WHERE who=?',key))
  }
  if(kind==='applications')obj.pin=old?.pin||uuid().replaceAll('-','').slice(0,10)
  if(obj.student){const st=await get(obj.student);requireThat(st?.kind==='students','Select a student.')}
  if(kind==='attendance')requireThat(!await q("SELECT id FROM records WHERE kind='attendance' AND id<>? AND json_extract(body,'$.student')=? AND json_extract(body,'$.date')=?",key,obj.student,obj.date).first(),'Edit the existing attendance entry for this day.')
 }
 await db.batch([...jobs,save(kind,key,obj),q('INSERT INTO audit VALUES(?,?,?)',now,route+' '+kind,key)])
 return json({id:key,pin:obj.pin})
}
async function backup(e){
 const result={}
 for(let table of ['records','users','visits','audit']) result[table]=(await e.DB.prepare('SELECT * FROM '+table).all()).results
 await e.FILES.put('private/'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(result))
}
export default {
 async fetch(req,e){try{return await run(req,e)}catch(err){if(err instanceof Response)return err;console.error(err.message);return json({error:'Server error. Check database and storage configuration.'},500)}},
 async scheduled(event,e){await backup(e);for(let table of ['sessions','limits'])await e.DB.prepare('DELETE FROM '+table+' WHERE expires<?').bind(Date.now()).run()}
}
