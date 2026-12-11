import React, { useState } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ArrowUpRight, ArrowRight, Menu, X, Check, Clock3, MapPin, ChevronDown, GraduationCap, BriefcaseBusiness, MonitorPlay, MessageCircle } from 'lucide-react';
import { courses, highlights, faqs } from './data';
import { StudentCertifications, StudentGallery } from './StudentProofSections.jsx';
import ReviewsSection from './ReviewsSection.jsx';
import { login as adminLogin, logout as adminLogout, readCsrfToken } from './api/auth.js';
import { createLead, listLeads, updateLead as saveLeadStatus } from './api/leads.js';
import SEO from './seo.jsx';
import './original-media.css';

const LearningGuides = React.lazy(() => import('./LearningGuides.jsx'));
const photo = (name) => `/assets/${name}`;
function OptimizedImage({ name, ...props }) {
 const optimizedName=name.replace(/\.(?:jpe?g|png)$/i,'.webp');
 return <picture><source srcSet={photo(optimizedName)} type="image/webp"/><img src={photo(name)} {...props}/></picture>;
}
function Breadcrumbs({items}) {
 return <nav className="breadcrumbs" aria-label="Breadcrumb"><ol>
  <li><Link to="/">Home</Link></li>
  {items.map((item,index)=><li key={`${item.label}-${index}`}>{item.to?<Link to={item.to}>{item.label}</Link>:<span aria-current="page">{item.label}</span>}</li>)}
 </ol></nav>;
}
function Header(){
 const [open,setOpen]=useState(false);
 const [coursesOpen,setCoursesOpen]=useState(false);
 const [scrolled,setScrolled]=useState(false);
 const [activeSection,setActiveSection]=useState('');
 const loc=useLocation();
 const homeActive=loc.pathname==='/';
 const coursesActive=loc.pathname==='/courses'||loc.pathname.startsWith('/courses/');
 const aboutActive=loc.pathname==='/about'||activeSection==='about';
 React.useEffect(()=>{setOpen(false);setCoursesOpen(false)},[loc]);
 React.useEffect(()=>{
  const updateScroll=()=>{const compact=window.scrollY>24;setScrolled(current=>current===compact?current:compact)};
  updateScroll();
  window.addEventListener('scroll',updateScroll,{passive:true});
  return()=>window.removeEventListener('scroll',updateScroll);
 },[]);
 React.useEffect(()=>{
  if(!open)return;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previousOverflow};
 },[open]);
 React.useEffect(()=>{
  if(loc.pathname!=='/'){setActiveSection('');return}
  const sections=['method','about','contact'].map(id=>document.getElementById(id)).filter(Boolean);
  if(!('IntersectionObserver' in window)||sections.length===0)return;
  const observer=new IntersectionObserver(entries=>{
   const current=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(current)setActiveSection(current.target.id);
  },{threshold:[.15,.35,.55],rootMargin:'-18% 0px -58% 0px'});
  sections.forEach(section=>observer.observe(section));
  return()=>observer.disconnect();
 },[loc.pathname]);
 React.useEffect(()=>{
  if(!open&&!coursesOpen)return;
  const closeOnEscape=event=>{
   if(event.key==='Escape'){setOpen(false);setCoursesOpen(false)}
  };
  document.addEventListener('keydown',closeOnEscape);
  return()=>document.removeEventListener('keydown',closeOnEscape);
 },[open,coursesOpen]);
 return <header className={`header${scrolled?' is-scrolled':''}${open?' menu-open':''}`}>
  <div className="container nav">
   <Link to="/" className="brand"><OptimizedImage name="vande-logo.png" className="brand-logo" alt="Vande Digital Academy" width="1145" height="951"/></Link>
   <button className="mobile-toggle" type="button" onClick={()=>setOpen(!open)} aria-label={open?'Close navigation':'Open navigation'} aria-controls="primary-navigation" aria-expanded={open}>{open?<X/>:<Menu/>}</button>
   <nav id="primary-navigation" className={open?'nav-links show':'nav-links'} aria-label="Primary navigation">
    <Link to="/" state={{scrollToTop:true}} onClick={()=>{setOpen(false);setCoursesOpen(false)}} className={`nav-link${homeActive?' is-active':''}`} aria-current={homeActive?'page':undefined}>Home</Link>
    <div className={`nav-course-group${coursesOpen?' menu-active':''}`} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setCoursesOpen(false)}}>
     <Link to="/courses" state={{scrollToTop:true}} onClick={()=>setCoursesOpen(false)} className={`nav-link${coursesActive?' is-active':''}`} aria-current={coursesActive?'page':undefined}>Courses</Link>
     <button className="course-menu-toggle" type="button" aria-label="Browse course programs" aria-controls="course-mega-menu" aria-expanded={coursesOpen} onClick={()=>setCoursesOpen(!coursesOpen)}><ChevronDown size={15}/></button>
     <div id="course-mega-menu" className={`course-mega-menu${coursesOpen?' is-open':''}`} aria-hidden={!coursesOpen}>
      <div className="mega-menu-heading"><span>Explore programs</span><Link to="/courses" onClick={()=>setCoursesOpen(false)}>View all courses <ArrowUpRight size={15}/></Link></div>
      <div className="mega-menu-grid">{courses.map(course=><Link className="mega-course-link" key={course.id} to={course.href} onClick={()=>setCoursesOpen(false)}><span className="mega-course-icon"><GraduationCap size={17}/></span><span className="mega-course-copy"><b>{course.title}</b><small>{course.duration} · {course.mode}</small></span><ArrowRight className="mega-course-arrow" size={15}/></Link>)}</div>
      <Link to="/workshop" className="mega-menu-footer" onClick={()=>setCoursesOpen(false)}><span>Talk to an advisor</span><ArrowUpRight size={16}/></Link>
     </div>
    </div>
    <a className={`nav-link${activeSection==='method'?' is-active':''}`} aria-current={activeSection==='method'?'location':undefined} href="/#method">Our Method</a>
    <a className={`nav-link${aboutActive?' is-active':''}`} aria-current={aboutActive?'location':undefined} href="/#about">About</a>
    <a className={`nav-link${activeSection==='contact'?' is-active':''}`} aria-current={activeSection==='contact'?'location':undefined} href="/#contact">Contact</a>
    <Link className={`nav-cta${loc.pathname==='/workshop'?' is-active':''}`} aria-current={loc.pathname==='/workshop'?'page':undefined} to="/workshop">Book a Workshop <ArrowUpRight size={16}/></Link>
   </nav>
  </div>
 </header>
}
function Footer(){return <footer className="footer" id="contact"><div className="container footer-grid"><div><Link to="/" className="brand footer-brand"><OptimizedImage name="vande-logo.png" className="brand-logo" alt="Vande Digital Academy" width="1145" height="951"/></Link><p>Digital skills training in Jodhpur.</p></div><div><b>Explore</b><Link to="/courses">All courses</Link><Link to="/learning-guides">Learning guides</Link><a href="/#method">Our method</a></div><div><b>Visit us</b><p>24, Pal Link Rd, Kamla Nehru Nagar,<br/>Shyam Nagar, Jodhpur, Rajasthan</p><p>Mon–Sat · 9:00 AM–7:00 PM · Sunday closed</p></div><div><b>Talk to our team</b><a href="tel:+917976653204">+91 79766 53204</a><a href="mailto:contact@vandedigital.com">contact@vandedigital.com</a><a href="https://wa.me/917976653204" target="_blank" rel="noreferrer">WhatsApp advisor ↗</a><a href="https://www.instagram.com/vandedigital_academy/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.linkedin.com/company/vande-digital-academy/posts/?feedView=all" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://www.youtube.com/@VandeDigitalAcademy" target="_blank" rel="noopener noreferrer">YouTube</a><a href="https://www.facebook.com/people/Vande-Digital-Academy/61586468146176/" target="_blank" rel="noopener noreferrer">Facebook</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Vande Digital Academy</span></div></footer>}
function CourseCard({course,i}){
 return <motion.article className="course-card" aria-labelledby={`course-title-${course.id}`} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} whileHover={{y:-3,transition:{duration:.18,ease:[.22,.68,0,1]}}} viewport={{once:true}} transition={{delay:i*.06}}>
  <div className="course-art"><OptimizedImage name={course.imageName} alt="" width={course.imageWidth} height={course.imageHeight} loading="lazy" decoding="async"/></div>
  <h3 id={`course-title-${course.id}`}>{course.title}</h3>
  <div className="course-meta"><span><Clock3 size={15}/><span>{course.duration}</span></span><span><MapPin size={15}/><span>{course.mode}</span></span></div>
  <div className="course-bottom"><b>{course.fee}</b><Link to={course.href}>Explore program <ArrowRight size={16}/></Link></div>
 </motion.article>
}
const heroSlides=[
 {id:'studio',imageName:'academy-hero.png',imageWidth:1335,imageHeight:1178,alt:'Vande Digital Academy editing studio in Jodhpur',caption:'Practical learning in Jodhpur.'},
 {id:'classroom',imageName:'gallery-classroom.jpg',imageWidth:1600,imageHeight:1067,alt:'Students taking part in a classroom learning session at Vande Digital Academy.',caption:'Learning together in the classroom.'},
 {id:'editing',imageName:'gallery-editing-session.jpg',imageWidth:1600,imageHeight:900,alt:'Student practising video editing at a workstation at Vande Digital Academy.',caption:'Build skills through hands-on practice.'},
 {id:'academy',imageName:'academy-students.jpg',imageWidth:1600,imageHeight:1067,alt:'Students at Vande Digital Academy in Jodhpur.',caption:'A focused learning environment.'},
];
function HeroPhotoCarousel(){
 const [activeIndex,setActiveIndex]=useState(0);
 const [isFocused,setIsFocused]=useState(false);
 const [reducedMotion,setReducedMotion]=useState(()=>Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches));
 const activeSlide=heroSlides[activeIndex];
 const backgroundSlide=heroSlides[(activeIndex+1)%heroSlides.length];

 React.useEffect(()=>{
  const media=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!media)return;
  const updatePreference=()=>setReducedMotion(media.matches);
  media.addEventListener('change',updatePreference);
  return()=>media.removeEventListener('change',updatePreference);
 },[]);
 React.useEffect(()=>{
  if(isFocused||reducedMotion)return;
  const timer=window.setInterval(()=>setActiveIndex(index=>(index+1)%heroSlides.length),2000);
  return()=>window.clearInterval(timer);
 },[isFocused,reducedMotion]);

 return <div className="hero-stage" role="region" aria-label="Academy photo carousel. Focus to pause automatic rotation." aria-roledescription="carousel" tabIndex={0}
  onFocus={()=>setIsFocused(true)}
  onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setIsFocused(false)}}
 >
  <div className="stage-photo-back" aria-hidden="true">
   <AnimatePresence initial={false}>
    <motion.div className="stage-photo-back-slide" key={backgroundSlide.id} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.8,ease:[.42,0,.58,1]}}>
     <OptimizedImage name={backgroundSlide.imageName} alt="" width={backgroundSlide.imageWidth} height={backgroundSlide.imageHeight} decoding="async"/>
    </motion.div>
   </AnimatePresence>
  </div>
  <div className="stage-photo">
   <AnimatePresence initial={false}>
    <motion.div className="stage-photo-slide" key={activeSlide.id} initial={{opacity:0,scale:1.025}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.99}} transition={{duration:.85,ease:[.42,0,.58,1]}}>
     <OptimizedImage name={activeSlide.imageName} alt={activeSlide.alt} width={activeSlide.imageWidth} height={activeSlide.imageHeight} fetchPriority={activeIndex===0?'high':undefined} decoding="async"/>
    </motion.div>
   </AnimatePresence>
   <span className="stage-index">VANDE / JODHPUR</span>
   <div className="stage-caption">
    <div>VANDE DIGITAL ACADEMY<b>{activeSlide.caption}</b></div>
   </div>
  </div>
 </div>;
}
function Home(){
 const [faq,setFaq]=useState(0);
 return <>
  <section className="hero hero-v2">
   <div className="hero-grid"/>
   <div className="container hero-inner hero-v2-inner">
    <div className="hero-copy">
     <div className="eyebrow"><span/> PRACTICAL CLASSES IN JODHPUR</div>
     <h1>Don't Just Learn a Skill.<br/>Learn How <em>Real Work Is Done.</em></h1>
     <p>Vande Digital Academy teaches practical digital skills in Jodhpur. Build portfolio-focused projects, practise real workflows and receive feedback from a mentor as you improve.</p>
     <div className="hero-actions">
      <Link to="/courses" className="btn btn-dark">Explore courses <ArrowUpRight size={18}/></Link>
      <Link to="/workshop" className="btn btn-outline">Book a free workshop <ArrowRight size={17}/></Link>
     </div>
     <div className="hero-proof">
      <div className="proof-icon"><GraduationCap/></div>
      <div><b>Project-led learning</b><span>Practice / Feedback / Improve</span></div>
      <div className="proof-divider"/>
      <div><b>Classes in Jodhpur</b><span>Talk with our team before you join</span></div>
     </div>
    </div>
    <div className="hero-visual">
     <HeroPhotoCarousel/>
    </div>
   </div>
  </section>
  <section className="section courses-section" id="courses">
   <div className="container">
    <div className="section-heading">
     <div><h2>Courses</h2></div>
    </div>
    <div className="course-grid">{courses.map((course,index)=><CourseCard key={course.id} course={course} i={index}/>)}</div>
    <div className="section-link"><Link to="/courses">View all courses <ArrowUpRight size={17}/></Link></div>
   </div>
  </section>
  <section className="dark-section" id="method">
   <div className="container">
    <div className="section-heading light">
     <div><div className="eyebrow">HOW WE TEACH</div><h2>Learn the basics.<br/><em>Then practise.</em></h2></div>
    </div>
    <div className="method-grid">{highlights.map(([number,title,description])=><div className="method-step" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></div>)}</div>
    <div className="method-line"><span>LEARN</span><b>→</b><span>APPLY</span><b>→</b><span>GET FEEDBACK</span><b>→</b><span>IMPROVE</span><b>→</b><span>REPEAT</span></div>
   </div>
  </section>
  <section className="section story-section" id="about">
   <div className="container story-grid">
    <div className="story-image"><OptimizedImage name="academy-students.jpg" alt="Vande Digital Academy classroom in Jodhpur" width="1600" height="1067" loading="lazy" decoding="async"/><div className="image-caption">Vande Digital Academy, Jodhpur.</div></div>
    <div className="story-copy">
     <div className="eyebrow">OUR APPROACH</div><h2>Learn the tools.<br/><em>Use them on real briefs.</em></h2>
     <p className="lead">Tools are part of the job. So are planning, revisions and delivery. Students practise each step while building portfolio pieces.</p>
     <Link to="/about" className="text-link">Get to know the academy <ArrowUpRight size={17}/></Link>
    </div>
   </div>
  </section>
  <StudentCertifications/>
  <StudentGallery/>
  <section className="section outcomes-section">
   <div className="container outcomes-grid">
    <div><div className="eyebrow">AFTER THE COURSE</div><h2>Put your skills<br/><em>to use.</em></h2></div>
    <div className="outcome-list">
     <div><BriefcaseBusiness/><div><b>Freelancing</b><span>Build a portfolio and learn how to approach client briefs.</span></div><ArrowUpRight/></div>
     <div><MonitorPlay/><div><b>Creative & marketing roles</b><span>Prepare practical work to support job applications.</span></div><ArrowUpRight/></div>
     <div><MapPin/><div><b>Independent projects</b><span>Apply your skills to personal projects and local businesses.</span></div><ArrowUpRight/></div>
    </div>
   </div>
  </section>
  <section className="faq-section">
   <div className="container faq-grid">
    <div><div className="eyebrow">COMMON QUESTIONS</div><h2>Before you<br/><em>get started.</em></h2><Link to="/workshop" className="btn btn-dark">Talk to an advisor <ArrowUpRight size={17}/></Link></div>
    <div className="faq-list">{faqs.map(([question,answer],index)=><div className={`faq-item ${faq===index?'active':''}`} key={question}>
     <button aria-expanded={faq===index} aria-controls={`faq-answer-${index}`} onClick={()=>setFaq(faq===index?-1:index)}><span>{question}</span><ChevronDown size={18}/></button>
     {faq===index&&<p id={`faq-answer-${index}`}>{answer}</p>}
    </div>)}</div>
   </div>
  </section>
  <ReviewsSection/>
 </>
}
function Courses(){
 return <main className="inner-page courses-page">
   <div className="container">
   <Breadcrumbs items={[{label:'Courses'}]}/>
   <div className="courses-intro">
    <h1>Choose a course</h1>
    <p className="inner-intro">Compare course focus, duration and listed fees. Confirm current formats and batches with the academy.</p>
   </div>
   <section className="course-grid" aria-label="Available courses">{courses.map((course,index)=><CourseCard key={course.id} course={course} i={index}/>)}</section>
   <aside className="course-advisor-card">
    <div><h2>Need help choosing?</h2><p>Ask about course fit, fees or upcoming batches.</p></div>
    <Link to="/workshop" className="btn btn-dark">Talk to an advisor <ArrowUpRight size={17}/></Link>
   </aside>
  </div>
 </main>
}
function CourseDetail(){const slug=useLocation().pathname.replace(/\/+$/,'').split('/').pop();const course=courses.find(c=>c.id===slug);if(!course)return <NotFound/>;return <main className="inner-page"><div className="container detail-wrap"><Breadcrumbs items={[{label:'Courses',to:'/courses'},{label:course.title}]}/><div className="eyebrow">{course.eyebrow}</div><h1>{course.title.split(' ').slice(0,-1).join(' ')}<br/><em>{course.title.split(' ').slice(-1)}</em></h1><p className="inner-intro">{course.description}</p><div className="detail-meta"><span><Clock3/>{course.duration}</span><span><MapPin/>{course.mode}</span><b>{course.fee}</b></div><div className="course-detail-image"><OptimizedImage name={course.imageName} alt={`${course.title} program at Vande Digital Academy`} width={course.imageWidth} height={course.imageHeight} loading="lazy" decoding="async"/></div><div className="detail-panel"><div><h2>What you'll build</h2><p>{course.outcome}</p></div><ul>{course.skills.map(s=><li key={s}><Check/>{s}</li>)}</ul></div><div className="detail-panel"><div><h2>Tools you'll work with</h2></div><div className="tool-pills">{course.tools.map(t=><span key={t}>{t}</span>)}</div></div><p className="related-guide">Continue learning: <Link to={course.guideHref}>{course.guideTitle}</Link></p><Link to="/workshop" className="btn btn-dark">Ask about this program <ArrowUpRight/></Link><p className="small-note">Confirm current fees, formats and batch dates with the academy.</p></div></main>}
function Workshop(){
 const [sent,setSent]=useState(false);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const submit=async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  setBusy(true);
  setError('');
  const formData=new FormData(form);
  const payload=Object.fromEntries(formData.entries());
  try{
   await createLead(payload);
   setSent(true);
   form.reset();
  }catch(err){
   setError(err.message);
  }finally{
   setBusy(false);
  }
 };
 return <main className="inner-page workshop-page">
  <div className="container">
   <Breadcrumbs items={[{label:'Workshop'}]}/>
   <div className="form-layout">
    <div className="workshop-copy">
    <h1>Visit a class</h1>
    <address className="contact-card"><MapPin/><span>24, Pal Link Rd, Kamla Nehru Nagar, Shyam Nagar, Jodhpur, Rajasthan</span><MessageCircle/><a href="tel:+917976653204">+91 79766 53204</a></address>
    <p className="contact-hours">Monday–Saturday · 9:00 AM–7:00 PM · Sunday closed · <a href="mailto:contact@vandedigital.com">contact@vandedigital.com</a></p>
    </div>
    <form className="lead-form" onSubmit={submit} aria-busy={busy}>
    <h2>Workshop &amp; course enquiry</h2>
    <label>Full name<input name="name" autoComplete="name" required/></label>
    <label>Mobile number<input name="phone" type="tel" inputMode="numeric" autoComplete="tel" required pattern="[0-9]{10}" placeholder="10-digit mobile number"/></label>
    <label>Email address<input name="email" type="email" autoComplete="email"/></label>
    <label>Interested program<select name="course" defaultValue=""><option value="" disabled>Select a program</option>{courses.map(course=><option key={course.id}>{course.title}</option>)}</select></label>
    <label>Current profile<select name="profile" defaultValue="Student"><option>Student</option><option>Working professional</option><option>Business owner</option><option>Freelancer</option><option>Other</option></select></label>
    <button className="btn btn-dark" type="submit" disabled={busy}>{busy?'Sending…':'Send enquiry'} <ArrowUpRight/></button>
    {sent&&<p className="form-success" role="status">Thank you. Your enquiry has been received.</p>}
    {error&&<p className="form-error" role="alert">{error}</p>}
    <small>By submitting, you agree that the academy may contact you about your enquiry.</small>
    </form>
   </div>
  </div>
 </main>
}
function About(){
 return <main className="inner-page about-page">
  <div className="container">
   <Breadcrumbs items={[{label:'About'}]}/>
   <div className="about-intro">
    <div>
     <div className="eyebrow">ABOUT VANDE</div>
     <h1>Built around<br/><em>practical learning.</em></h1>
     <p className="inner-intro">Based in Jodhpur, Vande teaches video editing, marketing and AI through hands-on projects and mentor feedback.</p>
     <Link to="/courses" state={{scrollToTop:true}} className="btn btn-dark">Explore programs <ArrowUpRight size={17}/></Link>
    </div>
    <section className="detail-panel about-method" aria-labelledby="about-method-heading">
     <div><span className="eyebrow">HOW WE TEACH</span><h2 id="about-method-heading">A repeatable learning loop.</h2></div>
     <ol>{highlights.map(([number,title,description])=><li key={number}><span>{number}</span><div><b>{title}</b><small>{description}</small></div></li>)}</ol>
    </section>
   </div>
   <figure className="about-photo"><OptimizedImage name="academy-mentor.jpg" alt="Mentor helping a student in the Vande Digital Academy lab" width="900" height="1600" loading="lazy" decoding="async"/></figure>
   <aside className="about-visit-card">
    <div><span className="eyebrow">VISIT THE ACADEMY</span><h2>Meet us in Jodhpur.</h2><p>24, Pal Link Rd, Kamla Nehru Nagar, Shyam Nagar, Jodhpur, Rajasthan</p><p>Mon–Sat · 9:00 AM–7:00 PM</p></div>
    <Link to="/workshop" className="btn btn-dark">Plan a visit <ArrowUpRight size={17}/></Link>
   </aside>
  </div>
 </main>
}
function NotFound(){
 return <div className="inner-page"><div className="container not-found-page">
  <h1>Page not found</h1>
  <div className="not-found-links"><Link className="btn btn-dark" to="/">Go to home <ArrowUpRight size={17}/></Link><Link className="btn btn-outline" to="/courses">Explore courses <ArrowUpRight size={17}/></Link></div>
 </div></div>
}
function Admin() {
  const [csrf, setCsrf] = useState(readCsrfToken);
  const [token, setToken] = useState(() => readCsrfToken() ? 'cookie' : '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [leads, setLeads] = useState([]);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('leads');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true);
    setError('');
    try {
      const data = await listLeads();
      setLeads(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  React.useEffect(() => {
    if (token) void load();
  }, [token]);

  const login = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await adminLogin({ email, password });
      setCsrf(response.csrfToken);
      setToken('cookie');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const logout = async () => {
    setError('');
    try {
      await adminLogout(csrf);
      setToken('');
      setCsrf('');
      setLeads([]);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const updateLead = async (id, status) => {
    setError('');
    try {
      await saveLeadStatus(id, status, csrf);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (!token) {
    return <main className="inner-page">
      <div className="container admin-login-wrap">
        <h1>Admin sign in</h1>
        <form className="lead-form admin-login" onSubmit={login}>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required/></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required/></label>
          <button className="btn btn-dark">Sign in <ArrowUpRight/></button>
          {error && <p className="form-error" role="alert">{error}</p>}
          <small>Create the first admin account on the server.</small>
        </form>
      </div>
    </main>;
  }

  return <main className="inner-page">
    <div className="container admin-placeholder">
      <div className="admin-head">
        <div>
          <h1>Admin dashboard</h1>
        </div>
        <button className="btn btn-outline" onClick={logout}>Sign out</button>
      </div>
      <div className="admin-tabs">
        {['leads', 'courses', 'content'].map((value) => <button key={value} type="button" className={tab === value ? 'selected' : ''} aria-pressed={tab === value} onClick={() => setTab(value)}>
          {value === 'leads' ? `Enquiries (${leads.length})` : value[0].toUpperCase() + value.slice(1)}
        </button>)}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {tab === 'leads'
        ? <div className="admin-table-wrap">
          {busy
            ? <p role="status" aria-live="polite">Loading enquiries…</p>
            : <table className="admin-table">
              <thead><tr><th>Name</th><th>Phone</th><th>Program</th><th>Received</th><th>Status</th></tr></thead>
              <tbody>{leads.map((lead) => <tr key={lead._id}>
                <td>{lead.name}</td>
                <td>{lead.phone}</td>
                <td>{lead.course || '—'}</td>
                <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                <td><select value={lead.status} onChange={(event) => updateLead(lead._id, event.target.value)}>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="closed">Closed</option>
                </select></td>
              </tr>)}</tbody>
            </table>}
          {!busy && leads.length === 0 && <p>No enquiries yet.</p>}
        </div>
        : <div className="admin-content-note">
          <p>{tab === 'courses' ? 'Course editing is not available yet.' : 'Content publishing is not available yet.'}</p>
        </div>}
    </div>
  </main>;
}
export default function App(){
 const location=useLocation();
 React.useEffect(()=>{
  if(location.hash){
   const targetId=decodeURIComponent(location.hash.slice(1));
   const frame=requestAnimationFrame(()=>document.getElementById(targetId)?.scrollIntoView());
   return()=>cancelAnimationFrame(frame);
  }
  if(location.state?.scrollToTop&&window.scrollY>0)window.scrollTo({top:0,left:0,behavior:'auto'});
 },[location.pathname,location.hash,location.state]);
 React.useEffect(()=>{
  const targets=document.querySelectorAll('.hero-copy,.hero-visual,.courses-section,.dark-section,.story-grid,.certification-section,.student-gallery-section,.outcomes-section,.faq-section,.inner-page .container');
  targets.forEach(el=>el.classList.add('reveal-ready'));
  if(!('IntersectionObserver' in window)){targets.forEach(el=>el.classList.add('is-visible'));return}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:0.12,rootMargin:'0px 0px -5% 0px'});
  targets.forEach(el=>observer.observe(el));
  return()=>observer.disconnect();
 },[location.pathname]);
 React.useEffect(()=>{
  const magneticTargets=document.querySelectorAll('.btn,.nav-cta,.whatsapp-float');
  const moveMagnet=event=>{
   if(event.pointerType==='touch'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const bounds=event.currentTarget.getBoundingClientRect();
   const x=Math.max(-6,Math.min(6,(event.clientX-bounds.left-bounds.width/2)*.08));
   const y=Math.max(-5,Math.min(5,(event.clientY-bounds.top-bounds.height/2)*.08));
   event.currentTarget.style.setProperty('--magnet-x',`${x}px`);
   event.currentTarget.style.setProperty('--magnet-y',`${y}px`);
  };
  const clearMagnet=event=>{
   event.currentTarget.style.removeProperty('--magnet-x');
   event.currentTarget.style.removeProperty('--magnet-y');
  };
  magneticTargets.forEach(target=>{target.addEventListener('pointermove',moveMagnet);target.addEventListener('pointerleave',clearMagnet)});
  return()=>{
   magneticTargets.forEach(target=>{target.removeEventListener('pointermove',moveMagnet);target.removeEventListener('pointerleave',clearMagnet)});
  };
 },[location.pathname]);
 const currentPath=location.pathname.replace(/\/+$/,'')||'/';
 const routeProvidesMain=currentPath==='/courses'||courses.some(course=>currentPath===`/courses/${course.id}`)||['/workshop','/about'].includes(currentPath)||currentPath==='/learning-guides'||currentPath.startsWith('/learning-guides/')||currentPath==='/admin'||currentPath.startsWith('/admin/');
 return <MotionConfig reducedMotion="user"><>
  <SEO/>
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <Header/>
  <div id="main-content" tabIndex="-1" role={routeProvidesMain?undefined:'main'}>
   <Routes><Route path="/" element={<Home/>}/><Route path="/courses" element={<Courses/>}/><Route path="/courses/:slug" element={<CourseDetail/>}/><Route path="/workshop" element={<Workshop/>}/><Route path="/about" element={<About/>}/><Route path="/learning-guides/*" element={<React.Suspense fallback={<main className="inner-page"><div className="container" role="status">Loading learning guide…</div></main>}><LearningGuides/></React.Suspense>}/><Route path="/admin/*" element={<Admin/>}/><Route path="*" element={<NotFound/>}/></Routes>
  </div>
  <Footer/>
  {!location.pathname.startsWith('/admin')&&<a className="whatsapp-float" href="https://wa.me/917976653204" target="_blank" rel="noreferrer" aria-label="Chat with a Vande advisor on WhatsApp"><MessageCircle size={19}/><span>Chat with an advisor</span></a>}
 </></MotionConfig>;
}
