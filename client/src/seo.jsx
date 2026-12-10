import React from 'react';
import { useLocation } from 'react-router-dom';
import { courses, faqs } from './data.js';
import { guideMetadata } from './guideMetadata.js';
import { studentProjects } from './studentProjects.js';

const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://academy.vandedigital.com').replace(/\/$/, '');
const pageCopy = {
  '/': { title: 'Practical Digital Skills Training in Jodhpur | Vande Digital Academy', description: 'Build practical digital skills in Jodhpur through video editing, digital marketing, performance marketing and AI content creation programs focused on projects and mentor feedback.' },
  '/courses': { title: 'Digital Courses in Jodhpur | Vande Digital Academy', description: 'Compare video editing, digital marketing, performance marketing and AI content creation programs from Vande Digital Academy. Confirm current course format and batch availability.' },
  '/workshop': { title: 'Workshop & Course Enquiries | Vande Digital Academy', description: 'Ask Vande Digital Academy about courses, workshop options and visiting the Jodhpur learning centre.' },
  '/about': { title: 'About Vande Digital Academy | Jodhpur', description: 'Vande Digital Academy is based in Jodhpur and teaches video editing, digital marketing, performance marketing and AI content creation through practical projects and mentor feedback.' },
  '/student-work': { title: 'Student Project Showcase | Vande Digital Academy', description: 'Explore four published student video projects spanning short-form video, motion graphics, viral-style edits and speed ramps at Vande Digital Academy in Jodhpur.' },
  '/learning-guides': { title: 'Learning Guides for Digital Skills | Vande Digital Academy', description: 'Practical guides to video editing, digital marketing and AI content creation from Vande Digital Academy in Jodhpur.' },
};
const pageLabels = {
  '/courses': 'Courses',
  '/workshop': 'Workshop',
  '/about': 'About',
  '/student-work': 'Student work',
  '/learning-guides': 'Learning guides',
};

function JsonLd({ data }) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json">{serialized}</script>;
}

export default function SEO() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const courseSlug = path.startsWith('/courses/') ? path.slice('/courses/'.length) : '';
  const course = courses.find((item) => item.id === courseSlug);
  const guide = guideMetadata.find((item) => item.path === path);
  const isGuidesIndex = path === '/learning-guides';
  const isAdmin = path === '/admin' || path.startsWith('/admin/');
  const isNotFound = !isAdmin && !pageCopy[path] && !course && !guide;
  const meta = course
    ? { title: `${course.title} | Vande Digital Academy`, description: course.description }
    : guide
      ? { title: `${guide.title} | Vande Digital Academy`, description: guide.description }
    : isNotFound
      ? { title: 'Page not found | Vande Digital Academy', description: 'This page could not be found. Browse Vande Digital Academy courses in Jodhpur or return to the homepage.' }
      : pageCopy[path] || { title: 'Vande Digital Academy | Admin', description: pageCopy['/'].description };
  const canonical = `${siteUrl}${path}`;
  const projectShowcase = path === '/student-work';
  const socialImageName = course?.imageName || guide?.imageName || (projectShowcase ? studentProjects[0].imageName : 'academy-hero.png');
  const socialImageWidth = course?.imageWidth || guide?.imageWidth || (projectShowcase ? studentProjects[0].imageWidth : 1335);
  const socialImageHeight = course?.imageHeight || guide?.imageHeight || (projectShowcase ? studentProjects[0].imageHeight : 1178);
  const socialImageAlt = course?.title || guide?.imageAlt || (projectShowcase ? studentProjects[0].imageAlt : 'Vande Digital Academy editing studio in Jodhpur');
  const breadcrumbItems = [{ name: 'Home', item: `${siteUrl}/` }];
  if (course) {
    breadcrumbItems.push({ name: 'Courses', item: `${siteUrl}/courses` });
    breadcrumbItems.push({ name: course.title, item: canonical });
  } else if (guide) {
    breadcrumbItems.push({ name: 'Learning guides', item: `${siteUrl}/learning-guides` });
    breadcrumbItems.push({ name: guide.title, item: canonical });
  } else if (path !== '/' && pageLabels[path]) {
    breadcrumbItems.push({ name: pageLabels[path], item: canonical });
  }

  const organizationId = `${siteUrl}/#organization`;
  const organization = {
    '@context': 'https://schema.org',
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': organizationId,
    name: 'Vande Digital Academy',
    url: siteUrl,
    logo: `${siteUrl}/assets/vande-logo.png`,
    image: `${siteUrl}/assets/academy-hero.png`,
    telephone: '+91 79766 53204',
    email: 'contact@vandedigital.com',
    sameAs: [
      'https://www.instagram.com/vandedigital_academy/',
      'https://www.linkedin.com/company/vande-digital-academy/posts/?feedView=all',
      'https://www.youtube.com/@VandeDigitalAcademy',
      'https://www.facebook.com/people/Vande-Digital-Academy/61586468146176/',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91 79766 53204',
      email: 'contact@vandedigital.com',
      contactType: 'customer support',
      areaServed: 'IN',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '24, Pal Link Rd, Kamla Nehru Nagar, Shyam Nagar',
      addressLocality: 'Jodhpur',
      addressRegion: 'Rajasthan',
      addressCountry: 'IN',
    },
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '19:00',
    }],
  };
  const schemas = isAdmin || isNotFound ? [] : [
    { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'Vande Digital Academy', url: siteUrl, inLanguage: 'en-IN', publisher: { '@id': organizationId } },
    organization,
  ];
  if (!isAdmin && !isNotFound && path !== '/') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.item })),
    });
  }
  if (course) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${canonical}#course`,
    name: course.title,
    description: course.description,
    provider: { '@id': organizationId },
    image: `${siteUrl}/assets/${course.imageName}`,
    ...(course.courseMode ? { courseMode: course.courseMode } : {}),
    inLanguage: 'en-IN',
  });
  if (guide) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${canonical}#article`,
    headline: guide.title,
    description: guide.description,
    image: `${siteUrl}/assets/${guide.imageName}`,
    datePublished: guide.datePublished,
    dateModified: guide.datePublished,
    author: { '@id': organizationId },
    publisher: { '@id': organizationId },
    mainEntityOfPage: canonical,
    articleSection: guide.category,
    inLanguage: 'en-IN',
  });
  if (isGuidesIndex) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: guideMetadata.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: { '@type': 'Article', headline: item.title, url: `${siteUrl}${item.path}`, description: item.description },
    })),
  });
  if (path === '/' || projectShowcase) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Vande Digital Academy student project showcase',
    numberOfItems: studentProjects.length,
    itemListElement: studentProjects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: project.title,
        description: project.description,
        image: `${siteUrl}/assets/${project.imageName}`,
        genre: project.category,
        inLanguage: 'en-IN',
      },
    })),
  });
  if (path === '/') schemas.push({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: courses.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: { '@type': 'Course', name: item.title, description: item.description, provider: { '@id': organizationId } },
    })),
  });
  if (path === '/') schemas.push({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  });

  return <>
    <title>{meta.title}</title>
    <meta name="description" content={meta.description}/>
    {(isAdmin || isNotFound) && <meta name="robots" content={isAdmin ? 'noindex,nofollow' : 'noindex,follow'}/>}
    {!isAdmin && !isNotFound && <link rel="canonical" href={canonical}/>}
    {!isAdmin && !isNotFound && <>
      <meta property="og:type" content="website"/>
      <meta property="og:site_name" content="Vande Digital Academy"/>
      <meta property="og:title" content={meta.title}/>
      <meta property="og:description" content={meta.description}/>
      <meta property="og:url" content={canonical}/>
      <meta property="og:image" content={`${siteUrl}/assets/${socialImageName}`}/>
      <meta property="og:image:alt" content={socialImageAlt}/>
      <meta property="og:image:width" content={socialImageWidth}/>
      <meta property="og:image:height" content={socialImageHeight}/>
      <meta name="twitter:card" content="summary_large_image"/>
      <meta name="twitter:title" content={meta.title}/>
      <meta name="twitter:description" content={meta.description}/>
      <meta name="twitter:image" content={`${siteUrl}/assets/${socialImageName}`}/>
    </>}
    {schemas.map((data, index) => <JsonLd key={`${path}-${index}`} data={data}/>)}
  </>;
}
