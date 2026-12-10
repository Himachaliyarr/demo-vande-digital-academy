import React, { useState } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ArrowUpRight, ArrowRight, Menu, X, Check, Clock3, MapPin, ChevronDown, GraduationCap, BriefcaseBusiness, MonitorPlay, MessageCircle } from 'lucide-react';
import { courses, highlights, faqs } from './data';
import { studentProjects, studentProjectFilters } from './studentProjects.js';
import { StudentCertifications, StudentGallery } from './StudentProofSections.jsx';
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
 const workActive=loc.pathname==='/student-work'||activeSection==='student-work';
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
  const sections=['method','student-work','about','contact'].map(id=>document.getElementById(id)).filter(Boolean);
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
      <Link to="/workshop" className="mega-menu-footer" onClick={()=>setCoursesOpen(false)}><span>Not sure where to start? Talk with an advisor.</span><ArrowUpRight size={16}/></Link>
     </div>
    </div>
    <a className={`nav-link${activeSection==='method'?' is-active':''}`} aria-current={activeSection==='method'?'location':undefined} href="/#method">Our Method</a>
    <a className={`nav-link${workActive?' is-active':''}`} aria-current={workActive?'location':undefined} href="/#student-work">Student Work</a>
    <a className={`nav-link${aboutActive?' is-active':''}`} aria-current={aboutActive?'location':undefined} href="/#about">About</a>
    <a className={`nav-link${activeSection==='contact'?' is-active':''}`} aria-current={activeSection==='contact'?'location':undefined} href="/#contact">Contact</a>
    <Link className={`nav-cta${loc.pathname==='/workshop'?' is-active':''}`} aria-current={loc.pathname==='/workshop'?'page':undefined} to="/workshop">Book a Workshop <ArrowUpRight size={16}/></Link>
   </nav>
  </div>
 </header>
}
function Footer(){return <footer className="footer" id="contact"><div className="container footer-grid"><div><Link to="/" className="brand footer-brand"><OptimizedImage name="vande-logo.png" className="brand-logo" alt="Vande Digital Academy" width="1145" height="951"/></Link><p>Practical training in video editing, digital marketing, performance marketing and AI content creation, based in Jodhpur.</p></div><div><b>Explore</b><Link to="/courses">All courses</Link><Link to="/learning-guides">Learning guides</Link><a href="/#method">Our method</a><a href="/#student-work">Student work</a></div><div><b>Visit us</b><p>24, Pal Link Rd, Kamla Nehru Nagar,<br/>Shyam Nagar, Jodhpur, Rajasthan</p><p>Mon–Sat · 9:00 AM–7:00 PM · Sunday closed</p></div><div><b>Talk to our team</b><a href="tel:+917976653204">+91 79766 53204</a><a href="mailto:contact@vandedigital.com">contact@vandedigital.com</a><a href="https://wa.me/917976653204" target="_blank" rel="noreferrer">WhatsApp advisor ↗</a><a href="https://www.instagram.com/vandedigital_academy/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.linkedin.com/company/vande-digital-academy/posts/?feedView=all" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://www.youtube.com/@VandeDigitalAcademy" target="_blank" rel="noopener noreferrer">YouTube</a><a href="https://www.facebook.com/people/Vande-Digital-Academy/61586468146176/" target="_blank" rel="noopener noreferrer">Facebook</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Vande Digital Academy</span><span>Built around practical learning.</span></div></footer>}
function CourseCard({course,i}){
 return <motion.article className="course-card" aria-labelledby={`course-title-${course.id}`} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} whileHover={{scale:1.015,transition:{duration:.24,ease:[.22,.68,0,1]}}} viewport={{once:true}} transition={{delay:i*.06}}>
  <div className="course-art"><OptimizedImage name={course.imageName} alt="" width={course.imageWidth} height={course.imageHeight} loading="lazy" decoding="async"/><span className="course-art-tag">{course.eyebrow}</span><span className="course-art-index">0{i+1}</span></div>
  <h3 id={`course-title-${course.id}`}>{course.title}</h3>
  <p>{course.description}</p>
  <div className="course-highlights"><span>You'll practise</span><ul>{course.skills.slice(0,3).map(skill=><li key={skill}>{skill}</li>)}</ul></div>
  <div className="course-meta"><span><Clock3 size={15}/>{course.duration}</span><span><MapPin size={15}/>{course.mode}</span></div>
  <div className="course-bottom"><b>{course.fee}</b><Link to={course.href}>Explore program <ArrowRight size={16}/></Link></div>
 </motion.article>
}
function ProjectCount({value}){
  const [count,setCount]=useState(0);
  const countRef=React.useRef(null);
  React.useEffect(()=>{
   const element=countRef.current;
   if(!element)return;
   const reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(reducedMotion||!('IntersectionObserver' in window)){setCount(value);return}
   let active=true;
   let animation;
   const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    import('gsap').then(({gsap})=>{
     if(!active)return;
     const progress={value:0};
     animation=gsap.to(progress,{value,duration:.7,ease:'power2.out',onUpdate:()=>setCount(Math.round(progress.value))});
    });
   },{threshold:.5});
   observer.observe(element);
   return()=>{active=false;observer.disconnect();animation?.kill()};
  },[value]);
  return <span ref={countRef}>{String(count).padStart(2,'0')}</span>
}
function StudentProjectCard({project,index}){
  return <motion.article
   className={`student-project-card${project.featured?' is-featured':''}`}
   aria-labelledby={`student-project-title-${project.id}`}
   initial={{opacity:0,y:14,scale:.99}}
   whileInView={{opacity:1,y:0,scale:1}}
   whileHover={{y:-4,scale:1.006}}
   whileTap={{scale:.995}}
   viewport={{once:true,amount:.15}}
   transition={{duration:.32,delay:index*.045}}
  >
   <div className="student-project-media">
    <OptimizedImage name={project.imageName} alt={project.imageAlt} width={project.imageWidth} height={project.imageHeight} loading="lazy" decoding="async"/>
    <span className="student-project-category">{project.category}</span>
    {project.featured&&<span className="student-project-featured">Featured</span>}
   </div>
   <div className="student-project-copy">
    <div className="student-project-kicker"><span>STUDENT PORTFOLIO</span><span>0{index+1}</span></div>
    <h3 id={`student-project-title-${project.id}`}>{project.title}</h3>
    <p>{project.description}</p>
    <dl className="student-project-details">
     <div><dt>Project format</dt><dd>{project.category}</dd></div>
     <div><dt>Published outcome</dt><dd>Portfolio project</dd></div>
    </dl>
   </div>
  </motion.article>
}
function ProjectShowcase({isPage=false}){
  const [activeFilter,setActiveFilter]=useState('all');
  const visibleProjects=activeFilter==='all'?studentProjects:studentProjects.filter(project=>project.filterId===activeFilter);
  const gridId=isPage?'student-project-grid-page':'student-project-grid-home';
  const titleId=isPage?'student-showcase-title-page':'student-showcase-title-home';
  return <section className={`portfolio-section student-showcase${isPage?' student-showcase-page':''}`} id={isPage?undefined:'student-work'} aria-labelledby={titleId}>
   <div className="container">
    {isPage&&<Breadcrumbs items={[{label:'Student work'}]}/>}
    <div className="section-heading student-showcase-heading">
     <div><div className="eyebrow">STUDENT PROJECTS</div>{isPage?<h1 id={titleId}>Leave with work<br/><em>you can show.</em></h1>:<h2 id={titleId}>Real projects.<br/><em>Built through practice.</em></h2>}</div>
     <p>Explore four published student video projects from Vande Digital Academy. Each card reflects the title and format shown in the academy’s public portfolio.</p>
    </div>
    <div className="student-project-proof">
     <div className="student-project-stat"><span className="student-project-stat-number" aria-hidden="true"><ProjectCount value={studentProjects.length}/></span><span>Published project examples</span></div>
     <div className="student-project-proof-item"><b>Hands-on practice</b><span>Work built during practical training</span></div>
     <div className="student-project-proof-item"><b>Mentor feedback</b><span>Review and revision are part of the learning process</span></div>
    </div>
    <div className="student-project-filterbar">
     <div className="student-project-filters" role="group" aria-label="Filter student projects by format">
      {studentProjectFilters.map(filter=><button key={filter.id} type="button" className={`student-project-filter${activeFilter===filter.id?' is-active':''}`} aria-pressed={activeFilter===filter.id} onClick={()=>setActiveFilter(filter.id)}>{filter.label}</button>)}
     </div>
     <span className="student-project-result-count" role="status" aria-live="polite">{visibleProjects.length} {visibleProjects.length===1?'project':'projects'}</span>
    </div>
    <div className="student-project-grid" id={gridId}>
     <AnimatePresence mode="popLayout" initial={false}>
      {visibleProjects.map((project,index)=><StudentProjectCard key={project.id} project={project} index={index}/>)}
     </AnimatePresence>
    </div>
    <p className="student-project-disclosure">The public project entries don’t list student names, course-completion status, project-specific software or individual career outcomes, so those details aren’t attributed here.</p>
    <div className="student-project-cta">
     <div><span className="eyebrow">YOUR NEXT STEP</span><h3>Build work you’ll be proud to show.</h3><p>Explore the video-editing program or visit a workshop to experience the practical learning approach.</p></div>
     <div className="student-project-cta-actions"><Link to="/courses/video-editing" className="btn btn-dark">Explore video editing <ArrowUpRight size={17}/></Link><Link to="/workshop" className="btn btn-outline">Book a workshop <ArrowRight size={17}/></Link></div>
    </div>
   </div>
  </section>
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
  <div className="stage-chip stage-chip-left"><MonitorPlay/>PROJECT BRIEF</div>
  <div className="stage-chip stage-chip-right"><ArrowUpRight/>MENTOR REVIEW</div>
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
   <div className="hero-bottom container">
    <span>VIDEO EDITING</span><i>*</i><span>DIGITAL MARKETING + AI</span><i>*</i><span>PERFORMANCE MARKETING</span><i>*</i><span>AI CONTENT CREATION</span>
   </div>
   <a className="hero-scroll-cue" href="#courses"><span>Scroll to explore</span><ChevronDown size={15}/></a>
  </section>
  <section className="section courses-section" id="courses">
   <div className="container">
    <div className="section-heading">
     <div><div className="eyebrow">COURSES</div><h2>Pick a course.<br/><em>Start making.</em></h2></div>
     <p>Compare course format, duration and listed fees. If you are unsure, ask us which course fits your goals.</p>
    </div>
    <div className="course-grid">{courses.map((course,index)=><CourseCard key={course.id} course={course} i={index}/>)}</div>
    <div className="section-link"><Link to="/courses">View all courses <ArrowUpRight size={17}/></Link></div>
   </div>
  </section>
  <section className="dark-section" id="method">
   <div className="container">
    <div className="section-heading light">
     <div><div className="eyebrow">HOW WE TEACH</div><h2>Learn the basics.<br/><em>Then practise.</em></h2></div>
     <p>Each lesson leads into a practical task. A mentor reviews the work; you refine it and try again.</p>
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
     <div className="value-list"><div><Check/> Hands-on practice and real workflows</div><div><Check/> Mentor feedback and revision cycles</div><div><Check/> Portfolio-focused learning outcomes</div></div>
     <Link to="/about" className="text-link">Get to know the academy <ArrowUpRight size={17}/></Link>
    </div>
   </div>
  </section>
  <ProjectShowcase/>
  <StudentCertifications/>
  <StudentGallery/>
  <section className="section outcomes-section">
   <div className="container outcomes-grid">
    <div><div className="eyebrow">AFTER THE COURSE</div><h2>Put your skills<br/><em>to use.</em></h2><p>The work you complete can give you examples to share with clients or employers.</p></div>
    <div className="outcome-list">
     <div><BriefcaseBusiness/><div><b>Freelancing</b><span>Build a portfolio and learn how to approach client briefs.</span></div><ArrowUpRight/></div>
     <div><MonitorPlay/><div><b>Creative & marketing roles</b><span>Prepare practical work to support job applications.</span></div><ArrowUpRight/></div>
     <div><MapPin/><div><b>Independent projects</b><span>Apply your skills to personal projects and local businesses.</span></div><ArrowUpRight/></div>
    </div>
   </div>
  </section>
  <section className="faq-section">
   <div className="container faq-grid">
    <div><div className="eyebrow">COMMON QUESTIONS</div><h2>Before you<br/><em>get started.</em></h2><p>Not sure which course fits? Tell us what you want to learn and we'll help you compare options.</p><Link to="/workshop" className="btn btn-dark">Talk to an advisor <ArrowUpRight size={17}/></Link></div>
    <div className="faq-list">{faqs.map(([question,answer],index)=><div className={`faq-item ${faq===index?'active':''}`} key={question}>
     <button aria-expanded={faq===index} aria-controls={`faq-answer-${index}`} onClick={()=>setFaq(faq===index?-1:index)}><span>{question}</span><ChevronDown size={18}/></button>
     {faq===index&&<p id={`faq-answer-${index}`}>{answer}</p>}
    </div>)}</div>
   </div>
  </section>
  <section className="cta-band">
   <div className="container cta-inner"><div><div className="eyebrow">COME SEE A CLASS</div><h2>See how we teach<br/><em>before you decide.</em></h2></div><Link to="/workshop" className="btn btn-dark">Book a free workshop <ArrowUpRight/></Link></div>
  </section>
 </>
}
function Courses(){
 return <main className="inner-page courses-page">
   <div className="container">
   <Breadcrumbs items={[{label:'Courses'}]}/>
   <div className="courses-intro">
    <div className="eyebrow">PROGRAMS / VANDE DIGITAL ACADEMY</div>
    <h1>Find your course.<br/><em>Start here.</em></h1>
    <p className="inner-intro">Compare each program's focus, published duration and listed fee. Delivery format and batch availability can vary, so confirm current details with the academy.</p>
   </div>
   <section className="course-grid" aria-label="Available courses">{courses.map((course,index)=><CourseCard key={course.id} course={course} i={index}/>)}</section>
   <aside className="course-advisor-card">
    <div><span className="eyebrow">NEED HELP CHOOSING?</span><h2>Talk through your options.</h2><p>Ask our Jodhpur team about course fit, current fees and upcoming batches.</p></div>
    <Link to="/workshop" className="btn btn-dark">Talk to an advisor <ArrowUpRight size={17}/></Link>
   </aside>
  </div>
 </main>
}
function CourseDetail(){const slug=useLocation().pathname.replace(/\/+$/,'').split('/').pop();const course=courses.find(c=>c.id===slug);if(!course)return <NotFound/>;return <main className="inner-page"><div className="container detail-wrap"><Breadcrumbs items={[{label:'Courses',to:'/courses'},{label:course.title}]}/><div className="eyebrow">{course.eyebrow}</div><h1>{course.title.split(' ').slice(0,-1).join(' ')}<br/><em>{course.title.split(' ').slice(-1)}</em></h1><p className="inner-intro">{course.description}</p><div className="detail-meta"><span><Clock3/>{course.duration}</span><span><MapPin/>{course.mode}</span><b>{course.fee}</b></div><div className="course-detail-image"><OptimizedImage name={course.imageName} alt={`${course.title} program at Vande Digital Academy`} width={course.imageWidth} height={course.imageHeight} loading="lazy" decoding="async"/></div><div className="detail-panel"><div><h2>What you'll build</h2><p>{course.outcome}</p></div><ul>{course.skills.map(s=><li key={s}><Check/>{s}</li>)}</ul></div><div className="detail-panel"><div><h2>Tools you'll work with</h2></div><div className="tool-pills">{course.tools.map(t=><span key={t}>{t}</span>)}</div></div><p className="related-guide">Continue learning: <Link to={course.guideHref}>{course.guideTitle}</Link></p><Link to="/workshop" className="btn btn-dark">Ask about this program <ArrowUpRight/></Link><p className="small-note">Details reflect the academy's published course information. Fees, formats, schedules and batch availability can change; confirm current details with the academy.</p></div></main>}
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
   const base=import.meta.env.VITE_API_URL||'http://localhost:5000';
   const response=await fetch(`${base}/api/leads`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await response.json();
   if(!response.ok)throw new Error(data.message||'Could not send enquiry');
   setSent(true);
   form.reset();
  }catch(err){
   setError(err.message+' — check that the API is running.');
  }finally{
   setBusy(false);
  }
 };
 return <main className="inner-page workshop-page">
  <div className="container">
   <Breadcrumbs items={[{label:'Workshop'}]}/>
   <div className="form-layout">
    <div className="workshop-copy">
    <div className="eyebrow">START WITH A CONVERSATION</div>
    <h1>Come see how a class<br/><em>works.</em></h1>
    <p className="inner-intro">Tell us what you want to learn. Our Jodhpur team can answer questions and help you compare courses.</p>
    <address className="contact-card"><MapPin/><span>24, Pal Link Rd, Kamla Nehru Nagar, Shyam Nagar, Jodhpur, Rajasthan</span><MessageCircle/><a href="tel:+917976653204">+91 79766 53204</a></address>
    <p className="contact-hours">Monday–Saturday · 9:00 AM–7:00 PM · Sunday closed · <a href="mailto:contact@vandedigital.com">contact@vandedigital.com</a></p>
    </div>
    <form className="lead-form" onSubmit={submit} aria-busy={busy}>
    <h2>Book a workshop / enquire</h2>
    <label>Full name<input name="name" autoComplete="name" required placeholder="Your name"/></label>
    <label>Mobile number<input name="phone" type="tel" inputMode="numeric" autoComplete="tel" required pattern="[0-9]{10}" placeholder="10-digit mobile number"/></label>
    <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com"/></label>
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
     <p className="inner-intro">Vande Digital Academy is based in Jodhpur. Its programs focus on hands-on practice, mentor feedback and portfolio-focused work across video editing, marketing and AI content creation.</p>
     <Link to="/courses" state={{scrollToTop:true}} className="btn btn-dark">Explore programs <ArrowUpRight size={17}/></Link>
    </div>
    <section className="detail-panel about-method" aria-labelledby="about-method-heading">
     <div><span className="eyebrow">HOW WE TEACH</span><h2 id="about-method-heading">A repeatable learning loop.</h2><p>Start with the idea, apply it to a practical task, then use mentor feedback to improve your work.</p></div>
     <ol>{highlights.map(([number,title,description])=><li key={number}><span>{number}</span><div><b>{title}</b><small>{description}</small></div></li>)}</ol>
    </section>
   </div>
   <figure className="about-photo"><OptimizedImage name="academy-mentor.jpg" alt="Mentor helping a student in the Vande Digital Academy lab" width="900" height="1600" loading="lazy" decoding="async"/><figcaption>Mentor guidance during practical work at the academy.</figcaption></figure>
   <aside className="about-visit-card">
    <div><span className="eyebrow">VISIT THE ACADEMY</span><h2>Learn in Jodhpur.</h2><p>24, Pal Link Rd, Kamla Nehru Nagar, Shyam Nagar, Jodhpur, Rajasthan</p><p>Mon–Sat · 9:00 AM–7:00 PM</p></div>
    <Link to="/workshop" className="btn btn-dark">Plan a visit <ArrowUpRight size={17}/></Link>
   </aside>
  </div>
 </main>
}
function StudentWork(){
 return <main className="inner-page student-work-page"><ProjectShowcase isPage/></main>
}
function NotFound(){
 return <div className="inner-page"><div className="container not-found-page">
  <div className="eyebrow">PAGE NOT FOUND</div>
  <h1>This page isn't here.</h1>
  <p className="inner-intro">The page may have moved or the address may be incorrect. Explore the academy's courses or return home.</p>
  <div className="not-found-links"><Link className="btn btn-dark" to="/">Go to home <ArrowUpRight size={17}/></Link><Link className="btn btn-outline" to="/courses">Explore courses <ArrowUpRight size={17}/></Link></div>
 </div></div>
}
function Admin(){const [token,setToken]=useState(()=>document.cookie.split('; ').some((cookie)=>cookie.startsWith('vande_csrf='))?'cookie':'');const [csrf,setCsrf]=useState(()=>decodeURIComponent(document.cookie.split('; ').find((cookie)=>cookie.startsWith('vande_csrf='))?.split('=').slice(1).join('=')||''));const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [leads,setLeads]=useState([]);const [error,setError]=useState('');const [tab,setTab]=useState('leads');const [busy,setBusy]=useState(false);const api=import.meta.env.VITE_API_URL||'http://localhost:5000';const load=async t=>{setBusy(true);setError('');try{const r=await fetch(`${api}/api/leads`,{credentials:'include'});const d=await r.json();if(!r.ok)throw new Error(d.message||'Unable to load leads');setLeads(d)}catch(e){setError(e.message)}finally{setBusy(false)}};React.useEffect(()=>{if(token)load(token)},[token]);const login=async e=>{e.preventDefault();setError('');try{const r=await fetch(`${api}/api/auth/login`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});const d=await r.json();if(!r.ok)throw new Error(d.message||'Login failed');setCsrf(d.csrfToken);setToken('cookie')}catch(e){setError(e.message)}};const logout=async()=>{try{await fetch(`${api}/api/auth/logout`,{method:'POST',credentials:'include',headers:{'X-CSRF-Token':csrf}})}finally{setToken('');setCsrf('');setLeads([])}};const updateLead=async(id,status)=>{try{const r=await fetch(`${api}/api/leads/${id}`,{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({status})});if(!r.ok)throw new Error('Could not update lead');load(token)}catch(e){setError(e.message)}};if(!token)return <main className="inner-page"><div className="container admin-login-wrap"><div className="eyebrow">VANDE / SECURE ADMIN</div><h1>Academy<br/><em>control room.</em></h1><form className="lead-form admin-login" onSubmit={login}><h2>Admin sign in</h2><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="btn btn-dark">Sign in <ArrowUpRight/></button>{error&&<p className="form-error" role="alert">{error}</p>}<small>First admin account must be created securely on the server. No default credentials are shipped.</small></form></div></main>;return <main className="inner-page"><div className="container admin-placeholder"><div className="admin-head"><div><div className="eyebrow">VANDE / ADMIN</div><h1>Academy<br/><em>control room.</em></h1></div><button className="btn btn-outline" onClick={logout}>Sign out</button></div><div className="admin-tabs">{['leads','courses','content'].map(value=><button key={value} type="button" className={tab===value?'selected':''} aria-pressed={tab===value} onClick={()=>setTab(value)}>{value==='leads'?`Enquiries (${leads.length})`:value[0].toUpperCase()+value.slice(1)}</button>)}</div>{error&&<p className="form-error" role="alert">{error}</p>}{tab==='leads'?<div className="admin-table-wrap">{busy?<p role="status" aria-live="polite">Loading enquiries…</p>:<table className="admin-table"><thead><tr><th>Name</th><th>Phone</th><th>Program</th><th>Received</th><th>Status</th></tr></thead><tbody>{leads.map(l=><tr key={l._id}><td>{l.name}</td><td>{l.phone}</td><td>{l.course||'—'}</td><td>{new Date(l.createdAt).toLocaleDateString()}</td><td><select value={l.status} onChange={e=>updateLead(l._id,e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></td></tr>)}</tbody></table>}{!busy&&leads.length===0&&<p>No enquiries yet.</p>}</div>:<div className="admin-content-note"><h2>{tab==='courses'?'Course management API':'Content publishing'}</h2><p>{tab==='courses'?'Course list and create/update endpoints are available in the API. A visual course editor is the next implementation step.':'Student work and blog publishing modules are planned for the next build iteration.'}</p></div>}</div></main>}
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
  const targets=document.querySelectorAll('.hero-copy,.hero-visual,.courses-section,.dark-section,.story-grid,.portfolio-section,.certification-section,.student-gallery-section,.outcomes-section,.faq-section,.cta-band,.inner-page .container');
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
 const routeProvidesMain=currentPath==='/courses'||courses.some(course=>currentPath===`/courses/${course.id}`)||['/workshop','/about','/student-work'].includes(currentPath)||currentPath==='/learning-guides'||currentPath.startsWith('/learning-guides/')||currentPath==='/admin'||currentPath.startsWith('/admin/');
 return <MotionConfig reducedMotion="user"><>
  <SEO/>
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <Header/>
  <div id="main-content" tabIndex="-1" role={routeProvidesMain?undefined:'main'}>
   <Routes><Route path="/" element={<Home/>}/><Route path="/courses" element={<Courses/>}/><Route path="/courses/:slug" element={<CourseDetail/>}/><Route path="/workshop" element={<Workshop/>}/><Route path="/about" element={<About/>}/><Route path="/student-work" element={<StudentWork/>}/><Route path="/learning-guides/*" element={<React.Suspense fallback={<main className="inner-page"><div className="container" role="status">Loading learning guide…</div></main>}><LearningGuides/></React.Suspense>}/><Route path="/admin/*" element={<Admin/>}/><Route path="*" element={<NotFound/>}/></Routes>
  </div>
  <Footer/>
  {!location.pathname.startsWith('/admin')&&<a className="whatsapp-float" href="https://wa.me/917976653204" target="_blank" rel="noreferrer" aria-label="Chat with a Vande advisor on WhatsApp"><MessageCircle size={19}/><span>Chat with an advisor</span></a>}
 </></MotionConfig>;
}
