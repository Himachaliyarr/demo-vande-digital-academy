import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { studentProjects } from './studentProjects.js';

const photo = (name) => `/assets/${name}`;

function OptimizedImage({ name, ...props }) {
  const optimizedName = name.replace(/\.(?:jpe?g|png)$/i, '.webp');
  return <picture><source srcSet={photo(optimizedName)} type="image/webp"/><img src={photo(name)} {...props}/></picture>;
}

const certificates = [
  { id: 'certificate-01', title: 'Certificate presentation', imageName: 'certificate-presentation-01.jpg', imageWidth: 1600, imageHeight: 1838, alt: 'Students presenting a certificate at Vande Digital Academy.' },
  { id: 'certificate-04', title: 'Certificate presentation', imageName: 'certificate-presentation-04.jpg', imageWidth: 1600, imageHeight: 1910, alt: 'A student presenting a certificate with an academy mentor.' },
  { id: 'certificate-05', title: 'Certificate presentation', imageName: 'certificate-presentation-05.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students presenting certificates at the academy.' },
  { id: 'certificate-06', title: 'Certificate presentation', imageName: 'certificate-presentation-06.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students sharing a certificate presentation moment.' },
  { id: 'certificate-07', title: 'Certificate presentation', imageName: 'certificate-presentation-07.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students presenting their certificates at Vande Digital Academy.' },
];

const classroomPhotos = [
  { id: 'editing-session', title: 'Practising video editing', imageName: 'gallery-editing-session.jpg', imageWidth: 1600, imageHeight: 900, alt: 'Student practising video editing at a workstation.', aspect: '16 / 10', categories: ['classroom'] },
  { id: 'student-coding', title: 'Building digital skills', imageName: 'gallery-student-coding.jpg', imageWidth: 900, imageHeight: 1600, alt: 'Student working on a computer during practical training.', aspect: '4 / 5', categories: ['classroom'] },
  { id: 'classroom', title: 'Learning together', imageName: 'gallery-classroom.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students taking part in a classroom learning session.', aspect: '4 / 3', categories: ['classroom'] },
  { id: 'peer-review', title: 'Reviewing practical work', imageName: 'gallery-peer-review.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students reviewing work together during a practical class.', aspect: '16 / 10', categories: ['classroom'] },
  { id: 'mentor-support', title: 'Mentor guidance', imageName: 'gallery-mentor-support.jpg', imageWidth: 900, imageHeight: 1600, alt: 'Mentor supporting a student during hands-on practice.', aspect: '4 / 5', categories: ['classroom'] },
  { id: 'student-community', title: 'The Vande learning community', imageName: 'gallery-student-community.png', imageWidth: 1451, imageHeight: 1084, alt: 'Students and team members at Vande Digital Academy.', aspect: '4 / 3', categories: ['classroom'] },
];

const achievementPhotos = [
  { id: 'certificate-03', title: 'A student achievement', imageName: 'certificate-presentation-03.jpg', imageWidth: 960, imageHeight: 856, alt: 'Student presenting an achievement certificate.', aspect: '4 / 3', categories: ['achievement'] },
  { id: 'certificate-02', title: 'A bootcamp award moment', imageName: 'certificate-presentation-02.jpg', imageWidth: 1600, imageHeight: 1957, alt: 'Students celebrating an award at an academy bootcamp event.', aspect: '4 / 5', categories: ['achievement', 'workshop'] },
];

const galleryItems = [
  ...classroomPhotos,
  ...achievementPhotos,
  ...certificates.map((item, index) => ({
    ...item,
    title: 'Certificate presentation',
    aspect: index < 2 ? '4 / 5' : '4 / 3',
    categories: ['certification'],
  })),
  ...studentProjects.map((project) => ({
    id: `project-${project.id}`,
    title: project.title,
    imageName: project.imageName,
    imageWidth: project.imageWidth,
    imageHeight: project.imageHeight,
    alt: project.imageAlt,
    aspect: '4 / 5',
    categories: ['projects'],
  })),
];

const galleryFilters = [
  { id: 'all', label: 'All photos' },
  { id: 'classroom', label: 'Classroom training' },
  { id: 'achievement', label: 'Student achievements' },
  { id: 'workshop', label: 'Workshop events' },
  { id: 'certification', label: 'Certifications' },
  { id: 'projects', label: 'Project showcase' },
];

function PhotoLightbox({ items, activeIndex, setActiveIndex }) {
  const dialogRef = useRef(null);
  const isOpen = activeIndex !== null;
  const activePhoto = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    const focusFrame = window.requestAnimationFrame(() => dialog?.focus());
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((index) => (index + 1) % items.length);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((index) => (index + items.length - 1) % items.length);
      } else if (event.key === 'Tab' && dialog) {
        const focusable = [...dialog.querySelectorAll('button:not(:disabled)')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isOpen, items.length, setActiveIndex]);

  if (!activePhoto) return null;

  return <div className="student-lightbox-backdrop" onMouseDown={(event) => {
    if (event.target === event.currentTarget) setActiveIndex(null);
  }}>
    <div className="student-lightbox" role="dialog" aria-modal="true" aria-labelledby="student-lightbox-title" tabIndex="-1" ref={dialogRef}>
      <div className="student-lightbox-heading">
        <div>
          <span className="eyebrow">VANDE DIGITAL ACADEMY</span>
          <h2 id="student-lightbox-title">{activePhoto.title}</h2>
        </div>
        <button type="button" className="student-lightbox-close" onClick={() => setActiveIndex(null)} aria-label="Close photo preview"><X size={20}/></button>
      </div>
      <div className="student-lightbox-image">
        <OptimizedImage name={activePhoto.imageName} alt={activePhoto.alt} width={activePhoto.imageWidth} height={activePhoto.imageHeight} decoding="async"/>
      </div>
      <div className="student-lightbox-footer">
        <p>{activePhoto.alt}</p>
        {items.length > 1&&<div className="student-lightbox-controls">
          <button type="button" onClick={() => setActiveIndex((index) => (index + items.length - 1) % items.length)} aria-label="Previous photo"><ArrowLeft size={18}/></button>
          <span aria-live="polite">{activeIndex + 1} of {items.length}</span>
          <button type="button" onClick={() => setActiveIndex((index) => (index + 1) % items.length)} aria-label="Next photo"><ArrowRight size={18}/></button>
        </div>}
      </div>
    </div>
  </div>;
}

export function StudentCertifications() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState(null);
  const activeCertificate = certificates[activeIndex];

  const moveCertificate = (direction) => {
    setActiveIndex((index) => (index + direction + certificates.length) % certificates.length);
  };

  return <section className="section student-certification-section certification-section" id="student-certifications" aria-labelledby="student-certifications-title">
    <div className="container">
      <div className="student-proof-heading">
        <div>
          <span className="eyebrow">STUDENT CERTIFICATIONS</span>
          <h2 id="student-certifications-title">Practice worth<br/><em>recognizing.</em></h2>
        </div>
        <p>Vande Digital Academy describes its Certificate of Completion as recognition of practical learning and project-based skills.</p>
      </div>
      <div className="certification-feature">
        <div className="certificate-carousel">
          <div className="certificate-photo-stage">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div className="certificate-photo-slide" key={activeCertificate.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .22 }}>
                <OptimizedImage name={activeCertificate.imageName} alt={activeCertificate.alt} width={activeCertificate.imageWidth} height={activeCertificate.imageHeight} loading="lazy" decoding="async"/>
              </motion.div>
            </AnimatePresence>
            <span className="certificate-photo-badge">Certificate presentation</span>
          </div>
          <div className="certificate-carousel-controls">
            <span aria-live="polite" aria-atomic="true">Photo {activeIndex + 1} of {certificates.length}</span>
            <div className="certificate-carousel-actions">
              <button type="button" onClick={() => moveCertificate(-1)} aria-label="Previous certificate photo"><ArrowLeft size={18}/></button>
              <button type="button" onClick={() => moveCertificate(1)} aria-label="Next certificate photo"><ArrowRight size={18}/></button>
              <button type="button" className="btn btn-dark certificate-view-button" onClick={() => setPreviewIndex(activeIndex)}>View certificate <ArrowUpRight size={16}/></button>
            </div>
          </div>
        </div>
        <div className="certification-feature-copy">
          <div className="certificate-proof-mark" aria-hidden="true">V</div>
          <span className="eyebrow">LEARNING RECOGNITION</span>
          <h3>Certificate of Completion</h3>
          <p>Recognizing practical learning and project-based skills, with published student certificate presentations to explore.</p>
          <div className="certificate-qualities">
            <span>Practical learning</span>
            <span>Project-based skills</span>
          </div>
          <Link to="/courses" className="text-link">Explore courses <ArrowUpRight size={17}/></Link>
        </div>
      </div>
      <p className="student-proof-disclosure">Photos are reproduced as published by the academy; printed details within the original images may be visible.</p>
    </div>
    <PhotoLightbox items={certificates} activeIndex={previewIndex} setActiveIndex={setPreviewIndex}/>
  </section>;
}

export function StudentGallery() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [previewIndex, setPreviewIndex] = useState(null);
  const visiblePhotos = activeFilter === 'all' ? galleryItems : galleryItems.filter((item) => item.categories.includes(activeFilter));

  return <section className="section student-gallery-section" id="student-gallery" aria-labelledby="student-gallery-title">
    <div className="container">
      <div className="student-proof-heading">
        <div>
          <span className="eyebrow">LIFE AT VANDE</span>
          <h2 id="student-gallery-title">Real people.<br/><em>Real practice.</em></h2>
        </div>
        <p>Take a look inside the classroom, see student work and browse moments from the academy’s published gallery.</p>
      </div>
      <div className="student-gallery-filterbar">
        <div className="student-gallery-filters" role="group" aria-label="Filter student gallery photos">
          {galleryFilters.map((filter) => <button key={filter.id} type="button" className={`student-gallery-filter${activeFilter === filter.id ? ' is-active' : ''}`} aria-pressed={activeFilter === filter.id} onClick={() => setActiveFilter(filter.id)}>{filter.label}</button>)}
        </div>
        <span className="student-gallery-count" role="status" aria-live="polite">{visiblePhotos.length} {visiblePhotos.length === 1 ? 'photo' : 'photos'}</span>
      </div>
      <div className="student-gallery-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {visiblePhotos.map((item, index) => <motion.article className="student-gallery-card" key={item.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} whileHover={{ y: -4 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .25, delay: Math.min(index * .025, .15) }}>
            <button type="button" className="student-gallery-open" onClick={() => setPreviewIndex(index)} aria-label={`Preview: ${item.title}`}>
              <span className="student-gallery-image" style={{ '--gallery-aspect': item.aspect }}>
                <OptimizedImage name={item.imageName} alt={item.alt} width={item.imageWidth} height={item.imageHeight} loading="lazy" decoding="async"/>
                <span className="student-gallery-image-action" aria-hidden="true"><ArrowUpRight size={19}/></span>
              </span>
              <span className="student-gallery-card-copy"><span>{galleryFilters.find((filter) => item.categories.includes(filter.id))?.label || 'Academy life'}</span><b>{item.title}</b></span>
            </button>
          </motion.article>)}
        </AnimatePresence>
      </div>
      <p className="student-proof-disclosure">Categories reflect the public photos available; no student totals, batch counts or career outcomes are inferred from the gallery.</p>
      <div className="student-gallery-cta">
        <div><span className="eyebrow">START YOUR OWN LEARNING JOURNEY</span><h3>See what you could build.</h3></div>
        <Link to="/workshop" className="btn btn-dark">Visit a workshop <ArrowUpRight size={17}/></Link>
      </div>
    </div>
    <PhotoLightbox items={visiblePhotos} activeIndex={previewIndex} setActiveIndex={setPreviewIndex}/>
  </section>;
}
