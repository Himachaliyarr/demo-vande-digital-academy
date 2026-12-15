import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

describe('academy navigation and FAQ', () => {
  it('renders the home heading and expands the existing FAQ answer', () => {
    const { container } = render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Don't Just Learn a Skill.");
    expect(screen.getByRole('link', { name: /Chat with a Vande advisor on WhatsApp/i })).toHaveAttribute('href', 'https://wa.me/917976653204');
    expect(container.querySelector('.hero-bottom')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Scroll to explore/i })).not.toBeInTheDocument();
    expect(container.querySelector('.stage-chip-left')).not.toBeInTheDocument();
    expect(container.querySelector('.stage-chip-right')).not.toBeInTheDocument();
    expect(container.querySelector('.cta-band')).not.toBeInTheDocument();
    const question = screen.getByRole('button', { name: /Is the training online or offline\?/i });
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(question).toHaveAttribute('aria-controls', 'faq-answer-0');
    fireEvent.click(question);
    expect(question).toHaveAttribute('aria-expanded', 'false');
  });
  it('shows selected positive Google reviews directly above the footer', () => {
    const { container } = render(<MemoryRouter><App /></MemoryRouter>);
    const reviews = container.querySelector('.reviews-section');
    expect(reviews).toBeInTheDocument();
    expect(reviews.parentElement.nextElementSibling).toHaveClass('footer');
    expect(within(reviews).getAllByRole('article')).toHaveLength(3);
    expect(within(reviews).getAllByRole('img', { name: '5 out of 5 stars' })).toHaveLength(3);
    expect(within(reviews).getByRole('link', { name: 'Read all reviews on Google' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=Vande+Digital+Academy+Jodhpur',
    );
  });
  it('navigates to the existing courses route', async () => {
    const { container } = render(<MemoryRouter initialEntries={['/courses']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Choose a course');
    expect(screen.getByRole('heading', { name: 'Video Editing Mastery' })).toBeInTheDocument();
    expect(container.querySelectorAll('.course-art img')).toHaveLength(4);
    const firstCourse = container.querySelector('.course-card');
    expect(firstCourse.querySelector('p')).not.toBeInTheDocument();
    expect(firstCourse.querySelector('.course-highlights')).not.toBeInTheDocument();
    expect(firstCourse.querySelector('.course-meta')).toHaveTextContent('2 Months · 2 hrs/day');
    expect(within(firstCourse).getByRole('link', { name: /Explore program/ })).toHaveAttribute('href', '/courses/video-editing');
    expect(container.querySelector('.course-art source[type="image/webp"]')).toHaveAttribute('srcset', '/assets/video-editing.webp');
    expect(container.querySelector('.course-art img')).toHaveAttribute('src', '/assets/video-editing.jpg');
  });
  it('keeps enquiry fields accessible without duplicate name and email placeholders', () => {
    render(<MemoryRouter initialEntries={['/workshop']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Workshop & course enquiry' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Full name' })).toBeRequired();
    expect(screen.getByRole('textbox', { name: 'Full name' })).not.toHaveAttribute('placeholder');
    expect(screen.getByRole('textbox', { name: 'Mobile number' })).toHaveAttribute('pattern', '[0-9]{10}');
    expect(screen.getByRole('textbox', { name: 'Email address' })).not.toHaveAttribute('placeholder');
  });
  it('keeps learning guide cards navigable without duplicate read labels', async () => {
    render(<MemoryRouter initialEntries={['/learning-guides']}><App /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Learning guides' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'A Practical Video Editing Workflow' })).toHaveAttribute('href', '/learning-guides/video-editing-workflow');
    expect(screen.queryByRole('link', { name: 'Read guide →' })).not.toBeInTheDocument();
  });
  it('opens course quick links on keyboard focus, not mouse hover', () => {
    const { container } = render(<MemoryRouter initialEntries={['/courses/video-editing']}><App /></MemoryRouter>);
    const primaryNavigation = within(screen.getByRole('navigation', { name: 'Primary navigation' }));
    const coursesLink = primaryNavigation.getByRole('link', { name: 'Courses' });
    expect(coursesLink).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Browse course programs' })).not.toBeInTheDocument();
    fireEvent.mouseEnter(container.querySelector('.nav-course-group'));
    expect(screen.queryByRole('link', { name: /Video Editing Mastery/ })).not.toBeInTheDocument();
    fireEvent.focus(coursesLink);
    expect(screen.getByRole('link', { name: /Video Editing Mastery/ })).toHaveAttribute('href', '/courses/video-editing');
  });
  it('removes the student project showcase and its navigation links', () => {
    const { container } = render(<MemoryRouter><App /></MemoryRouter>);
    expect(container.querySelector('.student-showcase')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Student Work' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Student work' })).not.toBeInTheDocument();
  });
  it('shows certificate photos and opens the photo preview', () => {
    const { container } = render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Celebrating Our Students’ Achievements' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /View certificate photo:/ })).toHaveLength(8);
    expect(container.querySelector('.certification-photo-caption')).not.toBeInTheDocument();
    expect(container.querySelector('.certification-subtitle')).not.toBeInTheDocument();
    expect(container.querySelector('.certification-photo-card img')).toHaveAttribute('src', '/assets/certificate-66.jpg');
    fireEvent.click(screen.getAllByRole('button', { name: /View certificate photo: Student receiving a certificate/ })[0]);
    expect(screen.getByRole('dialog', { name: 'Certificate presentation' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByText('2 of 9')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });
  it('renders the Life at Vande memory gallery', () => {
    const { container } = render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Life at Vande Digital Academy.' })).toBeInTheDocument();
    expect(container.querySelectorAll('.student-gallery-card')).toHaveLength(14);
    expect(container.querySelector('.student-gallery-card img')).toHaveAttribute('src', '/assets/memory-01.jpg');
  });
  it('normalizes trailing slashes for course canonicals and displays breadcrumbs', () => {
    render(<MemoryRouter initialEntries={['/courses/video-editing/']}><App /></MemoryRouter>);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    expect(canonical).not.toBeNull();
    expect(new URL(canonical.href).pathname).toBe('/courses/video-editing');
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('HomeCoursesVideo Editing Mastery');
  });
  it('marks removed routes noindex instead of assigning homepage metadata', () => {
    render(<MemoryRouter initialEntries={['/student-work']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(document.title).toBe('Page not found | Vande Digital Academy');
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
