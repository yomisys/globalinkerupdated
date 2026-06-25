import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const BASE = 'http://localhost:3001';
const OUT  = path.join(path.dirname(fileURLToPath(import.meta.url)), 'manual_screenshots');
const W    = 1440;
const H    = 900;

const ADMIN_EMAIL = 'admin@globallinkers.com';
const ADMIN_PASS  = 'admin123456';

const JOB_SLUG    = 'head-of-marketing-flutterwave';
const COURSE_SLUG = 'hr-management-fundamentals';

async function shot(page, name, url, opts = {}) {
  console.log(`  → ${name}`);
  try {
    await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle', timeout: 15000 });
    if (opts.scrollY) await page.evaluate(y => window.scrollTo(0, y), opts.scrollY);
    if (opts.wait)    await page.waitForTimeout(opts.wait);
    if (opts.click)   { await page.click(opts.click).catch(() => {}); await page.waitForTimeout(800); }
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: opts.fullPage ?? false });
  } catch (e) {
    console.warn(`    WARN: ${name} — ${e.message.slice(0, 80)}`);
  }
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 15000 });
  await page.fill('input[type="email"], input[name="email"]', email);
  await page.fill('input[type="password"], input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2500);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx     = await browser.newContext({ viewport: { width: W, height: H } });
  const page    = await ctx.newPage();

  // ── PUBLIC PAGES ──────────────────────────────────────────────────────────
  console.log('\n[1/3] Public pages');
  await shot(page, '01_landing',        '/');
  await shot(page, '02_jobs_list',      '/jobs',                  { wait: 800 });
  await shot(page, '03_job_detail',     `/jobs/${JOB_SLUG}`,      { wait: 800 });
  await shot(page, '04_job_detail_mid', `/jobs/${JOB_SLUG}`,      { scrollY: 600, wait: 300 });
  await shot(page, '05_post_a_job',     '/post-a-job',            { wait: 500 });
  await shot(page, '06_talent_pool',    '/talent-pool',           { wait: 500 });
  await shot(page, '07_courses',        '/learning',              { wait: 800 });
  await shot(page, '08_course_detail',  `/learning/${COURSE_SLUG}`, { wait: 800 });
  await shot(page, '09_services',       '/services',              { wait: 500 });
  await shot(page, '10_contact',        '/contact',               { wait: 500 });
  await shot(page, '11_login',          '/login',                 { wait: 300 });
  await shot(page, '12_register',       '/register',              { wait: 300 });

  // ── AUTHENTICATED PAGES (log in as admin) ─────────────────────────────────
  console.log('\n[2/3] Authenticated pages (logging in as admin)');
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  console.log('    logged in');

  await shot(page, '13_network',        '/network',               { wait: 1200 });
  await shot(page, '14_profile_edit',   '/profile/edit',          { wait: 600 });
  await shot(page, '15_my_courses',     '/learning/my-courses',   { wait: 600 });
  await shot(page, '16_dashboard',      '/dashboard',             { wait: 600 });

  // course learning player – need to be enrolled; try anyway
  await shot(page, '17_course_learn',   `/learning/${COURSE_SLUG}/learn`, { wait: 1500 });

  // ── ADMIN PAGES ────────────────────────────────────────────────────────────
  console.log('\n[3/3] Admin pages');
  await shot(page, '18_admin_overview',     '/admin',                    { wait: 800 });
  await shot(page, '19_admin_jobs',         '/admin/jobs',               { wait: 800 });
  await shot(page, '20_admin_submissions',  '/admin/job-submissions',    { wait: 800 });
  await shot(page, '21_admin_applications', '/admin/applications',       { wait: 800 });
  await shot(page, '22_admin_inquiries',    '/admin/inquiries',          { wait: 800 });
  await shot(page, '23_admin_learning',     '/admin/learning',           { wait: 800 });
  await shot(page, '24_admin_talent',       '/admin/talent-pool',        { wait: 800 });
  await shot(page, '25_admin_users',        '/admin/users',              { wait: 800 });
  await shot(page, '26_admin_learning_review', '/admin/learning',
    { click: 'a[href*="/admin/learning/"]', wait: 1000 });

  await browser.close();
  console.log('\n✅ Screenshots saved to manual_screenshots/');
})();
