import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE        = 'http://localhost:3001'
OUT         = Path(__file__).parent / 'manual_screenshots'
W, H        = 1440, 900
ADMIN_EMAIL = 'admin@globallinkers.com'
ADMIN_PASS  = 'admin123456'
JOB_SLUG    = 'head-of-marketing-flutterwave'
COURSE_SLUG = 'hr-management-fundamentals'

OUT.mkdir(exist_ok=True)

def shot(page, name, url, scroll_y=0, wait_ms=0):
    print(f'  > {name}')
    try:
        page.goto(f'{BASE}{url}', wait_until='networkidle', timeout=20000)
        if scroll_y:
            page.evaluate(f'window.scrollTo(0, {scroll_y})')
        if wait_ms:
            page.wait_for_timeout(wait_ms)
        page.screenshot(path=str(OUT / f'{name}.png'), full_page=False)
    except Exception as e:
        print(f'    WARN: {name} -- {str(e)[:80]}')

def login(page, email, password):
    page.goto(f'{BASE}/login', wait_until='networkidle', timeout=20000)
    page.fill('input[type="email"]', email)
    page.fill('input[type="password"]', password)
    page.click('button[type="submit"]')
    page.wait_for_timeout(3000)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    ctx     = browser.new_context(viewport={'width': W, 'height': H})
    page    = ctx.new_page()

    print('PUBLIC PAGES')
    shot(page, '01_landing',        '/')
    shot(page, '02_jobs_list',      '/jobs',                    wait_ms=1000)
    shot(page, '03_job_detail',     f'/jobs/{JOB_SLUG}',        wait_ms=800)
    shot(page, '04_job_detail_mid', f'/jobs/{JOB_SLUG}',        scroll_y=600, wait_ms=300)
    shot(page, '05_post_a_job',     '/post-a-job',              wait_ms=500)
    shot(page, '06_talent_pool',    '/talent-pool',             wait_ms=500)
    shot(page, '07_courses',        '/learning',                wait_ms=1000)
    shot(page, '08_course_detail',  f'/learning/{COURSE_SLUG}', wait_ms=800)
    shot(page, '09_services',       '/services',                wait_ms=500)
    shot(page, '10_contact',        '/contact',                 wait_ms=500)
    shot(page, '11_login',          '/login',                   wait_ms=300)
    shot(page, '12_register',       '/register',                wait_ms=300)

    print('AUTHENTICATED PAGES')
    login(page, ADMIN_EMAIL, ADMIN_PASS)
    print('  logged in as admin')

    shot(page, '13_network',        '/network',               wait_ms=1500)
    shot(page, '14_profile_edit',   '/profile/edit',          wait_ms=800)
    shot(page, '15_my_courses',     '/learning/my-courses',   wait_ms=800)
    shot(page, '16_dashboard',      '/dashboard',             wait_ms=800)
    shot(page, '17_course_learn',   f'/learning/{COURSE_SLUG}/learn', wait_ms=2000)

    print('ADMIN PAGES')
    shot(page, '18_admin_overview',     '/admin',                 wait_ms=1000)
    shot(page, '19_admin_jobs',         '/admin/jobs',            wait_ms=1000)
    shot(page, '20_admin_submissions',  '/admin/job-submissions', wait_ms=1000)
    shot(page, '21_admin_applications', '/admin/applications',    wait_ms=1000)
    shot(page, '22_admin_inquiries',    '/admin/inquiries',       wait_ms=1200)
    shot(page, '23_admin_learning',     '/admin/learning',        wait_ms=1000)
    shot(page, '24_admin_talent',       '/admin/talent-pool',     wait_ms=1000)
    shot(page, '25_admin_users',        '/admin/users',           wait_ms=1000)
    shot(page, '26_instructor',         '/instructor',            wait_ms=800)
    shot(page, '27_instructor_courses', '/instructor/courses',    wait_ms=800)

    browser.close()
    files = list(OUT.glob('*.png'))
    print(f'DONE: {len(files)} screenshots in manual_screenshots/')
