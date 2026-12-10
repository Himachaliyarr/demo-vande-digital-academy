import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

describe('academy navigation and FAQ', () => {
  it('renders the home heading and expands the existing FAQ answer', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Don't Just Learn a Skill.");
    expect(screen.getByRole('link', { name: /Chat with a Vande advisor on WhatsApp/i })).toHaveAttribute('href', 'https://wa.me/917976653204');
    expect(screen.getByRole('link', { name: /Scroll to explore/i })).toHaveAttribute('href', '#courses');
    const question = screen.getByRole('button', { name: /Is the training online or offline\?/i });
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(question).toHaveAttribute('aria-controls', 'faq-answer-0');
    fireEvent.click(question);
    expect(question).toHaveAttribute('aria-expanded', 'false');
  });
  it('navigates to the existing courses route', async () => {
    const { container } = render(<MemoryRouter initialEntries={['/courses']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find your course');
    expect(screen.getByRole('heading', { name: 'Video Editing Mastery' })).toBeInTheDocument();
    expect(screen.getByText('Timeline pacing and editing logic')).toBeInTheDocument();
    expect(container.querySelectorAll('.course-art img')).toHaveLength(4);
    expect(container.querySelector('.course-art source[type="image/webp"]')).toHaveAttribute('srcset', '/assets/video-editing.webp');
    expect(container.querySelector('.course-art img')).toHaveAttribute('src', '/assets/video-editing.jpg');
  });
  it('opens the course quick links and marks the active course route', () => {
    render(<MemoryRouter initialEntries={['/courses/video-editing']}><App /></MemoryRouter>);
    const primaryNavigation = within(screen.getByRole('navigation', { name: 'Primary navigation' }));
    expect(primaryNavigation.getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    const menuToggle = screen.getByRole('button', { name: 'Browse course programs' });
    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /Video Editing Mastery/ })).toHaveAttribute('href', '/courses/video-editing');
  });
  it('shows published projects and filters the student-work showcase', () => {
    const { container } = render(<MemoryRouter initialEntries={['/student-work']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Leave with work');
    expect(container.querySelectorAll('.student-project-card')).toHaveLength(4);
    expect(container.querySelector('.student-project-card img')).toHaveAttribute('src', '/assets/portfolio-reel.jpg');
    expect(screen.getByRole('button', { name: 'Speed ramp' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Speed ramp' }));
    expect(container.querySelectorAll('.student-project-card')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Montage Editing' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore video editing/ })).toHaveAttribute('href', '/courses/video-editing');
    expect(screen.getByRole('link', { name: /Book a workshop/ })).toHaveAttribute('href', '/workshop');
  });
  it('shows anonymous certificate photos and supports carousel preview controls', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: /Practice worth recognizing/ })).toBeInTheDocument();
    expect(screen.getByText('Photo 1 of 5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next certificate photo' }));
    expect(screen.getByText('Photo 2 of 5')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /View certificate/ }));
    expect(screen.getByRole('dialog', { name: 'Certificate presentation' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByText('3 of 5')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });
  it('filters gallery to verified photo categories and closes previews with Escape', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: /Real people. Real practice./ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Online sessions/i })).not.toBeInTheDocument();
    const gallery = within(document.getElementById('student-gallery'));
    fireEvent.click(gallery.getByRole('button', { name: 'Workshop events' }));
    expect(gallery.getByRole('status')).toHaveTextContent('1 photo');
    fireEvent.click(screen.getByRole('button', { name: 'Preview: A bootcamp award moment' }));
    expect(screen.getByRole('dialog', { name: 'A bootcamp award moment' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Visit a workshop/ })).toHaveAttribute('href', '/workshop');
  });
  it('normalizes trailing slashes for course canonicals and displays breadcrumbs', () => {
    render(<MemoryRouter initialEntries={['/courses/video-editing/']}><App /></MemoryRouter>);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    expect(canonical).not.toBeNull();
    expect(new URL(canonical.href).pathname).toBe('/courses/video-editing');
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('HomeCoursesVideo Editing Mastery');
  });
  it('marks unknown routes noindex instead of assigning homepage metadata', () => {
    render(<MemoryRouter initialEntries={['/not-a-real-route']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: "This page isn't here." })).toBeInTheDocument();
    expect(document.title).toBe('Page not found | Vande Digital Academy');
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
