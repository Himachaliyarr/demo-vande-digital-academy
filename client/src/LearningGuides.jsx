import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { guideMetadata } from './guideMetadata.js';
import { learningGuideContent } from './learningGuides.js';

function Breadcrumbs({ items }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><ol>
    <li><Link to="/">Home</Link></li>
    {items.map((item, index) => <li key={`${item.label}-${index}`}>{item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>)}
  </ol></nav>;
}

function GuideImage({ guide, alt = '' }) {
  const optimizedName = guide.imageName.replace(/\.(?:jpe?g|png)$/i, '.webp');
  return <picture>
    <source srcSet={`/assets/${optimizedName}`} type="image/webp"/>
    <img src={`/assets/${guide.imageName}`} alt={alt} width={guide.imageWidth} height={guide.imageHeight} loading="lazy" decoding="async"/>
  </picture>;
}

function GuidesIndex() {
  return <main className="inner-page learning-guides-page">
    <div className="container">
      <Breadcrumbs items={[{ label: 'Learning guides' }]}/>
      <h1>Learning guides</h1>
      <div className="learning-guide-grid">
        {guideMetadata.map((guide) => <article className="learning-guide-card" key={guide.slug}>
          <Link to={guide.path} className="learning-guide-image" aria-label={`Read ${guide.title}`}>
            <GuideImage guide={guide}/>
          </Link>
          <div className="learning-guide-card-copy">
            <h2><Link to={guide.path}>{guide.title}</Link></h2>
            <p>{guide.description}</p>
          </div>
        </article>)}
      </div>
    </div>
  </main>;
}

function GuideArticle({ guide, content }) {
  return <main className="inner-page learning-guide-page">
    <article className="container guide-article">
      <Breadcrumbs items={[{ label: 'Learning guides', to: '/learning-guides' }, { label: guide.title }]}/>
      <header className="guide-header">
        <div className="eyebrow">{guide.category}</div>
        <h1>{guide.title}</h1>
        <p className="inner-intro">{content.intro}</p>
        <p className="guide-byline"><time dateTime={guide.datePublished}>{guide.dateLabel}</time></p>
        <figure className="guide-hero-image">
          <GuideImage guide={guide} alt={guide.imageAlt}/>
        </figure>
      </header>
      <div className="guide-copy">
        {content.sections.map((section) => <section key={section.title}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
        </section>)}
      </div>
      <section className="guide-faqs" aria-labelledby="guide-faq-heading">
        <h2 id="guide-faq-heading">Frequently asked questions</h2>
        {content.faqs.map(([question, answer]) => <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>)}
      </section>
      <aside className="guide-course-cta">
        <Link className="btn btn-dark" to={guide.courseHref}>Explore {guide.courseTitle} <span aria-hidden="true">↗</span></Link>
      </aside>
    </article>
  </main>;
}

export default function LearningGuides() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/learning-guides') return <GuidesIndex/>;

  const slug = path.slice('/learning-guides/'.length);
  const guide = guideMetadata.find((item) => item.slug === slug);
  const content = learningGuideContent[slug];
  if (!guide || !content) {
    return <main className="inner-page"><div className="container not-found-page">
      <h1>Guide not found</h1>
      <div className="not-found-links"><Link className="btn btn-dark" to="/learning-guides">Browse guides</Link><Link className="btn btn-outline" to="/courses">Explore courses</Link></div>
    </div></main>;
  }
  return <GuideArticle guide={guide} content={content}/>;
}
