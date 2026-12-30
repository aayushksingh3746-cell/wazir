export const fields={
 settings:'name! phone! whatsapp! email! address! opens! closes! closed holiday logo favicon heroImage founderImage facebook instagram title description maintenance',
 copy:'key! english! hindi hinglish',
 services:'name! hindi summary! documents process fee govtFee duration image hidden',
 courses:'name! hindi summary! syllabus level duration fee eligibility certificate image hidden',
 forms:'name! hindi summary! category start deadline link pdf hidden',
 notices:'name! hindi summary! popup deadline hidden',
 gallery:'name! hindi image! hidden',
 reviews:'name! summary! hidden',
 faq:'name! hindi summary! hidden',
 enquiries:'name! phone! message! resolved',
 customers:'name! phone! notes',
 applications:'name! phone! service! status! requirements collection notes',
 students:'name! phone! dob address course! batch state! total due notes',
 batches:'name! course! timing! seats',
 attendance:'student! date! presence!',
 materials:'name! batch pdf link notes',
 certificates:'student! name! date! revoked',
 payments:'name! phone student item! amount! mode! date! ref notes',
 expenses:'item! amount! date! mode! notes',
 employees:'name! phone! role salary notes',
 payroll:'name! date! amount! mode! notes',
 shifts:'name! date! presence!',
 stock:'name! quantity! minimum! unit notes'
}
export const visible=Object.keys(fields).slice(0,9)
export const settings={name:'Wazir Cyber Cafe & Computer Classes',phone:'9235206903',whatsapp:'9235206903',email:'wazirhashmi30@gmail.com',address:'First Floor, Apna Bazar, Sector 5E, Telibagh, Lucknow, Uttar Pradesh 226002',opens:'10:00',closes:'21:00',logo:'/img/logo.png',favicon:'/img/logo.png',heroImage:'/img/hero.jpg',founderImage:'/img/founder.webp',facebook:'https://www.facebook.com/people/Wazir-Computer-Classes/61577784688886/',instagram:'https://www.instagram.com/wazir_cyber_cafe/',title:'Wazir Cyber Cafe & Computer Classes · Telibagh',description:'Jan Seva assistance, printing and offline computer courses in Telibagh, Lucknow.'}
export const choices={state:['Pending','Approved','Rejected','Suspended'],status:['Received','Documents checked','Processing','Submitted','Ready','Completed','Cancelled'],presence:['Present','Absent','Leave'],mode:['Cash','UPI','Bank','Card']}
export const flags='closed maintenance hidden popup resolved revoked'.split(' ')
export const numeric='amount total quantity minimum salary seats'.split(' ')
export const dates='dob date due holiday deadline start'.split(' ')
export const media='image logo favicon founderImage heroImage pdf'.split(' ')
export const seed=[
 {kind:'settings',id:'site',...settings},
 ...[
 ['Aadhaar assistance','आधार सहायता','Ask which updates need an appointment at an authorised centre.','Bring your existing card and ask about proof for the change.'],
 ['PAN card','पैन कार्ड','Get help with a new PAN application or a correction.','Identity, address and date of birth proofs as applicable.'],
 ['Government forms','सरकारी फ़ॉर्म','Get help entering details, resizing photos and printing the acknowledgement.','Bring the official notification and the documents listed in it.'],
 ['Printing & lamination','प्रिंट और लैमिनेशन','Print a file or protect a frequently used copy with lamination.','Bring a file on your phone or the paper copy.'],
 ['Passport size photos','पासपोर्ट साइज़ फोटो','Ask for a photo in the size required by your application.','Bring the photo specifications if provided.'],
 ['Voter ID','मतदाता पहचान पत्र','Get assistance with registration or a correction.','Ask about age and residence proofs.'],
 ['Certificates','प्रमाण पत्र','Enquire about income, caste and domicile application support.','Requirements vary by certificate.'],
 ['Bill payments','बिल भुगतान','Ask about paying an electricity or water bill.','Bring a recent bill.'],
 ['Ticket booking','टिकट बुकिंग','Check options for bus, train and air travel.','Bring your route, dates and passenger details.'],
 ['Passport applications','पासपोर्ट आवेदन','Get help completing the online form and finding appointment options.'],
 ['E-Shram & ration cards','ई-श्रम और राशन कार्ड','Ask about registration and application support.'],
 ['Banking & insurance enquiries','बैंकिंग और बीमा','Check available assistance in person. Never share PINs or OTPs.'],
 ['Ayushman Bharat & PM-SYM','आयुष्मान भारत और पीएम-एसवाईएम','Enquire about scheme information and application assistance.']
 ].map(([name,hindi,summary,documents],i)=>({kind:'services',id:'s'+i,name,hindi,summary,documents})),
 ...[['ADCA','ADCA','Advanced Diploma in Computer Applications','Office applications, spreadsheets, presentations and data management'],['DCA','DCA','Diploma in Computer Applications','File management, word processing, spreadsheets and internet use'],['CCC','CCC','Course on Computer Concepts','Computer basics, email, online tools and digital services'],['Hindi Typing','हिन्दी टाइपिंग','Practise Hindi text entry.','Keyboard layout, accuracy and timed passages'],['English Typing','अंग्रेज़ी टाइपिंग','Develop keyboard confidence and typing speed.','Finger placement, punctuation and timed practice']].map(([name,hindi,summary,syllabus],i)=>({kind:'courses',id:'c'+i,name,hindi,summary,syllabus,image:i%2?'/img/desk.jpg':'/img/class.jpg'})),
 ...[['Do I need an account to enquire?','क्या पूछताछ के लिए खाता चाहिए?','No. Select a service or course and contact the centre directly.'],['Where are classes held?','क्लास कहाँ होती हैं?','All classes are offline at Apna Bazar, Telibagh. Contact us before visiting for batch availability.'],['How do I track my application?','आवेदन कैसे ट्रैक करें?','Use the application ID and private PIN provided by the centre. This shows the centre’s internal progress.']].map(([name,hindi,summary],i)=>({kind:'faq',id:'q'+i,name,hindi,summary}))]
