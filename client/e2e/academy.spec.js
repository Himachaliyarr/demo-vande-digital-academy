import { test, expect } from '@playwright/test';

test('homepage renders without console errors or broken internal links', async ({ page }) => {
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Learn How Real Work Is Done');
  await expect(page.locator('.stage-photo img').first()).toHaveAttribute('src', '/assets/academy-hero.png');
  await expect(page.locator('.stage-photo img').first()).toHaveJSProperty('naturalWidth', 1335);
  await expect(page.locator('#student-work .student-project-card')).toHaveCount(4);
  const internalLinks = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  for (const href of [...new Set(internalLinks)]) {
    const response = await page.request.get(href);
    expect(response.status(), `broken link: ${href}`).toBeLessThan(400);
  }
  expect(errors).toEqual([]);
});

test('course route and FAQ interaction remain available', async ({ page }) => {
  await page.goto('/courses');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your course');
  await page.goto('/');
  const faq = page.getByRole('button', { name: /Is the training online or offline\?/i });
  await faq.click();
  await expect(faq).toHaveAttribute('aria-expanded', 'false');
});

test('hero scroll cue leads to the course section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Scroll to explore/i }).click();
  await expect(page).toHaveURL(/#courses$/);
  await expect(page.locator('#courses')).toBeInViewport();
});

test('hero photo carousel rotates without overlay controls and keeps the academy label visible', async ({ page }) => {
  await page.goto('/');
  const mainPhoto = page.locator('.stage-photo img').first();
  const backgroundPhoto = page.locator('.stage-photo-back');
  await expect(mainPhoto).toHaveAttribute('src', '/assets/academy-hero.png');
  await expect(page.locator('.stage-photo-back img')).toHaveAttribute('src', '/assets/gallery-classroom.jpg');
  await expect.poll(() => page.locator('.hero-visual').evaluate((element) => getComputedStyle(element, '::before').display)).toBe('none');
  const backgroundBounds = await backgroundPhoto.boundingBox();
  const stagePhoto = page.locator('.stage-photo');
  const mainBounds = await stagePhoto.boundingBox();
  expect(backgroundBounds.x).toBeLessThan(mainBounds.x);
  const imageTransform = await stagePhoto.evaluate((element) => getComputedStyle(element).transform);
  await stagePhoto.hover();
  await expect(stagePhoto).toHaveCSS('transform', imageTransform);
  await expect(page.locator('.stage-index')).toBeVisible();
  await expect(page.locator('.stage-index')).toHaveText('VANDE / JODHPUR');
  await expect(page.locator('.hero-carousel-controls')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /photo rotation|academy photo/i })).toHaveCount(0);
  await expect.poll(() => mainPhoto.getAttribute('src'), { timeout: 5000 }).not.toBe('/assets/academy-hero.png');
});

test('course pages have normalized metadata and unknown routes are noindex', async ({ page }) => {
  await page.goto('/courses/video-editing/');
  await expect(page).toHaveTitle('Video Editing Mastery | Vande Digital Academy');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Courses');
  const canonicalPath = await page.locator('link[rel="canonical"]').evaluate((link) => new URL(link.href).pathname);
  expect(canonicalPath).toBe('/courses/video-editing');
  await page.goto('/not-a-real-route');
  await expect(page.getByRole('heading', { name: "This page isn't here." })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('learning guides are indexable, structured and connected to their courses', async ({ page }) => {
  await page.goto('/learning-guides');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Practical guides');
  await expect(page.locator('.learning-guide-card')).toHaveCount(3);
  await page.getByRole('link', { name: 'A Practical Video Editing Workflow' }).first().click();
  await expect(page).toHaveURL(/\/learning-guides\/video-editing-workflow$/);
  await expect(page).toHaveTitle('A Practical Video Editing Workflow | Vande Digital Academy');
  await expect(page.getByRole('article')).toContainText('Understand the brief before opening the editor');
  const canonicalPath = await page.locator('link[rel="canonical"]').evaluate((link) => new URL(link.href).pathname);
  expect(canonicalPath).toBe('/learning-guides/video-editing-workflow');
  const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent)));
  expect(schemas.some((schema) => schema['@type'] === 'Article')).toBe(true);
  await page.getByRole('link', { name: 'View program' }).click();
  await expect(page).toHaveURL(/\/courses\/video-editing$/);
});

test('student showcase filters published projects and exposes its course CTAs', async ({ page }) => {
  await page.goto('/student-work');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Leave with work');
  await expect(page.locator('.student-project-card')).toHaveCount(4);
  const projectCount = page.locator('.student-project-stat-number');
  await projectCount.scrollIntoViewIfNeeded();
  await expect(projectCount).toHaveText('04');
  const filterHeights = await page.locator('.student-project-filter').evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height));
  expect(filterHeights.every((height) => height >= 44)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Motion graphics' }).click();
  await expect(page.locator('.student-project-card')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Student Showreel' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Motion graphics' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'All projects' }).click();
  await expect(page.locator('.student-project-card')).toHaveCount(4);
  await expect(page.getByRole('link', { name: /Explore video editing/ })).toHaveAttribute('href', '/courses/video-editing');
  const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent)));
  expect(schemas.some((schema) => schema['@type'] === 'ItemList' && schema.numberOfItems === 4)).toBe(true);
});

test('student proof sections filter gallery photos and provide accessible certificate previews', async ({ page }) => {
  await page.goto('/');
  await page.locator('#student-certifications').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: /Practice worth recognizing/ })).toBeVisible();
  await expect(page.getByText('Photo 1 of 5')).toBeVisible();
  await page.getByRole('button', { name: 'Next certificate photo' }).click();
  await expect(page.getByText('Photo 2 of 5')).toBeVisible();
  await page.getByRole('button', { name: /View certificate/ }).click();
  await expect(page.getByRole('dialog', { name: 'Certificate presentation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.locator('#student-gallery').scrollIntoViewIfNeeded();
  const filters = page.locator('.student-gallery-filter');
  const filterHeights = await filters.evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height));
  expect(filterHeights.every((height) => height >= 44)).toBe(true);
  await page.getByRole('button', { name: 'Workshop events' }).click();
  await expect(page.locator('.student-gallery-count')).toHaveText('1 photo');
  await page.getByRole('button', { name: 'Preview: A bootcamp award moment' }).click();
  await expect(page.getByRole('dialog', { name: 'A bootcamp award moment' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Visit a workshop/ })).toHaveAttribute('href', '/workshop');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('responsive navigation exposes programs and closes on Escape', async ({ page }) => {
  await page.goto('/');
  const openButton = page.getByRole('button', { name: 'Open navigation' });
  if (await openButton.isVisible()) {
    await openButton.click();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  }

  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  await expect(nav).toBeVisible();
  const courseMenu = page.getByRole('button', { name: 'Browse course programs' });
  await courseMenu.click();
  await expect(page.locator('#course-mega-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(courseMenu).toHaveAttribute('aria-expanded', 'false');

  const closeButton = page.getByRole('button', { name: 'Close navigation' });
  if (await closeButton.isVisible()) {
    await expect(nav).toBeHidden();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  }
});

test('Courses navigation opens the listing at the top', async ({ page }) => {
  await page.goto('/courses/video-editing');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const openButton = page.getByRole('button', { name: 'Open navigation' });
  if (await openButton.isVisible()) await openButton.click();
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Courses', exact: true }).click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your course');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const reopenButton = page.getByRole('button', { name: 'Open navigation' });
  if (await reopenButton.isVisible()) await reopenButton.click();
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Courses', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10);
});

test('Home navigation opens the homepage at the top', async ({ page }) => {
  await page.goto('/courses/digital-marketing');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const openButton = page.getByRole('button', { name: 'Open navigation' });
  if (await openButton.isVisible()) await openButton.click();
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText("Don't Just Learn a Skill.");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const reopenButton = page.getByRole('button', { name: 'Open navigation' });
  if (await reopenButton.isVisible()) await reopenButton.click();
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Home', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10);
});

test('skip link moves keyboard users to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await expect(page.getByRole('main')).toBeVisible();
});
