import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';

const photo = (name) => `/assets/${name}`;

function OptimizedImage({ name, ...props }) {
  const optimizedName = name.replace(/\.(?:jpe?g|png)$/i, '.webp');
  return <picture><source srcSet={photo(optimizedName)} type="image/webp"/><img src={photo(name)} {...props}/></picture>;
}

const certificates = [
  { id: 'certificate-05', title: 'Group certificate presentation', imageName: 'certificate-presentation-05.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students presenting certificates at the academy.' },
  { id: 'certificate-01', title: 'Students presenting a certificate', imageName: 'certificate-presentation-01.jpg', imageWidth: 1600, imageHeight: 1838, alt: 'Students presenting a certificate at Vande Digital Academy.' },
  { id: 'certificate-04', title: 'Certificate presentation with a mentor', imageName: 'certificate-presentation-04.jpg', imageWidth: 1600, imageHeight: 1910, alt: 'A student presenting a certificate with an academy mentor.' },
  { id: 'certificate-06', title: 'Celebrating a certificate', imageName: 'certificate-presentation-06.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students sharing a certificate presentation moment.' },
  { id: 'certificate-07', title: 'Student certificate presentation', imageName: 'certificate-presentation-07.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students presenting their certificates at Vande Digital Academy.' },
];

const classroomPhotos = [
  { id: 'editing-session', title: 'Practising video editing', imageName: 'gallery-editing-session.jpg', imageWidth: 1600, imageHeight: 900, alt: 'Student practising video editing at a workstation.', categories: ['classroom'] },
  { id: 'student-coding', title: 'Building digital skills', imageName: 'gallery-student-coding.jpg', imageWidth: 900, imageHeight: 1600, alt: 'Student working on a computer during practical training.', categories: ['classroom'] },
  { id: 'classroom', title: 'Learning together', imageName: 'gallery-classroom.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students taking part in a classroom learning session.', categories: ['classroom'] },
  { id: 'peer-review', title: 'Reviewing practical work', imageName: 'gallery-peer-review.jpg', imageWidth: 1600, imageHeight: 1067, alt: 'Students reviewing work together during a practical class.', categories: ['classroom'] },
  { id: 'mentor-support', title: 'Mentor guidance', imageName: 'gallery-mentor-support.jpg', imageWidth: 900, imageHeight: 1600, alt: 'Mentor supporting a student during hands-on practice.', categories: ['classroom'] },
];

const achievementPhotos = [
  { id: 'certificate-03', title: 'A student achievement', imageName: 'certificate-presentation-03.jpg', imageWidth: 960, imageHeight: 856, alt: 'Student presenting an achievement certificate.', categories: ['achievement'] },
  { id: 'certificate-02', title: 'A bootcamp award moment', imageName: 'certificate-presentation-02.jpg', imageWidth: 1600, imageHeight: 1957, alt: 'Students celebrating an award at an academy bootcamp event.', categories: ['achievement', 'workshop'] },
];

const galleryItems = [
  ...classroomPhotos,
  ...achievementPhotos,
  ...certificates.map((item) => ({
    ...item,
    categories: ['certification'],
  })),
];

const galleryFilters = [
  { id: 'all', label: 'All photos' },
  { id: 'classroom', label: 'Classroom training' },
  { id: 'achievement', label: 'Student achievements' },
  { id: 'workshop', label: 'Workshop events' },
  { id: 'certification', label: 'Certifications' },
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
        <h2 id="student-lightbox-title">{activePhoto.title}</h2>
        <button type="button" className="student-lightbox-close" onClick={() => setActiveIndex(null)} aria-label="Close photo preview"><X size={20}/></button>
      </div>
      <div className="student-lightbox-image">
        <OptimizedImage name={activePhoto.imageName} alt={activePhoto.alt} width={activePhoto.imageWidth} height={activePhoto.imageHeight} decoding="async"/>
      </div>
      {items.length > 1&&<div className="student-lightbox-footer">
        <div className="student-lightbox-controls">
          <button type="button" onClick={() => setActiveIndex((index) => (index + items.length - 1) % items.length)} aria-label="Previous photo"><ArrowLeft size={18}/></button>
          <span aria-live="polite">{activeIndex + 1} of {items.length}</span>
          <button type="button" onClick={() => setActiveIndex((index) => (index + 1) % items.length)} aria-label="Next photo"><ArrowRight size={18}/></button>
        </div>
      </div>}
    </div>
  </div>;
}

export function StudentCertifications() {
  const [previewIndex, setPreviewIndex] = useState(null);

  return <section className="section student-certification-section certification-section" id="student-certifications" aria-labelledby="student-certifications-title">
    <div className="container">
      <div className="student-proof-heading">
        <div>
          <h2 id="student-certifications-title">Student certificates</h2>
        </div>
      </div>
      <div className="certification-photo-grid">
        {certificates.map((certificate, index) => <button
          key={certificate.id}
          type="button"
          className={`certification-photo-card${index === 0 ? ' is-featured' : ''}`}
          onClick={() => setPreviewIndex(index)}
          aria-label={`View certificate photo: ${certificate.title}`}
        >
          <OptimizedImage name={certificate.imageName} alt={certificate.alt} width={certificate.imageWidth} height={certificate.imageHeight} loading="lazy" decoding="async"/>
          <span className="certification-photo-card-label">
            <b>{certificate.title}</b>
          </span>
          <span className="certification-photo-card-action" aria-hidden="true"><ArrowUpRight size={18}/></span>
        </button>)}
      </div>
      <p className="student-proof-disclosure">Certificate details may be visible in the original photos.</p>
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
          <h2 id="student-gallery-title">Life at Vande</h2>
        </div>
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
              <span className="student-gallery-image" style={{ '--gallery-aspect': Math.max(item.imageWidth / item.imageHeight, 0.8) }}>
                <OptimizedImage name={item.imageName} alt={item.alt} width={item.imageWidth} height={item.imageHeight} loading="lazy" decoding="async"/>
                <span className="student-gallery-card-copy"><b>{item.title}</b></span>
                <span className="student-gallery-image-action" aria-hidden="true"><ArrowUpRight size={19}/></span>
              </span>
            </button>
          </motion.article>)}
        </AnimatePresence>
      </div>
      <p className="student-proof-disclosure">Gallery categories describe photos, not student outcomes.</p>
    </div>
    <PhotoLightbox items={visiblePhotos} activeIndex={previewIndex} setActiveIndex={setPreviewIndex}/>
  </section>;
}
