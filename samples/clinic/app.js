"use strict";
/* AURELIA MEDICAL CENTRE — demo. All data below is sample/demo content. Bookings save in this browser only (localStorage). */
const DB_KEY="aurelia_demo_v1", SES_KEY="aurelia_admin_ses";
const ADMIN={user:"admin",pass:"aurelia123"}; // demo login — change for a real site
const WA="919876543210"; // demo WhatsApp number

const DEFAULTS={
 settings:{address:"Demo address — to be replaced with the clinic address in Guwahati, Assam.",phone:"+91 98765 43210 (demo)",email:"care@aurelia-demo.example",hours:{"Mon":"10:00 AM – 8:00 PM","Tue":"10:00 AM – 8:00 PM","Wed":"10:00 AM – 8:00 PM","Thu":"10:00 AM – 8:00 PM","Fri":"10:00 AM – 8:00 PM","Sat":"10:00 AM – 8:00 PM","Sun":"10:00 AM – 2:00 PM"}},
 specialities:[
  {id:"general",name:"General Medicine",desc:"Everyday care, ongoing health management and clear guidance for common illnesses.",img:"assets/consult.jpg",fee:400,timings:"10 AM – 8 PM"},
  {id:"cardio",name:"Cardiology",desc:"Heart health checks, blood pressure care and guidance for a healthy heart.",img:"assets/hero.jpg",fee:800,timings:"By appointment"},
  {id:"derm",name:"Dermatology",desc:"Care for skin, hair and nails — from acne and allergies to routine skin checks.",img:"assets/doctor-f.jpg",fee:600,timings:"11 AM – 7 PM"},
  {id:"paed",name:"Paediatrics",desc:"Gentle, friendly care for babies, children and young teenagers.",img:"assets/hero.jpg",fee:500,timings:"10 AM – 6 PM"},
  {id:"ortho",name:"Orthopaedics",desc:"Support for joint, bone and muscle pain, injuries and mobility.",img:"assets/consult.jpg",fee:700,timings:"By appointment"},
  {id:"gynae",name:"Gynaecology",desc:"Women's health, routine check-ups and pregnancy care guidance.",img:"assets/doctor-f.jpg",fee:700,timings:"10 AM – 7 PM"},
  {id:"dental",name:"Dental Care",desc:"Routine dental care, cleaning and advice for a healthy smile.",img:"assets/consult.jpg",fee:500,timings:"10 AM – 8 PM"},
  {id:"ent",name:"ENT",desc:"Ear, nose and throat care for infections, allergies and hearing concerns.",img:"assets/doctor-m.jpg",fee:600,timings:"11 AM – 7 PM"},
  {id:"physio",name:"Physiotherapy",desc:"Rehabilitation and exercise-based care to restore strength and movement.",img:"assets/hero.jpg",fee:450,timings:"9 AM – 6 PM"}],
 doctors:[
  {id:"d1",name:"Dr. Ananya Rao",spec:"general",role:"General Physician",qual:"MBBS (Demo)",exp:"12 years (demo)",fee:400,timings:"Mon–Sat · 10 AM – 2 PM",img:"assets/doctor-f.jpg",bio:"Focused on calm, clear consultations and honest guidance about next steps."},
  {id:"d2",name:"Dr. Arjun Mehra",spec:"cardio",role:"Cardiologist",qual:"MD, DM Cardiology (Demo)",exp:"15 years (demo)",fee:800,timings:"Tue, Thu, Sat · By appointment",img:"assets/doctor-m.jpg",bio:"Heart-risk assessment and long-term heart care, explained in simple words."},
  {id:"d3",name:"Dr. Meera Kapoor",spec:"derm",role:"Dermatologist",qual:"MD Dermatology (Demo)",exp:"10 years (demo)",fee:600,timings:"Mon–Fri · 11 AM – 7 PM",img:"assets/doctor-f.jpg",bio:"Skin and hair care with measured, step-by-step treatment plans."},
  {id:"d4",name:"Dr. Kabir Sethi",spec:"paed",role:"Paediatrician",qual:"MD Paediatrics (Demo)",exp:"9 years (demo)",fee:500,timings:"Mon–Sat · 10 AM – 6 PM",img:"assets/doctor-m.jpg",bio:"Friendly child care that keeps young patients relaxed and parents informed."},
  {id:"d5",name:"Dr. Vikram Nair",spec:"ortho",role:"Orthopaedic Surgeon",qual:"MS Orthopaedics (Demo)",exp:"14 years (demo)",fee:700,timings:"Mon, Wed, Fri · By appointment",img:"assets/doctor-m.jpg",bio:"Joint and injury care, from first assessment to recovery planning."},
  {id:"d6",name:"Dr. Riya Desai",spec:"gynae",role:"Gynaecologist",qual:"MS Obstetrics & Gynaecology (Demo)",exp:"11 years (demo)",fee:700,timings:"Mon–Sat · 10 AM – 7 PM",img:"assets/doctor-f.jpg",bio:"Respectful, unhurried women's health care at every stage of life."},
  {id:"d7",name:"Dr. Nikhil Baruah",spec:"dental",role:"Dental Surgeon",qual:"BDS, MDS (Demo)",exp:"8 years (demo)",fee:500,timings:"Mon–Sat · 10 AM – 8 PM",img:"assets/doctor-m.jpg",bio:"Gentle dentistry with clear estimates before treatment begins."},
  {id:"d8",name:"Dr. Sana Iqbal",spec:"ent",role:"ENT Specialist",qual:"MS ENT (Demo)",exp:"10 years (demo)",fee:600,timings:"Tue–Sat · 11 AM – 7 PM",img:"assets/doctor-f.jpg",bio:"Ear, nose and throat care for children and adults."},
  {id:"d9",name:"Dr. Rohan Das",spec:"physio",role:"Physiotherapist",qual:"BPT, MPT (Demo)",exp:"7 years (demo)",fee:450,timings:"Mon–Sat · 9 AM – 6 PM",img:"assets/doctor-m.jpg",bio:"Practical rehab programmes you can continue confidently at home."}],
 bookings:[]
};
function load(){try{const s=localStorage.getItem(DB_KEY);if(s){const d=JSON.parse(s);return{settings:{...DEFAULTS.settings,...d.settings},specialities:d.specialities||DEFAULTS.specialities,doctors:d.doctors||DEFAULTS.doctors,bookings:d.bookings||[]}}}catch(e){} return JSON.parse(JSON.stringify(DEFAULTS));}
let DB=load();
function save(){try{localStorage.setItem(DB_KEY,JSON.stringify(DB))}catch(e){}}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const specName=id=>(DB.specialities.find(x=>x.id===id)||{}).name||"—";
const docById=id=>DB.doctors.find(x=>x.id===id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3200)}
function isAdmin(){try{return sessionStorage.getItem(SES_KEY)==="1"}catch(e){return false}}

/* ---------- slot generation: demo availability from doctor timings text ---------- */
function daySlots(doc,dateStr){
 const d=new Date(dateStr+"T12:00:00"); if(isNaN(d))return[];
 const day=d.getDay();
 const start=Math.max(0,Math.ceil(24)) /*minutes from 9:00*/;
 const slots=[];
 // demo times 10:00 AM to 7:30 PM every 30 min; some deterministic blocked slots per doctor+date
 for(let h=10;h<20;h++){for(const m of [0,30]){const hh=h;const label=`${((hh+11)%12)+1}:${m===0?"00":"30"} ${hh<12?"AM":"PM"}`;
   const key=doc.id+"|"+dateStr+"|"+label;
   let hash=0;for(const c of key)hash=(hash*31+c.charCodeAt(0))>>>0;
   const booked=DB.bookings.some(b=>b.docId===doc.id&&b.date===dateStr&&b.time===label&&b.status!=="rejected");
   slots.push({label,taken:booked||(hash%7===0)});}}
 // Sunday shorter hours (demo)
 return day===0?slots.slice(0,8):slots;
}

/* ---------- router ---------- */
function route(){
 const h=location.hash||"#/", p=h.replace(/^#\/?/,"").split("/").filter(Boolean);
 closeMenu();
 const app=$("#app");
 if(p.length===0||p[0]==="") app.innerHTML=viewHome();
 else if(p[0]==="about") app.innerHTML=viewAbout();
 else if(p[0]==="doctors") app.innerHTML=p[1]?viewDoctor(p[1]):viewDoctors();
 else if(p[0]==="specialities") app.innerHTML=p[1]?viewSpec(p[1]):viewSpecs();
 else if(p[0]==="facilities") app.innerHTML=viewFacilities();
 else if(p[0]==="patient") app.innerHTML=viewPatient();
 else if(p[0]==="contact") app.innerHTML=viewContact();
 else if(p[0]==="book") app.innerHTML=viewBook(),initBook(p[1],p[2]);
 else if(p[0]==="admin") app.innerHTML=isAdmin()?viewAdmin():viewLogin(), initAdminPage();
 else app.innerHTML=viewHome();
 window.scrollTo({top:0});
 $("#footAddr").textContent=DB.settings.address;
 const hrs=DB.settings.hours; $("#footHours").innerHTML=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`${d}: ${esc(hrs[d]||"")}`).join("<br>");
 const footWa=$("#footWa"); if(footWa) footWa.href=`https://wa.me/${WA}?text=${encodeURIComponent("Hello Aurelia Medical Centre (demo), I would like to enquire about an appointment.")}`;
 bindCommon();
}
function closeMenu(){$("#mainNav")?.classList.remove("open");$("#menuBtn")?.setAttribute("aria-expanded","false")}
function bindCommon(){
 $("#menuBtn").onclick=()=>{const n=$("#mainNav");const o=n.classList.toggle("open");$("#menuBtn").setAttribute("aria-expanded",o)};
}

/* ---------- views ---------- */
function viewHome(){
 const specs=DB.specialities.slice(0,6).map(s=>`
  <article class="card"><img class="ph" loading="lazy" src="${s.img}" alt="${esc(s.name)} at Aurelia (demo imagery)">
   <div class="pad"><span class="chip">Demo service</span><h3>${esc(s.name)}</h3><p class="meta">${esc(s.desc)}</p>
   <p class="meta">Demo fee from ₹${esc(s.fee)} · ${esc(s.timings)}</p>
   <div class="row-flex mt"><a class="btn btn-ghost btn-sm" href="#/specialities/${s.id}">Explore More</a><a class="btn btn-primary btn-sm" href="#/book/${s.id}">Book Appointment</a></div></div></article>`).join("");
 const docs=DB.doctors.slice(0,3).map(docCard).join("");
 return `
 <section class="hero"><img class="bg" src="assets/hero.jpg" alt="Calm premium clinic interior (demo image)">
  <div class="hero-in"><p class="kicker" style="color:#7dd3c8">Aurelia Medical Centre · Guwahati</p>
   <h1>Your Health Deserves Better Care.</h1>
   <p class="lead">Compassionate healthcare, experienced professionals and patient-focused treatment, all under one roof.</p>
   <div class="hero-actions"><a class="btn btn-primary" href="#/book">Book an Appointment</a><a class="btn btn-ghost" href="#/specialities">Explore Our Services</a></div></div>
  <div class="hero-panel"><div class="trust-row">
   <div class="trust">Qualified Medical Professionals<span>*Demo profiles — replace with your real doctors.</span></div>
   <div class="trust">Patient-Focused Care<span>Clear guidance before and after every visit.</span></div>
   <div class="trust">Convenient Appointments<span>Request online in under two minutes.</span></div>
  </div></div></section>
 <section class="section"><div class="wrap">
  <p class="kicker">Specialities</p><h2>Care for every stage of life</h2>
  <p class="lead">Nine specialities, one calm visit. Each service below is demo content — names, fees and timings can be changed for any real clinic.</p>
  <div class="grid3">${specs}</div>
  <p class="mt2"><a class="btn btn-navy" href="#/specialities">View all specialities</a></p>
 </div></section>
 <section class="section alt"><div class="wrap grid2">
  <img class="img-round" loading="lazy" src="assets/consult.jpg" alt="Modern consultation room (demo image)">
  <div><p class="kicker">About the clinic</p><h2>Healthcare that begins with listening</h2>
  <p>AURELIA is shown here as a premium private clinic in Guwahati: unhurried consultations, clear estimates and follow-up guidance.</p>
  <p class="meta">This is a demonstration. Replace the text, photos and details with your own clinic's story.</p>
  <div class="stat-row"><div class="stat"><b>9</b>Specialities</div><div class="stat"><b>${DB.doctors.length}</b>Demo doctors</div><div class="stat"><b>7 days</b>Open weekly*</div></div>
  <p class="mt2"><a class="btn btn-primary" href="#/about">More about us</a></p></div>
 </div></section>
 <section class="section"><div class="wrap">
  <p class="kicker">Meet the team</p><h2>Our doctors</h2><p class="lead">Sample profiles only — qualifications, experience and fees on this demo are not real claims.</p>
  <div class="grid3">${docs}</div>
 </div></section>
 <section class="section alt"><div class="wrap" style="text-align:center">
  <h2>Booking takes five short steps</h2><p class="lead" style="margin:0 auto">Speciality → Doctor → Date & time → Your details → Confirmation reference.</p>
  <p class="mt2"><a class="btn btn-primary" href="#/book">Start an appointment request</a></p>
  <p class="meta mt">Your request goes to the clinic first. It is only confirmed after the clinic approves it.</p>
 </div></section>`;
}
function docCard(d){
 return `<article class="card doc-card"><a href="#/doctors/${d.id}" aria-label="View ${esc(d.name)} profile"><img class="ph" loading="lazy" src="${d.img}" alt="${esc(d.name)} portrait (demo)"></a>
 <div class="pad"><span class="chip">${esc(specName(d.spec))}</span><h3><a style="color:inherit;text-decoration:none" href="#/doctors/${d.id}">${esc(d.name)}</a></h3>
 <p class="meta"><strong>${esc(d.role)}</strong> · ${esc(d.qual)}</p>
 <p class="meta">Experience: ${esc(d.exp)}<br>Consultation fee: ₹${esc(d.fee)} (demo)<br>${esc(d.timings)}</p>
 <a class="btn btn-primary btn-sm" href="#/book/${d.spec}/${d.id}">Book Appointment</a></div></article>`;
}
function viewDoctors(){
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Our Doctors</p><h1>Meet your care team</h1><p>Every profile on this page is fictional demo content. Tap a doctor to see the full profile, then book an appointment request.</p></div></section>
 <section class="section"><div class="wrap"><div class="grid3">${DB.doctors.map(docCard).join("")}</div></div></section>`;
}
function viewDoctor(id){
 const d=docById(id);
 if(!d) return `<section class="section"><div class="wrap"><h1>Doctor not found</h1><p><a class="btn btn-navy" href="#/doctors">Back to doctors</a></p></div></section>`;
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">${esc(specName(d.spec))}</p><h1>${esc(d.name)}</h1><p>${esc(d.role)} · ${esc(d.qual)}</p></div></section>
 <section class="section"><div class="wrap grid2">
  <img class="img-round" src="${d.img}" alt="${esc(d.name)} portrait (demo)">
  <div><span class="chip">Demo profile</span><h2>${esc(d.role)}</h2><p>${esc(d.bio)}</p>
   <div class="summary"><strong>Qualifications:</strong> ${esc(d.qual)} (demo)<br><strong>Experience:</strong> ${esc(d.exp)}<br><strong>Consultation fee:</strong> ₹${esc(d.fee)} (demo)<br><strong>Availability:</strong> ${esc(d.timings)}</div>
   <p class="mt2 row-flex"><a class="btn btn-primary" href="#/book/${d.spec}/${d.id}">Book Appointment</a><a class="btn btn-ghost" href="#/doctors">All doctors</a></p></div>
 </div></section>`;
}
function viewSpecs(){
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Specialities</p><h1>Our specialities</h1><p>Demo services with sample fees and timings. Your clinic's real services can replace every line here.</p></div></section>
 <section class="section"><div class="wrap"><div class="grid3">${DB.specialities.map(s=>`
  <article class="card"><img class="ph" loading="lazy" src="${s.img}" alt="${esc(s.name)} (demo image)"><div class="pad">
  <h3>${esc(s.name)}</h3><p class="meta">${esc(s.desc)}</p><p class="meta">From ₹${esc(s.fee)} · ${esc(s.timings)} (demo)</p>
  <div class="row-flex mt"><a class="btn btn-ghost btn-sm" href="#/specialities/${s.id}">Explore More</a><a class="btn btn-primary btn-sm" href="#/book/${s.id}">Book Appointment</a></div></div></article>`).join("")}</div></div></section>`;
}
function viewSpec(id){
 const s=DB.specialities.find(x=>x.id===id);
 if(!s) return `<section class="section"><div class="wrap"><h1>Speciality not found</h1><p><a class="btn btn-navy" href="#/specialities">Back to specialities</a></p></div></section>`;
 const docs=DB.doctors.filter(d=>d.spec===id);
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Speciality</p><h1>${esc(s.name)}</h1><p>${esc(s.desc)}</p></div></section>
 <section class="section"><div class="wrap grid2">
  <img class="img-round" loading="lazy" src="${s.img}" alt="${esc(s.name)} (demo image)">
  <div><h2>${esc(s.name)} at Aurelia</h2><p>${esc(s.desc)} Demo consultation fee from ₹${esc(s.fee)}. Timings: ${esc(s.timings)}. Fees and timings shown are sample content.</p>
  <p class="mt2 row-flex"><a class="btn btn-primary" href="#/book/${s.id}">Book Appointment</a><a class="btn btn-ghost" href="#/specialities">All specialities</a></p></div>
 </div></section>
 <section class="section alt"><div class="wrap"><h2>Doctors in ${esc(s.name)}</h2><div class="grid3">${docs.length?docs.map(docCard).join(""):"<p>No demo doctor added yet for this speciality.</p>"}</div></div></section>`;
}
function viewAbout(){
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">About Us</p><h1>About AURELIA MEDICAL CENTRE</h1><p>A demonstration of how a private clinic can present itself with warmth and clarity.</p></div></section>
 <section class="section"><div class="wrap grid2">
  <img class="img-round" src="assets/hero.jpg" alt="Clinic interior (demo image)">
  <div><h2>Healthcare that begins with listening</h2>
  <p>Every appointment starts with your concern, in your own words. Our philosophy is simple: explain clearly, treat thoughtfully, and never rush the conversation.</p>
  <p><strong>Patient-first approach.</strong> Clear estimates before treatment, guidance for the days after your visit, and a team that knows your name.</p>
  <p><strong>Accessible and convenient.</strong> Online appointment requests, readable information and a calm space for you and your family.</p>
  <p class="notice">Demo content: this text is sample copy. No real-world accreditation or credential is claimed anywhere on this site.</p></div>
 </div></section>`;
}
function viewFacilities(){
 const f=[["Modern Consultation Rooms","Light, private rooms designed for unhurried conversation.","assets/consult.jpg"],
 ["Diagnostic Services","Basic tests arranged without confusing paperwork. (Demo)","assets/hero.jpg"],
 ["Waiting Lounge","A comfortable place for families while you wait.","assets/hero.jpg"],
 ["Pharmacy","Essential medicines and clear usage guidance. (Demo)","assets/consult.jpg"],
 ["Laboratory","Sample collection and reports, explained simply. (Demo)","assets/consult.jpg"],
 ["Patient Assistance","Help with appointments, records and follow-ups.","assets/doctor-f.jpg"]];
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Facilities</p><h1>Facilities & infrastructure</h1><p>Demo facility content with sample imagery. Replace with photographs of the real clinic before launch.</p></div></section>
 <section class="section"><div class="wrap"><div class="grid3">${f.map(x=>`<article class="card"><img class="ph" loading="lazy" src="${x[2]}" alt="${esc(x[0])} (demo image)"><div class="pad"><h3>${esc(x[0])}</h3><p class="meta">${esc(x[1])}</p></div></article>`).join("")}</div></div></section>`;
}
function viewPatient(){
 const faqs=[["How do I book an appointment?","Choose a speciality, pick a doctor, select a date and time, and add your name and mobile number. You receive a reference number on screen."],
 ["Is my appointment confirmed instantly?","No. Your request goes to the clinic first. The clinic confirms it after checking the doctor's schedule, then contacts you."],
 ["What should I bring?","Bring any previous reports, prescriptions and a list of medicines you take. Please do not share sensitive medical details on this demo form."],
 ["Can I cancel or reschedule?","Yes — contact the clinic on the demo phone or WhatsApp number shown on the Contact page."],
 ["Are the doctors and fees real?","No. This is a demonstration site. All doctors, fees, timings and testimonials are sample content."]];
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Patient Guide</p><h1>Patient experience</h1><p>Opening hours, guidance and answers — all sample content for this demo.</p></div></section>
 <section class="section"><div class="wrap grid2">
  <div><h2>Clinic opening hours (demo)</h2><div class="summary">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`${d}: ${esc(DB.settings.hours[d]||"")}`).join("<br>")}</div>
  <p class="mt"><strong>Consultation information:</strong> Please arrive 10 minutes early. Fees shown on doctor profiles are demo estimates; the clinic confirms the final fee.</p>
  <p><a class="btn btn-primary" href="#/book">Book an Appointment</a></p></div>
  <div class="faq"><h2>Frequently asked questions</h2>${faqs.map(x=>`<details><summary>${esc(x[0])}</summary><p class="meta">${esc(x[1])}</p></details>`).join("")}</div>
 </div></section>
 <section class="section alt"><div class="wrap"><p class="kicker">Patient feedback</p><h2>Sample testimonials</h2>
  <div class="grid3">${[["The consultation was calm and everything was explained clearly.","— Sample patient feedback (demo)"],["Booking was quick and the clinic confirmed on WhatsApp the same day.","— Sample patient feedback (demo)"],["A clean, comfortable place — our family visits here now.","— Sample patient feedback (demo)"]].map(x=>`<article class="card"><div class="pad"><p>“${x[0]}”</p><p class="meta">${x[1]}</p></div></article>`).join("")}</div>
  <p class="notice mt2">These are clearly labelled sample testimonials for design purposes. They are not genuine patient reviews.</p></div></section>`;
}
function viewContact(){
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Contact</p><h1>Contact & location</h1><p>All contact details below are fictional placeholders. Replace them with the clinic's real details.</p></div></section>
 <section class="section"><div class="wrap grid2">
  <div><h2>Visit the clinic</h2>
   <p><strong>Address (demo):</strong><br>${esc(DB.settings.address)}</p>
   <p><strong>Phone (demo):</strong> ${esc(DB.settings.phone)}<br><strong>Email (demo):</strong> ${esc(DB.settings.email)}</p>
   <p><a class="btn btn-primary" href="https://wa.me/${WA}?text=${encodeURIComponent("Hello Aurelia Medical Centre (demo), I have an enquiry.")}" target="_blank" rel="noopener">Message on WhatsApp</a></p>
   <h3 class="mt2">Opening hours (demo)</h3><p class="meta">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`${d}: ${esc(DB.settings.hours[d]||"")}`).join("<br>")}</p>
   <div class="map-box mt2"><strong>Google Map (placeholder)</strong><br>Embed the clinic's real Google Map here before launch.</div></div>
  <form class="form-card" id="enquiryForm" novalidate>
   <h2>Appointment enquiry</h2><p class="meta">We reply on the number you give. Do not send medical records here.</p>
   <div class="field"><label for="eqName">Your name</label><input id="eqName" required autocomplete="name"><p class="err" id="eqNameErr">Please enter your name.</p></div>
   <div class="field"><label for="eqPhone">Mobile number</label><input id="eqPhone" required inputmode="tel" autocomplete="tel" placeholder="10-digit mobile number"><p class="err" id="eqPhoneErr">Enter a valid 10-digit mobile number.</p></div>
   <div class="field"><label for="eqMsg">Message</label><textarea id="eqMsg" rows="4" placeholder="How can we help?"></textarea></div>
   <p class="mt2"><button class="btn btn-primary" type="submit" style="width:100%">Send enquiry</button></p><p class="err" id="eqFormErr"></p>
  </form></div></section>`;
}

/* ---------- booking ---------- */
let BK={};
function viewBook(){
 BK={step:1,spec:"",doc:"",date:"",time:"",name:"",phone:"",email:"",ref:""};
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Book Appointment</p><h1>Request an appointment</h1><p>Five short steps. Your request is pending until the clinic confirms it — you will receive a reference number after submitting.</p></div></section>
 <section class="section"><div class="wrap"><form class="form-card" id="bookForm" novalidate>
  <div class="steps" id="bkSteps">${["Speciality","Doctor","Date & Time","Your Details","Confirm"].map((s,i)=>`<div class="step ${i===0?"on":""}" data-s="${i+1}">${i+1}. ${s}</div>`).join("")}</div>
  <div id="bkBody"></div>
 </form></div></section>`;
}
function minDateStr(){const d=new Date();d.setDate(d.getDate()+1);return d.toISOString().slice(0,10)}
function maxDateStr(){const d=new Date();d.setDate(d.getDate()+21);return d.toISOString().slice(0,10)}
function fmtDate(ds){try{return new Date(ds+"T12:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}catch(e){return ds}}
function bkStepsUI(){$("#bkSteps")?.querySelectorAll(".step").forEach(el=>el.classList.toggle("on",+el.dataset.s===BK.step))}
function bkSummary(){
 const d=docById(BK.doc);
 return `<div class="summary"><strong>Your request so far</strong><br>
 Speciality: ${esc(specName(BK.spec)||"—")}<br>Doctor: ${esc(d?d.name:"—")}${d?` (₹${d.fee} demo fee)`:""}<br>
 Date: ${BK.date?esc(fmtDate(BK.date)):"—"} · Time: ${esc(BK.time||"—")}<br>
 Name: ${esc(BK.name||"—")}</div>`;
}
function bkNav(prev,next){
 return `<div class="row-flex mt2">${prev?`<button type="button" class="btn btn-ghost" id="bkBack">Back</button>`:""}${next?`<button type="button" class="btn btn-primary" id="bkNext" style="flex:1">${next}</button>`:""}</div>`;
}
function renderBk(){
 bkStepsUI(); const b=$("#bkBody"); if(!b)return;
 if(BK.step===1){
  b.innerHTML=`<h2>1. Choose a speciality</h2><div class="pick">${DB.specialities.map(s=>`<button type="button" data-spec="${s.id}" class="${BK.spec===s.id?"on":""}"><strong>${esc(s.name)}</strong><br><span class="meta">${esc(s.desc)} · From ₹${s.fee} (demo)</span></button>`).join("")}</div><p class="err" id="bkErr">Please choose a speciality.</p>${bkNav(false,"Continue")}`;
  b.querySelectorAll("[data-spec]").forEach(el=>el.onclick=()=>{BK.spec=el.dataset.spec;BK.doc="";renderBk()});
 } else if(BK.step===2){
  const docs=DB.doctors.filter(d=>d.spec===BK.spec);
  b.innerHTML=`<h2>2. Choose a doctor</h2><div class="pick">${docs.length?docs.map(d=>`<button type="button" data-doc="${d.id}" class="${BK.doc===d.id?"on":""}"><strong>${esc(d.name)}</strong> · ${esc(d.role)}<br><span class="meta">${esc(d.qual)} · ${esc(d.exp)} · Fee ₹${d.fee} (demo) · ${esc(d.timings)}</span></button>`).join(""):"<p>No doctor listed for this speciality yet.</p>"}</div><p class="err" id="bkErr">Please choose a doctor.</p>${bkSummary()}${bkNav(true,"Continue")}`;
  b.querySelectorAll("[data-doc]").forEach(el=>el.onclick=()=>{BK.doc=el.dataset.doc;renderBk()});
 } else if(BK.step===3){
  const d=docById(BK.doc); const slots=BK.date&&d?daySlots(d,BK.date):[];
  b.innerHTML=`<h2>3. Choose date & time</h2>
   <div class="field"><label for="bkDate">Appointment date</label><input type="date" id="bkDate" min="${minDateStr()}" max="${maxDateStr()}" value="${esc(BK.date)}"><p class="err" id="bkErr">Please choose a date and a free time slot.</p></div>
   <div id="bkSlots">${BK.date?`<p class="meta">Available times for ${esc(fmtDate(BK.date))}: (grey slots are already filled)</p><div class="slots">${slots.map(s=>`<button type="button" class="slot ${BK.time===s.label?"on":""}" data-time="${s.label}" ${s.taken?"disabled":""}>${s.label}</button>`).join("")}</div>`:"<p class=\"meta\">Pick a date to see open time slots.</p>"}</div>
   ${bkSummary()}${bkNav(true,"Continue")}`;
  $("#bkDate").onchange=e=>{BK.date=e.target.value;BK.time="";renderBk()};
  b.querySelectorAll("[data-time]").forEach(el=>el.onclick=()=>{BK.time=el.dataset.time;renderBk()});
 } else if(BK.step===4){
  b.innerHTML=`<h2>4. Your details</h2><p class="meta">We ask only for what the clinic needs to confirm your visit. Please do not add medical history.</p>
   <div class="field" id="fName"><label for="bkName">Patient name</label><input id="bkName" autocomplete="name" value="${esc(BK.name)}" placeholder="e.g. Priya Sharma"><p class="err">Please enter the patient name (letters only, at least 3 characters).</p></div>
   <div class="field" id="fPhone"><label for="bkPhone">Mobile number</label><input id="bkPhone" inputmode="tel" autocomplete="tel" value="${esc(BK.phone)}" placeholder="10-digit mobile number"><p class="err">Enter a valid 10-digit Indian mobile number.</p></div>
   <div class="field"><label for="bkEmail">Email address <span class="meta">(optional)</span></label><input id="bkEmail" type="email" autocomplete="email" value="${esc(BK.email)}" placeholder="you@example.com"></div>
   ${bkSummary()}${bkNav(true,"Review Request")}`;
 } else if(BK.step===5){
  const d=docById(BK.doc);
  b.innerHTML=`<h2>5. Review & submit</h2>
   <div class="summary"><strong>Appointment request</strong><br>
   Speciality: ${esc(specName(BK.spec))}<br>Doctor: ${esc(d?d.name:"—")}<br>
   Date: ${esc(fmtDate(BK.date))} · Time: ${esc(BK.time)}<br>
   Patient: ${esc(BK.name)}<br>Mobile: ${esc(BK.phone)}${BK.email?`<br>Email: ${esc(BK.email)}`:""}<br>
   Demo consultation fee: ₹${d?d.fee:"—"}</div>
   <p class="notice">This submits a <strong>request</strong>, not a confirmed appointment. The clinic will confirm availability and contact you.</p>
   ${bkNav(true,"Submit Appointment Request")}`;
 }
 const back=$("#bkBack"), next=$("#bkNext");
 if(back) back.onclick=()=>{BK.step=Math.max(1,BK.step-1);renderBk();window.scrollTo({top:180,behavior:"smooth"})};
 if(next) next.onclick=bkNext;
}
function validName(v){return /^[A-Za-z][A-Za-z .'-]{2,}$/.test(v.trim())}
function validPhone(v){return /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g,"").replace(/^\+91/,""))}
function validEmail(v){return v===""||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())}
function bkNext(){
 const err=$("#bkErr");
 if(BK.step===1){if(!BK.spec){err?.classList.add("show");return}}
 if(BK.step===2){if(!BK.doc){err?.classList.add("show");return}}
 if(BK.step===3){
   if(!BK.date||!BK.time){err?.classList.add("show");return}
   const d=docById(BK.doc); const taken=DB.bookings.some(b=>b.docId===BK.doc&&b.date===BK.date&&b.time===BK.time&&b.status!=="rejected");
   const slot=(daySlots(d,BK.date).find(s=>s.label===BK.time)||{});
   if(taken||slot.taken){err.textContent="That slot was just taken. Please choose another time.";err.classList.add("show");BK.time="";renderBk();return}
 }
 if(BK.step===4){
   BK.name=$("#bkName")?.value||""; BK.phone=($("#bkPhone")?.value||"").replace(/[\s-]/g,"").replace(/^\+91/,""); BK.email=($("#bkEmail")?.value||"").trim();
   const fn=$("#fName"), fp=$("#fPhone"); let ok=true;
   fn.classList.toggle("bad",!validName(BK.name)); fp.classList.toggle("bad",!validPhone(BK.phone));
   fn.querySelector(".err").classList.toggle("show",!validName(BK.name));
   fp.querySelector(".err").classList.toggle("show",!validPhone(BK.phone));
   if(!validEmail(BK.email)){toast("Please check the email address, or leave it blank.");return}
   ok=validName(BK.name)&&validPhone(BK.phone); if(!ok)return;
 }
 if(BK.step===5){
   // final duplicate guard
   if(DB.bookings.some(b=>b.docId===BK.doc&&b.date===BK.date&&b.time===BK.time&&b.status!=="rejected")){toast("That slot was just taken. Please go back and choose another time.");BK.step=3;renderBk();return}
   const ref="AUR-"+new Date().getFullYear()+"-"+Math.random().toString(36).slice(2,7).toUpperCase();
   DB.bookings.push({ref,spec:BK.spec,docId:BK.doc,date:BK.date,time:BK.time,name:BK.name.trim(),phone:BK.phone,email:BK.email,status:"pending",created:new Date().toISOString()});
   save();
   const d=docById(BK.doc);
   $("#bkBody").innerHTML=`<div class="success-box"><div class="success-ic">✓</div>
    <h2>Appointment request received</h2>
    <p class="meta">Status: <span class="badge b-pending">Pending clinic confirmation</span></p>
    <div class="ref">Reference: ${ref}</div>
    <div class="summary" style="text-align:left"><strong>${esc(d?d.name:"")}</strong> · ${esc(specName(BK.spec))}<br>${esc(fmtDate(BK.date))} at ${esc(BK.time)}<br>Patient: ${esc(BK.name)} · ${esc(BK.phone)}</div>
    <p>The clinic will confirm this request and contact you on your mobile number. Please keep your reference number ready.</p>
    <div class="row-flex" style="justify-content:center"><a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent("Hello Aurelia Medical Centre (demo), my appointment request reference is "+ref+" for "+BK.time+" on "+BK.date+".")}">Confirm on WhatsApp</a><a class="btn btn-ghost" href="#/">Back to Home</a></div></div>`;
   $$("#bkSteps .step").forEach(el=>el.classList.add("on"));
   window.scrollTo({top:140,behavior:"smooth"});
   return;
 }
 BK.step++; renderBk(); window.scrollTo({top:180,behavior:"smooth"});
}
function initBook(spec,doc){
 if(spec&&DB.specialities.some(s=>s.id===spec)) BK.spec=spec;
 if(doc&&docById(doc)&&(!BK.spec||docById(doc).spec===BK.spec)){BK.doc=doc;BK.spec=docById(doc).spec;BK.step=BK.spec?3:2;if(BK.doc)BK.step=3;}
 renderBk();
 const f=$("#bookForm"); f?.addEventListener("submit",e=>e.preventDefault());
}

/* ---------- admin ---------- */
function viewLogin(){
 return `<section class="section"><div class="wrap"><div class="form-card login-wrap">
 <h2>Clinic Admin Login</h2><p class="meta">Authorised staff only. Demo login — user <strong>admin</strong>, password <strong>aurelia123</strong>. Change these before real use.</p>
 <form id="loginForm" novalidate>
  <div class="field"><label for="lgUser">Username</label><input id="lgUser" autocomplete="username" required></div>
  <div class="field"><label for="lgPass">Password</label><input id="lgPass" type="password" autocomplete="current-password" required></div>
  <p class="err" id="lgErr">Invalid username or password.</p>
  <p class="mt2"><button class="btn btn-navy" type="submit" style="width:100%">Sign in</button></p>
 </form></div></div></section>`;
}
function viewAdmin(){
 const pend=DB.bookings.filter(b=>b.status==="pending").length;
 const appr=DB.bookings.filter(b=>b.status==="approved").length;
 const rows=[...DB.bookings].reverse().map(b=>{const d=docById(b.docId);return `<tr>
  <td><strong>${esc(b.ref)}</strong><br><span class="meta">${esc(b.created?new Date(b.created).toLocaleString("en-IN"):"")}</span></td>
  <td>${esc(b.name)}<br><span class="meta">${esc(b.phone)}${b.email?`<br>${esc(b.email)}`:""}</span></td>
  <td>${esc(d?d.name:"—")}<br><span class="meta">${esc(specName(b.spec))}</span></td>
  <td>${esc(fmtDate(b.date))}<br>${esc(b.time)}</td>
  <td><span class="badge ${b.status==="pending"?"b-pending":b.status==="approved"?"b-approved":"b-rejected"}">${b.status}</span></td>
  <td><div class="row-flex"><button class="btn btn-primary btn-sm" data-act="approved" data-ref="${b.ref}">Approve</button><button class="btn btn-ghost btn-sm" data-act="rejected" data-ref="${b.ref}">Reject</button></div></td></tr>`}).join("");
 const docRows=DB.doctors.map(d=>`<tr><td><strong>${esc(d.name)}</strong><br><span class="meta">${esc(d.role)}</span></td><td>${esc(specName(d.spec))}</td>
  <td><input data-fee="${d.id}" type="number" min="0" step="50" value="${d.fee}" style="max-width:120px" aria-label="Fee for ${esc(d.name)}"></td>
  <td><input data-timings="${d.id}" type="text" value="${esc(d.timings)}" aria-label="Timings for ${esc(d.name)}"></td>
  <td><button class="btn btn-navy btn-sm" data-save-doc="${d.id}">Save</button> <button class="btn btn-ghost btn-sm" data-del-doc="${d.id}">Remove</button></td></tr>`).join("");
 const specRows=DB.specialities.map(s=>`<tr><td><strong>${esc(s.name)}</strong></td><td><input data-specfee="${s.id}" type="number" min="0" step="50" value="${s.fee}" style="max-width:120px"></td><td><input data-spectime="${s.id}" type="text" value="${esc(s.timings)}"></td><td><button class="btn btn-navy btn-sm" data-save-spec="${s.id}">Save</button> <button class="btn btn-ghost btn-sm" data-del-spec="${s.id}">Remove</button></td></tr>`).join("");
 const hrs=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=>`<div class="field"><label>${day}</label><input data-hour="${day}" value="${esc(DB.settings.hours[day]||"")}"></div>`).join("");
 return `<section class="page-head"><div class="wrap"><p class="kicker" style="color:#7dd3c8">Admin Dashboard (Demo)</p><h1>Clinic administration</h1>
 <p>Pending requests: ${pend} · Approved: ${appr} · Total: ${DB.bookings.length}. Data is stored only in this browser for the demo.</p>
 <p class="mt"><button class="btn btn-ghost btn-sm" id="logoutBtn">Sign out</button></p></div></section>
 <section class="section"><div class="wrap">
  <h2>Appointment requests</h2>
  ${DB.bookings.length?`<div style="overflow-x:auto"><table><thead><tr><th>Reference</th><th>Patient</th><th>Doctor</th><th>When</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table></div>`:"<p class=\"meta\">No appointment requests yet. Submit one from the booking page to test this table.</p>"}
  <h2 class="mt2">Doctors — fees & availability</h2>
  <div style="overflow-x:auto"><table><thead><tr><th>Doctor</th><th>Speciality</th><th>Fee ₹ (demo)</th><th>Timings</th><th>Action</th></tr></thead><tbody>${docRows}</tbody></table></div>
  <h2 class="mt2">Add doctor</h2>
  <form class="form-card" id="addDocForm" style="margin:0;max-width:none" novalidate>
   <div class="grid2" style="gap:14px">
    <div class="field"><label>Name</label><input id="ndName" required placeholder="Dr. Example"></div>
    <div class="field"><label>Speciality</label><select id="ndSpec">${DB.specialities.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></div>
    <div class="field"><label>Role</label><input id="ndRole" placeholder="e.g. Physician"></div>
    <div class="field"><label>Fee ₹ (demo)</label><input id="ndFee" type="number" min="0" step="50" value="500"></div>
   </div><p class="mt2"><button class="btn btn-primary" type="submit">Add doctor</button></p></form>
  <h2 class="mt2">Specialities — fees & timings</h2>
  <div style="overflow-x:auto"><table><thead><tr><th>Speciality</th><th>Fee from ₹</th><th>Timings</th><th>Action</th></tr></thead><tbody>${specRows}</tbody></table></div>
  <h2 class="mt2">Clinic information & opening hours</h2>
  <form class="form-card" id="clinicForm" style="margin:0;max-width:none" novalidate>
   <div class="field"><label>Address</label><input id="clAddr" value="${esc(DB.settings.address)}"></div>
   <div class="field"><label>Phone (demo)</label><input id="clPhone" value="${esc(DB.settings.phone)}"></div>
   <div class="field"><label>Email (demo)</label><input id="clEmail" value="${esc(DB.settings.email)}"></div>
   <h3>Opening hours</h3><div class="grid3" style="gap:12px">${hrs}</div>
   <p class="mt2"><button class="btn btn-primary" type="submit">Save clinic information</button></p></form>
  <p class="mt2 notice">Demo limitation: in a real deployment these records must live behind proper server authentication and a database. Never expose patient details publicly.</p>
 </div></section>`;
}
function initAdminPage(){
 const lf=$("#loginForm");
 if(lf) lf.onsubmit=e=>{e.preventDefault();
  const u=$("#lgUser").value.trim(), p=$("#lgPass").value;
  if(u===ADMIN.user&&p===ADMIN.pass){sessionStorage.setItem(SES_KEY,"1");route();toast("Signed in to the demo admin area.")}
  else $("#lgErr").classList.add("show");};
 if(!isAdmin())return;
 $("#logoutBtn")?.addEventListener("click",()=>{sessionStorage.removeItem(SES_KEY);route();toast("Signed out.")});
 $$("[data-act]").forEach(b=>b.onclick=()=>{const bk=DB.bookings.find(x=>x.ref===b.dataset.ref);if(bk){bk.status=b.dataset.act;save();route();toast(`Request ${b.dataset.ref} marked ${b.dataset.act}.`)}});
 $$("[data-save-doc]").forEach(b=>b.onclick=()=>{const d=docById(b.dataset.saveDoc);if(!d)return;const fee=$(`[data-fee="${d.id}"]`),tm=$(`[data-timings="${d.id}"]`);d.fee=Math.max(0,+fee.value||0);d.timings=tm.value.trim()||d.timings;save();toast(`Updated ${d.name}.`)});
 $$("[data-del-doc]").forEach(b=>b.onclick=()=>{if(!confirm("Remove this doctor from the demo?"))return;DB.doctors=DB.doctors.filter(x=>x.id!==b.dataset.delDoc);save();route();toast("Doctor removed.")});
 $$("[data-save-spec]").forEach(b=>b.onclick=()=>{const s=DB.specialities.find(x=>x.id===b.dataset.saveSpec);if(!s)return;s.fee=Math.max(0,+$(`[data-specfee="${s.id}"]`).value||0);s.timings=$(`[data-spectime="${s.id}"]`).value.trim()||s.timings;save();toast(`Updated ${s.name}.`)});
 $$("[data-del-spec]").forEach(b=>b.onclick=()=>{if(!confirm("Remove this speciality? Its doctors stay listed but will show no speciality."))return;DB.specialities=DB.specialities.filter(x=>x.id!==b.dataset.delSpec);save();route();toast("Speciality removed.")});
 $("#addDocForm")?.addEventListener("submit",e=>{e.preventDefault();const name=$("#ndName").value.trim();if(name.length<3){toast("Please enter the doctor name.");return}
  DB.doctors.push({id:"d"+Date.now(),name,spec:$("#ndSpec").value,role:$("#ndRole").value.trim()||"Doctor",qual:"MBBS (Demo)",exp:"— (demo)",fee:Math.max(0,+$("#ndFee").value||0),timings:"By appointment",img:"assets/doctor-m.jpg",bio:"Demo profile created in the admin area."});save();route();toast("Doctor added.")});
 $("#clinicForm")?.addEventListener("submit",e=>{e.preventDefault();DB.settings.address=$("#clAddr").value.trim();DB.settings.phone=$("#clPhone").value.trim();DB.settings.email=$("#clEmail").value.trim();$$("[data-hour]").forEach(i=>DB.settings.hours[i.dataset.hour]=i.value.trim());save();route();toast("Clinic information saved.")});
}

/* contact enquiry (demo, stored locally) */
document.addEventListener("submit",e=>{
 if(e.target.id!=="enquiryForm")return; e.preventDefault();
 const name=$("#eqName").value.trim(), phone=$("#eqPhone").value.replace(/[\s-]/g,"").replace(/^\+91/,""), msg=$("#eqMsg").value.trim();
 let ok=true;
 $("#eqNameErr").classList.toggle("show",!validName(name)); if(!validName(name))ok=false;
 $("#eqPhoneErr").classList.toggle("show",!validPhone(phone)); if(!validPhone(phone))ok=false;
 if(!ok)return;
 try{const k="aurelia_enquiries";const arr=JSON.parse(localStorage.getItem(k)||"[]");arr.push({name,phone,msg,at:new Date().toISOString()});localStorage.setItem(k,JSON.stringify(arr))}catch(err){}
 e.target.reset(); toast("Thank you — your enquiry was saved on this demo. The clinic will contact you.");
});
addEventListener("hashchange",route);
$("#year").textContent=new Date().getFullYear();
route();
