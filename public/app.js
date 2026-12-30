import {translations} from './language.js'
import {seed,settings,choices,fields,flags,numeric,dates,media} from './model.js'

const $=s=>document.querySelector(s),icons=['M4 6h16M4 12h16M4 18h16','M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-5 1A20 20 0 0 1 4 8Q2 3 5 3Z','M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0','M4 12h16m-7-7 7 7-7 7','M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5M22 9v7','M2 9l10-6 10 6ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20','M5 3h10l4 4v14H5ZM9 11h6m-6 5h5','M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6ZM17 11h1','M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0','M2 5h20v14H2ZM10 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 16q3-5 6 0m3-7h5m-5 5h4','M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>';
const page=document.body.dataset.page,app=$('#app'),modal=$('#modal'),args=new URLSearchParams(location.search)
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const path=p=>p==='index'?'/':'/'+p+'.html'
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
let site=[],S=settings,list=[],data={},lang=Number(localStorage.wzLang||0),current='Overview',timer
const rows=(k,a=site)=>a.filter(x=>x.kind===k),by=id=>list.find(x=>x.id===id)
const t=(a,b,c)=>[a,b||a,c||a][lang]||a
const copy=(k,a,b,c)=>{let r=rows('copy').reverse().find(x=>x.key===k);let [hi,hg]=translations[k]||[];return h(r?t(r.english,r.hindi,r.hinglish):t(a,b||hi,c||hg))}
const name=x=>h(t(x.name,x.hindi)),desc=x=>copy(x.id+'.summary',x.summary),price=v=>h(v||t('Enquire now','संपर्क करें','Poochhein'))
const money=v=>'₹'+Number(v).toLocaleString('en-IN',{maximumFractionDigits:2})
const wa=(s='',num=S.whatsapp)=>'https://wa.me/91'+encodeURIComponent(num)+'?text='+encodeURIComponent(s)
const ask=x=>wa(t('Hello Wazir, please share '+(x.kind==='courses'?'fees and batch timings for ':'details and charges for ')+x.name+'.','नमस्ते, '+(x.hindi||x.name)+' की जानकारी और शुल्क बताएं।','Namaste, '+x.name+' ki details aur fees bata dijiye.'))
const link=(url,label,cls='btn')=>`<a class="${cls}" href="${h(url)}">${label}</a>`
const btn=(id,label,cls='minor')=>`<button type="button" class="${cls}" data-act="${id}">${label}</button>`
const photo=(src,alt='')=>`<img class="photo" src="${h(src)}" alt="${h(alt)}" loading="lazy">`
const grid=html=>`<div class="grid">${html}</div>`
const box=html=>`<div class=box>${html}</div>`
const main=html=>`<main><section>${html}</section></main>`
const band=(a,b='Telibagh · Lucknow')=>`<div class=band><div class=wrap><div class=eyebrow>${b}</div><h2>${a}</h2></div></div>`
const navNames={index:t('Home','होम'),services:t('Services','सेवाएं'),forms:t('Latest forms','फ़ॉर्म','Sarkari forms'),courses:t('Courses','कोर्स'),about:t('About','परिचय'),contact:t('Contact','संपर्क'),track:t('Track application','आवेदन देखें','Track karein'),student:t('Student login','छात्र लॉगिन'),faq:t('FAQs','सवाल'),gallery:t('Gallery','गैलरी'),privacy:t('Privacy','गोपनीयता'),terms:t('Terms','शर्तें'),disclaimer:t('Disclaimer','अस्वीकरण')}
const navlink=p=>link(path(p),navNames[p],page===p?'active':'')
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',4800)}
async function api(route,d){
 let f=d instanceof File,r=await fetch('/api/'+route,d?{method:'POST',headers:{'X-Wazir':'1','Content-Type':f?d.type:'application/json'},body:f?d:JSON.stringify(d)}:{})
 let result=await r.json().catch(()=>({error:'Server unavailable'}))
 if(!r.ok||result.error)throw Error(result.error||'Request failed')
 return result
}
const openDialog=html=>{modal.innerHTML=`<div class=flex><b>${h(S.name)}</b>${btn('close','✕')}</div>${html}`;modal.showModal()}
function storeHours(){
 let time=new Date(Date.now()+19800000).toISOString().slice(11,16),open=!S.closed&&S.holiday!==today()&&time>=S.opens&&time<S.closes
 return `<span class="${open?'live':''}">● ${open?t('Open now','अभी खुला है','Abhi khula hai'):t('Closed','अभी बंद है','Abhi band hai')}</span> · ${h(S.opens)} – ${h(S.closes)}`
}
function shell(html){
 app.innerHTML=`<div class=bar><div class="wrap flex"><div id=hours>${storeHours()}</div><div>${navlink('track')}${navlink('student')}</div></div></div>
 <header><div class="wrap flex"><a href="/" class=brand><img src="${h(S.logo||settings.logo)}" alt=""><div>${h(S.name.split(' ')[0].toUpperCase())}<small>${h(S.name.split(' ').slice(1).join(' '))}</small></div></a>
 <nav>${Object.keys(navNames).slice(0,6).map(navlink).join('')}</nav><div class=actions><select id=language aria-label="Language"><option>English</option><option>हिन्दी</option><option>Hinglish</option></select>${link('tel:+91'+S.phone,icon(1)+t('Call us','कॉल करें','Call karein'))}<button id=toggle aria-label="Menu" aria-expanded=false>${icon(0)}</button></div></div></header>
 ${html}<footer><div class="wrap flex"><div><h3>${h(S.name)}</h3><p>${h(S.address)}</p>${link('tel:+91'+S.phone,'+91 '+h(S.phone),'')}${link('mailto:'+S.email,h(S.email),'')}</div><div>${['faq','gallery','track','student'].map(navlink).join('')}<br>${['privacy','terms','disclaimer'].map(navlink).join('')}<br>${social()}</div></div></footer>`
 document.querySelectorAll('footer a,nav a').forEach(a=>{if(a.classList.contains('active'))a.setAttribute('aria-current','page')})
 $('#language').selectedIndex=lang;$('#language').onchange=e=>{localStorage.wzLang=e.target.selectedIndex;location.reload()}
 $('#toggle').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('nav').classList.toggle('show'))
 setInterval(()=>$('#hours')&&($('#hours').innerHTML=storeHours()),60000)
}
const mapUrl=()=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(S.address)
const social=()=>['facebook','instagram'].map(k=>S[k]?link(S[k],k[0].toUpperCase()+k.slice(1)+' ↗',''):'').join('')
const search=()=>`<label class=search>${icon(8)}<input id=search type=search placeholder="${t('Search','खोजें','Dhoondhein')}" aria-label="Search"></label>`
const directory=(k,limit)=>grid(rows(k).slice(0,limit).map((x,i)=>{
 let url=path(k.slice(0,-1))+'?id='+x.id
 return k==='services'?`<a class=tile data-find="${h(x.name+' '+x.hindi)}" href="${url}">${icon([9,9,6,7,10,9,6,6,6,6,6,5,5][i]||5)}${name(x)}<i>↗</i></a>`:
 `<article class=card data-find="${h(x.name+' '+x.summary)}">${photo(x.image||'/img/class.jpg')}<div class=eyebrow>${t('Offline','ऑफलाइन')} · ${h(x.duration||'Telibagh')}</div><h3>${name(x)}</h3><p>${desc(x)}</p><b>${price(x.fee)}</b>${link(url,t('Course details →','कोर्स देखें →','Details dekhein →'),'link')}</article>`
}).join(''))+'<p id=empty hidden>'+t('No matches. Try another search.','कोई परिणाम नहीं मिला।','Kuch nahi mila.')+'</p>'
const questions=()=>rows('faq').map(x=>`<details><summary>${name(x)}</summary><p>${desc(x)}</p></details>`).join('')
const founder=()=>`<section class=wrap id=about><div class=flex><div class=portrait role=img aria-label="Wazir Hashmi"></div><div><div class=eyebrow>${t('Founder','संस्थापक')}</div><h2>Wazir Hashmi</h2><p>${copy('about','Wazir Hashmi runs the centre on the first floor of Apna Bazar. Stop by for help with an application or to discuss which computer course fits your goals.','वज़ीर हाशमी अपना बाज़ार की पहली मंज़िल पर यह केंद्र चलाते हैं। आवेदन या कंप्यूटर कोर्स की जानकारी के लिए मिलें।','Wazir Hashmi Apna Bazar ke first floor par centre chalate hain. Form bharne ya course choose karne mein help chahiye? Centre par miliye.')}</p></div></div></section>`
const live=k=>rows(k).filter(x=>!x.deadline||x.deadline>=today())
function formCards(items){
 return items.map(x=>box(`<div class=eyebrow>${h(x.category)} · ${x.deadline&&x.deadline<today()?t('Closed','बंद'):x.start&&x.start>today()?t('Upcoming','आगामी'):x.deadline?t('Open','खुला'):t('Check availability','जानकारी लें')}</div><h3>${name(x)}</h3><p>${desc(x)}</p><p>${h([x.start,x.deadline].filter(Boolean).join(' – '))}</p><div class=actions>${x.link?link(x.link,t('Official link ↗','आधिकारिक लिंक'),'link'):''}${x.pdf?link(x.pdf,'PDF ↗','link'):''}${link(ask(x),'WhatsApp ↗','minor')}</div>`)).join('')||box(t('No notices posted yet. Contact the centre to check a specific application.','अभी कोई सूचना नहीं है। किसी आवेदन के बारे में केंद्र से पूछें।','Abhi koi notice nahi hai. Centre se contact karein.')+' '+link(wa('Government form enquiry'),'WhatsApp ↗','link'))
}
const gallery=()=>grid(rows('gallery').map(x=>`<article class=card>${photo(x.image,x.name)}${name(x)}</article>`).join('')||['class','forms','desk'].map(x=>photo('/img/'+x+'.jpg')).join(''))
function home(){
 const quick=[[path('services'),5,t('Jan Seva','जन सेवा'),t('PAN & Aadhaar','पैन और आधार')],[path('forms'),6,navNames.forms,t('Dates & notices','तिथियां और सूचना')],[rows('services').find(x=>x.id==='s3')?'/service.html?id=s3':path('services'),7,t('Print & Photo','प्रिंट और फोटो'),t('Lamination too','लैमिनेशन भी','Lamination bhi')],[mapUrl(),2,t('Get directions','रास्ता देखें','Rasta dekhein'),t('Apna Bazar','अपना बाज़ार')]]
 return `<div class=hero><div class=wrap><div class=eyebrow>${icon(2)}${t('Telibagh, Lucknow','तेलीबाग, लखनऊ')}</div><h1>${copy('headline','Digital services.','डिजिटल सेवाएं।')}<br><span>${copy('accent','Computer classes.','कंप्यूटर क्लासेस।')}</span></h1>
 <p>${copy('intro','Get help with government forms, print documents or join a computer course at our Telibagh centre.','सरकारी फ़ॉर्म भरवाएं, दस्तावेज़ प्रिंट कराएं या हमारे तेलीबाग सेंटर में कंप्यूटर सीखें।','Sarkari forms bharwayein, documents print karayein ya hamare Telibagh centre par computer seekhein.')}</p>
 <div class=actions>${link(path('services'),t('Explore services','सेवाएं देखें','Services dekhein')+icon(3))}${link(path('courses'),icon(4)+t('View courses','कोर्स देखें','Courses dekhein'),'btn outline')}</div></div></div>
 <main><div class=quick>${quick.map(([url,i,a,b])=>link(url,icon(i)+'<div>'+a+'<small>'+b+'</small></div>','')).join('')}</div>
 ${live('notices').map(x=>`<div class=msg><b>${name(x)}</b> · ${desc(x)}</div>`).join('')}
 <section><div class=flex><div><div class=eyebrow>${t('Jan Seva Kendra','जन सेवा केंद्र')}</div><h2>${t('How can we help?','आपको क्या चाहिए?','Kaise madad karein?')}</h2></div>${search()}</div>${directory('services')}<br>${link(path('services'),navNames.services+' →','link')}</section></main>
 <div class=pale><section class="wrap split">${photo('/img/class.jpg')}<div><div class=eyebrow>${t('Offline · Telibagh','ऑफलाइन · तेलीबाग')}</div><h2>${t('Computer classes','कंप्यूटर क्लासेस')}</h2>
 ${rows('courses').map(x=>link('/course.html?id='+x.id,name(x)+'<small>'+h(x.duration||'Offline')+' '+icon(3)+'</small>','row flex')).join('')}</div></section></div>
 ${founder()}<div class=pale><section class="wrap split"><div><h2>${navNames.forms}</h2>${formCards(live('forms').slice(0,2))}${link(path('forms'),navNames.forms+' →','link')}</div><div><h2>${navNames.faq}</h2>${questions()}</div></section></div>
 <div class=wrap>${rows('reviews').map(x=>box('“'+desc(x)+'” — '+name(x))).join('')}${rows('gallery').length?gallery():''}<section class=flex><h2>${t('Visit us in Telibagh','तेलीबाग में मिलें','Telibagh mein miliye')}</h2>${link(path('contact'),navNames.contact+icon(3))}</section></div>`
}
const labels={dob:'Date of birth',govtFee:'Government fee',state:'Approval status',total:'Agreed fee (₹)',due:'Next fee due',name:'Name',pdf:'PDF URL',minimum:'Minimum stock',student:'Student',pin:'Private PIN',id:'ID',ref:'Payment reference',current:'Current password',confirm:'Confirm password',closed:'Temporarily closed',holiday:'Closed on this date',copy:'Text translations',key:'Text key',resolved:'Resolved',image:'Image URL'}
const localLabels={name:['नाम','Naam'],phone:['मोबाइल नंबर','Mobile number'],message:['संदेश','Message'],email:['ईमेल','Email'],address:['पता','Pata'],id:['आईडी','ID'],pin:['निजी पिन','Private PIN'],password:['पासवर्ड','Password'],confirm:['पासवर्ड दोबारा','Password dobara'],dob:['जन्मतिथि','Date of birth'],course:['कोर्स','Course'],status:['स्थिति','Status'],service:['सेवा','Service'],requirements:['ज़रूरतें','Requirements'],collection:['प्राप्ति','Collection']}
const label=k=>page!=='admin'&&localLabels[k]?t(labels[k]||k.charAt(0).toUpperCase()+k.slice(1),...localLabels[k]):labels[k]||k.charAt(0).toUpperCase()+k.slice(1)
const options=(a,v)=>'<option value="">—</option>'+a.map(([id,title])=>`<option value="${h(id)}" ${v===id?'selected':''}>${h(title)}</option>`).join('')
function input(f,obj={},kind=''){
 const k=f.replace('!',''),req=f.endsWith('!')?'required':'',v=obj[k]??(k==='date'?today():''),text=h(v)
 let type=dates.includes(k)?'date':numeric.includes(k)?'number':['current','password','confirm','pin'].includes(k)?'password':['phone','whatsapp'].includes(k)?'tel':k==='email'?'email':['opens','closes'].includes(k)?'time':'text'
 let opts=choices[k]?.map(i=>[i,i])
 if(['student','batch'].includes(k))opts=rows(k+'s',list).map(x=>[x.id,x.name+' · '+(x.phone||x.timing||x.course)])
 if(k==='course'&&kind==='register')opts=rows('courses').map(x=>[x.name,x.name])
 let attr='name="'+k+'" '+req
 let ctl=opts?`<select ${attr}>${options(opts,v)}</select>`:flags.includes(k)?`<input type=checkbox ${attr} ${v?'checked':''}>`:['message','summary','syllabus','documents','process','description','notes','english','hindi','hinglish'].includes(k)?`<textarea ${attr} maxlength=5000>${text}</textarea>`:`<input ${attr} type=${type} value="${text}" ${type==='tel'?'pattern="[0-9]{10}" placeholder="10 digits"':type==='password'&&k!=='pin'?'minlength=10 maxlength=160':type==='number'?'min=0 step=0.01':''}>`
 if(media.includes(k)){ctl=ctl.replace(' required','');ctl+=`<input type=file data-upload="${k}" accept="${k==='pdf'?'application/pdf':'image/jpeg,image/png,image/webp'}">`}
 return `<label>${h(label(k))}${req?' *':''}${ctl}</label>`
}
function form(id,keys,title,obj={}){return `<form id="${id}">${keys.split(' ').map(f=>input(f,obj,id)).join('')}<div role=alert class=error></div><button class=btn>${title}</button></form>`}
function publicPage(){
 let title=navNames[page]||label(page),head=band(title)
 if(page==='index')return home()
 if(['services','courses'].includes(page))return head+main(`<div class=flex><p>${page==='services'?t('Choose a service to check what to bring.','ज़रूरी दस्तावेज़ जानने के लिए सेवा चुनें।','Documents ke liye service choose karein.'):t('Offline at Apna Bazar · Enquire on WhatsApp','अपना बाज़ार में ऑफलाइन · WhatsApp पर पूछें','Offline classes · WhatsApp par poochhein')}</p>${search()}</div>`+directory(page))
 if(['service','course'].includes(page)){
  let c=page==='course',x=rows(page+'s').find(i=>i.id===args.get('id'))
  if(x){
   const entries=c?{syllabus:t('Topics to discuss','पाठ्यक्रम की जानकारी'),level:t('Level','स्तर'),duration:t('Duration','अवधि'),eligibility:t('Eligibility','पात्रता'),certificate:t('Certificate','प्रमाण पत्र'),fee:t('Fees','शुल्क')}:{documents:t('What to bring','ज़रूरी दस्तावेज़'),process:t('Process','प्रक्रिया'),govtFee:t('Government fee, if applicable','सरकारी शुल्क, यदि लागू हो'),fee:t('Service charge','सेवा शुल्क'),duration:t('Processing time','समय')}
   return band(name(x),navNames[x.kind])+main(`<div class=split><article><p>${desc(x)}</p>${Object.entries(entries).map(([k,l])=>`<div class=row>${l}<p>${x[k]?copy(x.id+'.'+k,x[k]):price()}</p></div>`).join('')}</article><div>${photo(x.image||(c?'/img/class.jpg':'/img/forms.jpg'))}<div class=msg>${c?t('Offline classes. Confirm the syllabus, next batch, fees and seats before joining.','प्रवेश से पहले पाठ्यक्रम, समय, सीट और फीस की पुष्टि करें।','Admission se pehle syllabus, timing, seats aur fees confirm karein.'):t('Confirm requirements before visiting. Do not send identity documents or OTPs on WhatsApp.','पहले जानकारी लें। WhatsApp पर दस्तावेज़ या OTP न भेजें।','Pehle confirm karein. WhatsApp par ID ya OTP na bhejein.')}</div>${link(ask(x),'WhatsApp · '+t('Enquire now','पूछें','Poochhein')+' ↗')}</div></div><br>${questions()}`)
  }
 }
 if(page==='about')return head+founder()+main(`<div class=split>${photo('/img/forms.jpg')}<div><h2>${t('Before you visit','आने से पहले','Aane se pehle')}</h2><p>${copy('visit','Bring the official notice or instructions for your form. For classes, tell us which skills you want to practise and what times you can attend.','फ़ॉर्म की सूचना साथ लाएं। कोर्स के लिए अपनी रुचि और सुविधाजनक समय बताएं।','Form ka notice saath laayein. Classes ke liye apni timing aur interest batayein.')}</p><br>${link(path('contact'),navNames.contact)}</div></div>`)
 if(page==='contact')return head+main(`<div class=split><div class=address><div>${storeHours()}</div><h2>${t('Find us in Telibagh','तेलीबाग में मिलें','Telibagh mein miliye')}</h2><p>${h(S.address)}</p>${link(mapUrl(),icon(2)+t('Get directions','रास्ता देखें','Rasta dekhein'))}${link('tel:+91'+S.phone,icon(1)+' +91 '+h(S.phone),'')}${link('mailto:'+S.email,h(S.email),'')}${link(wa(),'WhatsApp ↗','')}${social()}</div><div><h2>${t('Ask the centre','सवाल भेजें','Sawal poochhein')}</h2><p>${t('No identity numbers, passwords or OTPs.','पहचान संख्या, पासवर्ड या OTP न लिखें।','ID number, password ya OTP na likhein.')}</p><br>${form('enquiry','name! phone! message!',t('Send enquiry','भेजें','Bhejein'))}</div></div>`)
 if(page==='gallery')return head+main((rows('gallery').length?'':'<p>'+t('Illustrative photographs from Unsplash','Unsplash से उदाहरण चित्र','Unsplash ki illustrative photos')+'</p>')+gallery())
 if(page==='forms')return head+main(formCards(rows('forms')))
 if(page==='faq')return head+main(questions())
 if(page==='track')return head+main(box('<p>'+t('Internal centre status only','यह केंद्र की आंतरिक स्थिति है।','Sirf centre ka internal status')+'</p>'+form('track','id! pin!',t('Check status','स्थिति देखें','Status dekhein'))+'<div id=result></div>'))
 if(page==='verify')return head+main(form('verify','id!',t('Verify','जाँचें'),{id:args.get('id')})+'<div id=result></div>')
 if(page==='register')return head+main(box('<p>'+t('For offline students · Owner approval required. Use a unique password with at least 10 characters.','ऑफलाइन छात्रों के लिए। स्वीकृति ज़रूरी है। कम से कम 10 अक्षरों का अलग पासवर्ड चुनें।','Offline students ke liye. Approval zaroori hai. Kam se kam 10 characters ka unique password rakhein.')+'</p>'+form('register','name! phone! email! dob address course! password! confirm!',t('Request account','खाता अनुरोध भेजें'))+navlink('student')))
 const policy={privacy:'We use contact details to respond to enquiries and student details to manage classes, attendance and fee records. Login uses a session cookie. Language preferences are stored in your browser. QR verification reveals the name, course and document status to anyone with the code. Contact the centre for corrections or deletion requests. WhatsApp, Maps and social sites have independent privacy terms.',terms:'Enquiries do not reserve seats. Confirm dates, charges, payment and cancellation conditions with the centre before admission. Keep account credentials and tracking PINs private.',disclaimer:'Wazir is a private assistance centre. Government departments decide eligibility, fees and outcomes. Check official notices before applying. The centre cannot guarantee approval, placement or certification.'}
 if(policy[page])return head+main('<p>'+copy(page,policy[page])+'</p><br>'+navlink('contact'))
 return band('404')+main(link('/',navNames.index))
}
const groups={'Centre':['Overview','enquiries','customers','applications','payments','expenses','stock'],'Institute':['students','batches','attendance','materials','certificates'],'Employees':['employees','shifts','payroll'],'Website':['settings','copy','services','courses','forms','notices','gallery','faq','reviews'],'Reports':['Accounts','Activity']}
const names={settings:'Business settings',payments:'Payments & bills',students:'Student accounts',forms:'Latest forms',copy:'Content editor',stock:'Inventory',shifts:'Staff attendance',payroll:'Salary payments',faq:'FAQs'}
const title=k=>names[k]||label(k)
const sum=a=>a.reduce((s,x)=>s+Math.round(Number(x.amount)*100),0)/100
const records=k=>rows(k,list).reverse()
const paid=id=>sum(records('payments').filter(p=>p.student===id))
const due=st=>Math.max(0,Math.round((Number(st.total)-paid(st.id))*100)/100)
const metric=(label,value)=>`<div class=card><span class=sub>${h(label)}</span><span class=metric>${h(value)}</span></div>`
function report(month){
 let sales=records('payments'),costs=[...records('expenses'),...records('payroll')],pick=a=>a.filter(x=>x.date.startsWith(month)),income=sum(pick(sales)),expenses=sum(pick(costs))
 return grid(metric('Income',money(income))+metric('Expenses incl. salaries',money(expenses))+metric('Net cash flow',money(income-expenses)))+box('<h3>Income · last seven days</h3>'+chart(Array.from({length:7},(_,i)=>{let day=new Date(Date.parse(today())-86400000*(6-i)).toISOString().slice(0,10);return [day.slice(5),sum(sales.filter(r=>r.date===day))]})))
}
function chart(vals){
 const max=Math.max(1,...vals.map(x=>x[1]))
 return '<div class=chart>'+vals.map(([k,v])=>`<div>${h(v)}<span style="height:${2+90*v/max}px"></span>${h(k)}</div>`).join('')+'</div>'
}
function overview(){
 const students=records('students'),stock=records('stock').filter(i=>+i.quantity<=+i.minimum),pending=students.filter(i=>i.state==='Pending')
 return grid(metric('Today’s income',money(sum(records('payments').filter(x=>x.date===today()))))+metric('Active students',students.filter(i=>i.state==='Approved').length)+metric('Outstanding fees',money(students.reduce((a,x)=>a+due(x),0)))+metric('Open applications',records('applications').filter(i=>!['Completed','Cancelled'].includes(i.status)).length)+metric('Customers',records('customers').length)+metric('Unread enquiries',records('enquiries').filter(i=>!i.resolved).length))+
 box('<div class=actions>'+btn('go:students',pending.length+' pending accounts')+btn('go:stock',stock.length+' low stock')+btn('new:payments','+ Record payment')+'</div>'+stock.map(i=>'<p>'+h(i.name)+' · '+h(i.quantity)+' left</p>').join(''))+
 '<h3>This month · '+today().slice(0,7)+'</h3>'+report(today().slice(0,7))+box('<h3>Page views · public pages</h3>'+chart(data.visits.slice(0,7).reverse().map(x=>[x.day.slice(5),x.n])))+box('<h3>Recent payments</h3>'+table(records('payments').slice(0,6),['date','name','item','amount']))
}
function value(x,k){
 let v=x[k]
 if(k==='balance')return x.total?money(due(x)):'Fee unset'
 if(k==='paid')return money(paid(x.id))
 if(k==='batch'||k==='student')return by(v)?.name||v||'—'
 if(k==='created'||k==='at')return v?new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}):''
 if(typeof v==='boolean')return v?'Yes':'No'
 return String(v??'')
}
const columns={students:['name','phone','course','state','paid','balance','due'],applications:['name','service','status','phone'],attendance:['student','date','presence'],payments:['date','name','item','amount','mode'],settings:['name','phone','email'],enquiries:['created','name','phone','message','resolved'],stock:['name','quantity','minimum','unit'],certificates:['student','name','date','revoked'],batches:['name','course','timing','seats'],materials:['name','batch','notes'],courses:['name','duration','fee','hidden'],services:['name','fee','hidden'],forms:['name','deadline','hidden'],copy:['key','english']}
function controls(r){
 const k=r.kind,b=(a,l)=>btn(a+':'+r.id,l)
 let html=b('edit','Edit')
 if(k==='students'){
  if(r.state==='Pending')html=b('edit','Review & approve')
  html+=b('collect','Fee')+b('roll','Attendance')
  if(r.state==='Approved')html+=b('print','ID card')
  if(r.email)html+=b('reset','Reset password')
  if(due(r))html+=link(wa('Hello '+r.name+', your pending course fee is '+money(due(r))+(r.due?' due '+r.due:'')+'. Please contact Wazir.',r.phone),'WhatsApp reminder','minor')
 }else{
  if(['applications','payments','certificates'].includes(k))html+=b('print',k==='applications'?'Tracking slip':'Print')
  if(k!=='settings')html+=btn('del:'+r.id,'Delete','minor danger')
 }
 if(['customers','applications'].includes(k))html+=b('bill','New bill');if(k==='enquiries')html+=link(wa('Hello '+r.name+', regarding your enquiry at Wazir…',r.phone),'WhatsApp','minor')
 return '<div class=actions>'+html+'</div>'
}
function table(a,cols,actions=false){
 if(!a.length)return '<p>No records yet.</p>'
 return `<div class=scroll><table><thead><tr>${cols.map(k=>'<th>'+h(label(k))+'</th>').join('')}${actions?'<th>Actions</th>':''}</tr></thead><tbody>${a.map(x=>'<tr>'+cols.map(k=>'<td>'+h(value(x,k))+'</td>').join('')+(actions?'<td>'+controls(x)+'</td>':'')+'</tr>').join('')}</tbody></table></div>`
}
let view=[],cols=[],month=today().slice(0,7),editing={}
function admin(){
 document.body.className='portal'+(localStorage.wzDark==='1'?' dark':'')
 let inner='',k=current
 if(k==='Overview')inner=overview()
 else if(k==='Accounts'){
  view=[...records('payments'),...records('expenses'),...records('payroll')].filter(x=>x.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date))
  cols=['date','kind','name','item','mode','amount']
  inner=`<input class=filter id=month type=month value="${month}">${report(month)}`
 }else if(k==='Activity'){view=data.audit;cols=['at','action','ref']}
 else{
  view=records(k);cols=columns[k]||fields[k].replaceAll('!','').split(' ').slice(0,5)
  const help={students:'Review requests with Edit, check identity in person, set Approved and assign a batch and total fee. Manual records have no login. For login, use the student registration form first.',payments:'Link a student for fee installments. Enter only money received. Use separate expense entries for any costs.',settings:'Use 10-digit Indian phone numbers. Upload a standalone portrait to replace the original poster crop.',copy:'Keys include headline, accent, intro, about, visit, privacy, terms, disclaimer. For a specific record use its ID followed by .summary, .documents or .syllabus. Edit existing keys instead of duplicating.',materials:'Links are visible in the assigned dashboard. Uploaded files have shareable URLs. Use only non-confidential teaching materials.',applications:'Save to issue a private tracking PIN. Print the tracking slip for the customer. Never store Aadhaar or banking credentials.',stock:'Update quantities after use. Low stock appears in Overview.',gallery:'Publish only photos you have permission to use.',courses:'Enter fees with currency and duration with units. Blank fields show an enquiry option.'}
  inner=(help[k]?'<p class=quiet>'+help[k]+'</p>':'')+`<div class=actions>${k==='settings'?'':btn('new:'+k,'+ Add record','btn')}${btn('export','Export CSV')}</div><br><input class=filter id=filter placeholder="Search records" aria-label="Search records">`
 }
 if(k!=='Overview')inner+=box('<div id=table>'+table(view,cols,!!fields[k])+'</div>')
 app.innerHTML=`<div class=desk><aside>${Object.entries(groups).map(([group,ks])=>'<small>'+group+'</small>'+ks.map(a=>btn('go:'+a,title(a),a===k?'active':'')).join('')).join('')}</aside>
 <div class=workspace><div class=flex><div class=eyebrow>Wazir · Owner</div><div class=actions>${link('/','Website ↗','minor')}${btn('theme','Light / Dark')}${btn('backup','Back up')}${btn('logout','Sign out')}</div></div><br><div class=flex><h2>${title(k)}</h2><div class=actions>${['Accounts','Activity'].includes(k)?btn('export','CSV'):''}${btn('report','Print / PDF')}</div></div>${inner}</div></div>`
 $('.desk aside .active').scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
 if($('#filter'))$('#filter').oninput=e=>{view=records(k).filter(x=>[...Object.values(x),...cols.map(c=>value(x,c))].join(' ').toLowerCase().includes(e.target.value.toLowerCase()));$('#table').innerHTML=table(view,cols,true)}
 if($('#month'))$('#month').onchange=e=>{month=e.target.value;admin()}
}
function editor(kind,r={}){
 editing={kind,id:r.id||''}
 let keys=fields[kind]
 if(kind==='students'&&!r.state)r.state='Approved'
 if(kind==='payments'&&!r.mode)r.mode='Cash'
 openDialog('<h2>'+title(kind)+'</h2>'+(r.id?'<p class=sub>'+h(r.id)+' '+h(r.email)+'</p>':'')+(r.pin?'<p>Tracking PIN · '+h(r.pin)+'</p>':'')+form('save',keys,'Save changes',r))
}
function exportCSV(){
 const keys=[...new Set([...cols,...view.flatMap(v=>Object.keys(v))])].filter(k=>k!=='pin')
 const quote=v=>'"'+String(v).replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 let csv=[keys.map(label),...view.map(x=>keys.map(k=>value(x,k)))].map(a=>a.map(quote).join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=current+'-'+today()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function printDoc(r){
 if(r.revoked)throw Error('This document has been revoked.');let student=r.kind==='students',cert=r.kind==='certificates',pay=r.kind==='payments',st=student?r:by(r.student)
 let qr=student||cert?await QRCode.toDataURL(location.origin+'/verify.html?id='+r.id):''
 let doc=student?'Student ID':cert?'Certificate':pay?'Payment receipt':'Application tracking slip'
 let details=student||cert?`<h2>${h(st?.name)}</h2><p>${h(st?.course)} · ${h(by(st?.batch)?.name)}</p>${cert?'<h3>'+h(r.name)+'</h3>':''}<img class=qr src="${qr}" alt="Verification QR"><p>Scan to verify · ${h(r.date)}</p>`:pay?`<h3>Received from ${h(r.name)}</h3><p>${h(r.item)} · ${h(r.date)} · ${h(r.mode)} ${h(r.ref)}</p><h2>${money(r.amount)}</h2>${st?.total?'<p>Current outstanding balance · '+money(due(st))+'</p>':''}`:`<h3>${h(r.name)} · ${h(r.service)}</h3><p>${h(r.status)} · ${h(r.requirements)}</p><h3>PIN · ${h(r.pin)}</h3><p>${location.origin}/track.html · Keep this PIN private.</p>`
 const out=document.createElement('div');out.className='printpage receipt';out.innerHTML=`<img src="${h(S.logo)}"><h2>${h(S.name)}</h2><p>${h(S.address)} · ${h(S.phone)}</p><hr><h3>${doc}</h3><p>ID · ${r.id}</p>${details}<br><hr><p>Authorised signature</p>`
 document.body.append(out);await Promise.all([...out.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})))
 document.body.classList.add('printing');window.onafterprint=()=>{out.remove();document.body.classList.remove('printing');window.onafterprint=null};window.print()
}
function student(){
 let st=records('students')[0],batch=by(st.batch),att=records('attendance'),present=att.filter(x=>x.presence==='Present').length
 const docs=(k,title)=>box('<h3>'+title+'</h3>'+(records(k).map(x=>`<div class="row flex"><span>${h(x.name)} ${h(x.item)} ${h(x.date)} ${x.amount?money(x.amount):''}</span>${btn('print:'+x.id,'Print / PDF')}</div>`).join('')||'<p>None yet.</p>'))
 shell(main(`<div class=flex><h2>${h(st.name)}</h2><div class=actions>${btn('print:'+st.id,'Student ID')}${btn('profile','Profile')+btn('password','Password')}${btn('logout','Sign out')}</div></div>
 <p>${h(st.course)} · ${h(batch?.name||'Batch pending')} ${h(batch?.timing)} · ${h(st.email)} · ${h(st.phone)}</p>
 ${grid(metric('Attendance',att.length?Math.round(100*present/att.length)+'%':'—')+metric('Fees paid',money(paid(st.id)))+metric('Balance',st.total?money(due(st)):'Ask centre'))}
 <p>Agreed fee · ${st.total?money(st.total):'—'} · Next due · ${h(st.due||'—')}</p>${live('notices').map(x=>box(name(x)+' · '+desc(x))).join('')}
 ${docs('payments','Installments & receipts')}${docs('certificates','Certificates')}${box('<h3>Attendance</h3>'+table(att,['date','presence']))}
 ${box('<h3>Study materials</h3>'+records('materials').map(r=>'<h3>'+h(r.name)+'</h3><p>'+h(r.notes)+'</p> '+[r.pdf,r.link].filter(Boolean).map((l,i)=>link(l,'Resource '+(i+1)+' ↗','link')).join(' · ')).join(''))}
 ${link(wa('I want to update my student profile.'),'Request profile correction','link')}`))
}
async function portal(){
 try{data=await api(page);list=data.list;page==='admin'?admin():student()}
 catch(err){
 let owner=page==='admin'
 shell(main(`<div class="auth box"><h2>${owner?'Owner login':navNames.student}</h2>${form('login',owner?'password!':'email! password!',t('Sign in','लॉगिन','Login'))}${owner?'':link(path('register'),t('Request student account','छात्र खाता बनाएं'),'link')+'<p>Approval required. Visit the centre for password recovery.</p>'}${err.message==='Sign in to continue.'?'':btn('logout','Switch account')}</div>`))
 }
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-act]');if(!b)return
 let [a,id]=b.dataset.act.split(':'),r=by(id)
 try{
 switch(a){
 case 'close':modal.close();break
 case 'logout':await api('logout',{});location.reload();break
 case 'go':current=id;admin();break
 case 'theme':localStorage.wzDark=localStorage.wzDark==='1'?'0':'1';admin();break
 case 'backup':b.disabled=true;await api('backup',{});toast('Backup saved in private R2 storage.');break
 case 'edit':editor(r.kind,{...r});break
 case 'new':editor(id);break
 case 'roll':editor('attendance',{student:id,presence:'Present'});break
 case 'bill':editor('payments',{name:r.name,phone:r.phone,item:r.service||'',ref:r.id});break
 case 'collect':editor('payments',{student:id,name:r.name,phone:r.phone,item:r.course,amount:due(r)||''});break
 case 'del':if(confirm('Delete this record? This changes current reports.')){await api('delete',{id,kind:r.kind});await portal()}break
 case 'reset':editing={id,kind:'students'};openDialog('<p>Verify identity in person before resetting.</p>'+form('reset','password! confirm!','Reset student password'));break
 case 'profile':openDialog('<h3>Update contact details</h3>'+form('profile','phone! address','Save',records('students')[0]));break
 case 'password':openDialog(form('password','current! password! confirm!','Change password'));break
 case 'export':exportCSV();break
 case 'report':window.print();break
 case 'print':await printDoc(r);break
 }
 }catch(err){toast(err.message)}finally{b.disabled=false}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 let f=e.target,route=f.id,b=f.querySelector('button'),error=f.querySelector('.error')
 if(b.disabled)return
 b.disabled=true;error.textContent=''
 try{
 let d=Object.fromEntries(new FormData(f))
 if(d.confirm!==undefined&&d.confirm!==d.password)throw Error('Passwords do not match')
 if(route==='login')d.owner=page==='admin'
 if(['save','reset'].includes(route))Object.assign(d,editing)
 for(let c of f.querySelectorAll('[type=checkbox]'))d[c.name]=c.checked
 for(let c of f.querySelectorAll('[data-upload]'))if(c.files[0])d[c.dataset.upload]=(await api('upload',c.files[0])).url
 let result=route==='verify'?await api('verify?id='+encodeURIComponent(d.id)):await api(route,d)
 if(['login','save','reset','password','profile'].includes(route)){modal.close();await portal();if(route!=='login')toast('Saved successfully')}
 else if(['verify','track'].includes(route))$('#result').innerHTML=box(Object.entries(result).filter(([,v])=>v).map(([k,v])=>'<p><b>'+label(k)+'</b> · '+h(v)+'</p>').join(''))
 else{f.innerHTML='<p role=status>'+ (route==='register'?t('Request received. Please wait for owner approval.','अनुरोध मिला। स्वीकृति की प्रतीक्षा करें।','Request mil gayi. Approval ka wait karein.'):t('Enquiry received. Thank you.','आपका संदेश मिल गया।','Message mil gaya. Thank you.'))+'</p>'}
 }catch(err){error.textContent=err.message;if($('#result'))$('#result').innerHTML=''}finally{b.disabled=false}
})
async function init(){
 try{site=await api('site')}catch{site=seed;toast('Live data unavailable. Showing the original catalogue.')}
 S=site.find(x=>x.id==='site')||settings
 document.documentElement.lang=['en','hi','hi-Latn'][lang]
 document.title=(page==='index'?'':(navNames[page]||label(page))+' · ')+(S.title||S.name)
 $('meta[name=description]').content=S.description||settings.description
 $('link[rel=icon]').href=S.favicon||settings.favicon
 document.documentElement.style.setProperty('--hero','url("'+encodeURI(S.heroImage||settings.heroImage)+'")')
 if(page==='admin'||page==='student')return portal()
 if(S.maintenance){shell(main('<h2>Website maintenance</h2>'+link('tel:+91'+S.phone,h(S.phone))));return}
 shell(publicPage())
 if($('.portrait')&&S.founderImage&&S.founderImage!==settings.founderImage)Object.assign($('.portrait').style,{backgroundImage:'url("'+encodeURI(S.founderImage)+'")',backgroundSize:'cover',backgroundPosition:'center'})
 if($('#search'))$('#search').oninput=e=>{
 let found=0;document.querySelectorAll('[data-find]').forEach(n=>{n.hidden=!n.dataset.find.toLowerCase().includes(e.target.value.trim().toLowerCase());if(!n.hidden)found++})
 $('#empty').hidden=found>0
 }
 if(page==='verify'&&args.get('id'))$('#verify').requestSubmit()
 if(page==='index'){
 let n=live('notices').find(x=>x.popup)
 if(n&&!sessionStorage['seen'+n.id]){openDialog('<h2>'+name(n)+'</h2><p>'+desc(n)+'</p>');sessionStorage['seen'+n.id]=1}
 }
 api('visit',{}).catch(()=>{})
}
init().catch(e=>toast(e.message))

