import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';

const photo = (name) => `/assets/${name}`;

function OptimizedImage({ name, ...props }) {
  if (name.startsWith('certificate-') || name.startsWith('memory-')) {
    return <img src={photo(name)} {...props}/>;
  }
  const optimizedName = name.replace(/\.(?:jpe?g|png)$/i, '.webp');
  return <picture><source srcSet={photo(optimizedName)} type="image/webp"/><img src={photo(name)} {...props}/></picture>;
}

const certificates = [
  { id: 'certificate-66', title: 'Certificate presentation', imageName: 'certificate-66.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Student receiving a certificate at Vande Digital Academy.' },
  { id: 'certificate-71', title: 'Certificate presentation', imageName: 'certificate-71.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Student certificate presentation at Vande Digital Academy.' },
  { id: 'certificate-75', title: 'Certificate presentation', imageName: 'certificate-75.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Student certificate achievement at Vande Digital Academy.' },
  { id: 'certificate-79', title: 'Certificate presentation', imageName: 'certificate-79.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Student and mentor at a certificate presentation.' },
  { id: 'certificate-81', title: 'Certificate presentation', imageName: 'certificate-81.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Certificate presentation moment at Vande Digital Academy.' },
  { id: 'certificate-83', title: 'Certificate presentation', imageName: 'certificate-83.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Student receiving a certificate at Vande Digital Academy.' },
  { id: 'certificate-87', title: 'Certificate presentation', imageName: 'certificate-87.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Certificate achievement presentation at Vande Digital Academy.' },
  { id: 'certificate-90', title: 'Certificate presentation', imageName: 'certificate-90.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Student and mentor celebrating a certificate achievement.' },
  { id: 'certificate-91', title: 'Certificate presentation', imageName: 'certificate-91.jpg', imageWidth: 1150, imageHeight: 768, alt: 'Certificate presentation by Vande Digital Academy.' },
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

const memoryPhotos = [
  { id: 'memory-01', title: 'Vande Digital Academy memories', imageName: 'memory-01.jpg', imageWidth: 1365, imageHeight: 768, alt: 'Students and mentor together at Vande Digital Academy.', categories: ['memory'] },
  { id: 'memory-02', title: 'Vande Digital Academy memories', imageName: 'memory-02.jpg', imageWidth: 1365, imageHeight: 768, alt: 'Vande Digital Academy student group at an academy activity.', categories: ['memory'] },
  { id: 'memory-03', title: 'Vande Digital Academy memories', imageName: 'memory-03.jpg', imageWidth: 1365, imageHeight: 768, alt: 'Vande Digital Academy students posing together.', categories: ['memory'] },
  { id: 'memory-04', title: 'Vande Digital Academy memories', imageName: 'memory-04.jpg', imageWidth: 1365, imageHeight: 768, alt: 'Vande Digital Academy students celebrating together.', categories: ['memory'] },
  { id: 'memory-05', title: 'Vande Digital Academy memories', imageName: 'memory-05.jpg', imageWidth: 1024, imageHeight: 768, alt: 'Vande Digital Academy student group portrait.', categories: ['memory'] },
  { id: 'memory-06', title: 'Vande Digital Academy memories', imageName: 'memory-06.jpg', imageWidth: 1365, imageHeight: 768, alt: 'Vande Digital Academy academy memory photo.', categories: ['memory'] },
  { id: 'memory-07', title: 'Vande Digital Academy memories', imageName: 'memory-07.jpg', imageWidth: 850, imageHeight: 768, alt: 'Vande Digital Academy students taking a group selfie.', categories: ['memory'] },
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
        <h2 id="student-certifications-title">Celebrating Our Students’ Achievements</h2>
      </div>
      <div className="certification-photo-grid">
        {certificates.slice(0, 8).map((certificate) => <button
          key={certificate.id}
          type="button"
          className="certification-photo-card"
          onClick={() => setPreviewIndex(certificates.indexOf(certificate))}
          aria-label={`View certificate photo: ${certificate.alt}`}
        >
          <span className="certification-photo-frame">
            <OptimizedImage name={certificate.imageName} alt={certificate.alt} width={certificate.imageWidth} height={certificate.imageHeight} loading="lazy" decoding="async"/>
          </span>
        </button>)}
      </div>
      <p className="student-proof-disclosure">Certificate details may be visible in the original photos.</p>
    </div>
    <PhotoLightbox items={certificates} activeIndex={previewIndex} setActiveIndex={setPreviewIndex}/>
  </section>;
}

export function StudentGallery() {
  const [previewIndex, setPreviewIndex] = useState(null);
  const [shouldLoadPhotos, setShouldLoadPhotos] = useState(false);
  const sliderRef = useRef(null);
  const visiblePhotos = memoryPhotos;

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;
    if (!('IntersectionObserver' in window)) {
      setShouldLoadPhotos(true);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShouldLoadPhotos(true);
        observer.disconnect();
      }
    }, { rootMargin: '600px 0px' });
    observer.observe(slider);
    return () => observer.disconnect();
  }, []);

  return <section className="section student-gallery-section" id="student-gallery" aria-labelledby="student-gallery-title" style={{
    background: 'radial-gradient(ellipse at 80% 28%, rgba(255,204,0,.055), transparent 38%), radial-gradient(ellipse at 18% 78%, rgba(255,204,0,.025), transparent 34%), #191d1b',
  }}>
    <div className="container">
      <div className="student-proof-heading">
        <div>
          <h2 id="student-gallery-title">Life at <em>Vande Digital Academy.</em></h2>
        </div>
      </div>
      <div className="student-gallery-slider" ref={sliderRef} role="region" aria-label="Life at Vande photo slider">
        <div className="student-gallery-track">
          {[...visiblePhotos, ...visiblePhotos].map((item, index) => <article className="student-gallery-card" key={`${item.id}-${index}`}>
            <button type="button" className="student-gallery-open" onClick={() => setPreviewIndex(index % visiblePhotos.length)} aria-label={`Preview: ${item.title}`}>
              <span className="student-gallery-image" style={{ '--gallery-aspect': Math.max(item.imageWidth / item.imageHeight, 0.8) }}>
                <OptimizedImage name={item.imageName} alt={item.alt} width={item.imageWidth} height={item.imageHeight} loading={shouldLoadPhotos ? 'eager' : 'lazy'} decoding="async"/>
              </span>
            </button>
          </article>)}
        </div>
      </div>
    </div>
    <PhotoLightbox items={visiblePhotos} activeIndex={previewIndex} setActiveIndex={setPreviewIndex}/>
  </section>;
}
