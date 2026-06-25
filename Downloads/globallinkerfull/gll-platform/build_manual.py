"""
Build GLL Platform User Manual as a Word document with screenshots.
"""
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

BASE   = Path(__file__).parent
SHOTS  = BASE / 'manual_screenshots'
OUT    = BASE / 'GLL_Platform_User_Manual.docx'

NAVY   = RGBColor(0x1C, 0x3A, 0x6E)
GOLD   = RGBColor(0xF5, 0xA6, 0x23)
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
LGRAY  = RGBColor(0xF3, 0xF4, 0xF6)
DKGRAY = RGBColor(0x6B, 0x72, 0x80)


# ── helpers ────────────────────────────────────────────────────────────────

def add_picture(doc, filename, width=Inches(6)):
    """Insert a screenshot, rounded border, centred."""
    path = SHOTS / filename
    if not path.exists():
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(path), width=width)
    # light bottom margin
    p.paragraph_format.space_after = Pt(6)


def add_caption(doc, text):
    p = doc.add_paragraph(text)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.runs[0]
    run.font.size  = Pt(9)
    run.font.color.rgb = DKGRAY
    run.font.italic = True
    p.paragraph_format.space_after = Pt(12)


def heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.color.rgb = NAVY
    if level == 1:
        h.paragraph_format.space_before = Pt(20)
        h.paragraph_format.space_after  = Pt(6)
    else:
        h.paragraph_format.space_before = Pt(14)
        h.paragraph_format.space_after  = Pt(4)
    return h


def para(doc, text, bold=False, size=11):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size  = Pt(size)
    run.font.bold  = bold
    p.paragraph_format.space_after = Pt(6)
    return p


def bullet(doc, text, level=0):
    p = doc.add_paragraph(style='List Bullet')
    run = p.add_run(text)
    run.font.size = Pt(10.5)
    p.paragraph_format.space_after = Pt(3)
    return p


def step(doc, number, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.left_indent = Inches(0.2)
    nr = p.add_run(f'{number}. ')
    nr.font.bold  = True
    nr.font.color.rgb = NAVY
    nr.font.size  = Pt(10.5)
    tr = p.add_run(text)
    tr.font.size  = Pt(10.5)


def info_box(doc, text):
    """Light-blue tip box."""
    p = doc.add_paragraph()
    p.paragraph_format.left_indent  = Inches(0.3)
    p.paragraph_format.right_indent = Inches(0.3)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after  = Pt(10)
    shading = OxmlElement('w:shd')
    shading.set(qn('w:val'), 'clear')
    shading.set(qn('w:color'), 'auto')
    shading.set(qn('w:fill'), 'EFF6FF')
    p._p.get_or_add_pPr().append(shading)
    run = p.add_run(f'  ℹ  {text}')
    run.font.size  = Pt(10)
    run.font.color.rgb = RGBColor(0x1E, 0x40, 0xAF)


def table_2col(doc, rows, header=None):
    """Build a styled 2-column table."""
    cols = 2
    t = doc.add_table(rows=len(rows) + (1 if header else 0), cols=cols)
    t.style = 'Table Grid'
    t.autofit = True

    start = 0
    if header:
        row = t.rows[0]
        for i, h in enumerate(header):
            c = row.cells[i]
            c.text = h
            # navy background
            shading = OxmlElement('w:shd')
            shading.set(qn('w:val'), 'clear')
            shading.set(qn('w:color'), 'auto')
            shading.set(qn('w:fill'), '1C3A6E')
            c._tc.get_or_add_tcPr().append(shading)
            for run in c.paragraphs[0].runs:
                run.font.color.rgb = WHITE
                run.font.bold = True
                run.font.size = Pt(10)
        start = 1

    for ri, row_data in enumerate(rows):
        row = t.rows[ri + start]
        fill = 'F9FAFB' if ri % 2 == 0 else 'FFFFFF'
        for ci, val in enumerate(row_data):
            c = row.cells[ci]
            c.text = str(val)
            shading = OxmlElement('w:shd')
            shading.set(qn('w:val'), 'clear')
            shading.set(qn('w:color'), 'auto')
            shading.set(qn('w:fill'), fill)
            c._tc.get_or_add_tcPr().append(shading)
            for run in c.paragraphs[0].runs:
                run.font.size = Pt(10)
    doc.add_paragraph()


def page_break(doc):
    doc.add_page_break()


# ── cover page ─────────────────────────────────────────────────────────────

def build_cover(doc):
    doc.add_paragraph()
    doc.add_paragraph()
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = title.add_run('GLL Platform')
    r.font.size = Pt(36)
    r.font.bold = True
    r.font.color.rgb = NAVY

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    s = sub.add_run('User Manual')
    s.font.size = Pt(24)
    s.font.color.rgb = GOLD

    doc.add_paragraph()
    add_picture(doc, '01_landing.png', width=Inches(6.5))

    doc.add_paragraph()
    tagline = doc.add_paragraph()
    tagline.alignment = WD_ALIGN_PARAGRAPH.CENTER
    t = tagline.add_run('Connecting Talent, Employers, and HR Professionals Across Nigeria')
    t.font.size = Pt(12)
    t.font.color.rgb = DKGRAY
    t.font.italic = True

    page_break(doc)


# ── section builders ────────────────────────────────────────────────────────

def section_overview(doc):
    heading(doc, '1. Platform Overview')
    para(doc,
         'The GLL Platform is an all-in-one HR and career platform that brings four pillars '
         'together under one roof: Jobs, Talent Pool, Learning (LMS), and a professional '
         'Network. Supporting these is a B2B Services section for HR consulting, '
         'a full Instructor Portal, and a comprehensive Admin Panel for platform operators.')

    table_2col(doc, [
        ['Jobs',         'Browse and apply for jobs; employers post and manage listings'],
        ['Talent Pool',  'Register your profile so GLL can match you to opportunities directly'],
        ['Learning',     'Enrol in HR, leadership, and professional development courses'],
        ['Network',      'Share ideas, follow professionals, and engage in the community feed'],
        ['Services',     'B2B HR consulting offerings for businesses of all sizes'],
    ], header=['Pillar', 'What it does'])


def section_getting_started(doc):
    heading(doc, '2. Getting Started')

    heading(doc, '2.1  Creating an Account', level=2)
    add_picture(doc, '12_register.png')
    add_caption(doc, 'Registration page')
    step(doc, 1, 'Click Register in the top navigation bar.')
    step(doc, 2, 'Enter your Full Name, Email address, and a Password (minimum 8 characters).')
    step(doc, 3, 'Click Create Account.')
    step(doc, 4, 'You will be redirected to the login page.')
    info_box(doc, 'Your default role is JOB_SEEKER. An administrator can upgrade your role '
                  '(e.g., to INSTRUCTOR or EMPLOYER) after registration.')

    heading(doc, '2.2  Logging In', level=2)
    add_picture(doc, '11_login.png')
    add_caption(doc, 'Login page')
    step(doc, 1, 'Click Login in the navigation bar.')
    step(doc, 2, 'Enter your Email and Password.')
    step(doc, 3, 'Click Sign In. You are redirected to the home page as a logged-in user.')


def section_jobs(doc):
    heading(doc, '3. Jobs — For Job Seekers')

    heading(doc, '3.1  Browsing Jobs', level=2)
    add_picture(doc, '02_jobs_list.png')
    add_caption(doc, 'Jobs listing page with search and filters')
    para(doc, 'Navigate to Jobs in the top menu. The job board displays all active listings.')
    para(doc, 'Available search & filter options:', bold=True)
    table_2col(doc, [
        ['Keyword search',    'Job title, company name, any keyword'],
        ['Job Type',          'Full-time, Part-time, Contract, Remote, Hybrid, Internship'],
        ['Experience Level',  'Entry, Mid-level, Senior, Lead, Executive'],
        ['Industry',          '15+ industries (Banking, Technology, Oil & Gas, Healthcare, etc.)'],
        ['GLL Managed',       'Toggle to show only GLL-managed recruitment roles'],
    ], header=['Filter', 'Options'])

    heading(doc, '3.2  Viewing a Job', level=2)
    add_picture(doc, '03_job_detail.png')
    add_caption(doc, 'Job detail page — top section')
    add_picture(doc, '04_job_detail_mid.png')
    add_caption(doc, 'Job detail page — description, requirements, and apply button')
    para(doc, 'Click any job card to open the full job detail page. You will see:')
    for item in [
        'Company name, logo, and location',
        'Job type, experience level, industry, and application deadline',
        'Salary range (if the employer chose to display it)',
        'Full job description, requirements, and responsibilities',
        'Required skills displayed as badges',
        'Application count and views',
        'Featured or GLL Managed badges where applicable',
        'Related jobs in the same industry (at the bottom)',
    ]:
        bullet(doc, item)

    heading(doc, '3.3  Applying for a Job', level=2)
    info_box(doc, 'You must be logged in to apply.')
    step(doc, 1, 'On the job detail page, click Apply Now.')
    step(doc, 2, 'A dialog appears. Your name and email are pre-filled from your account.')
    step(doc, 3, 'Write a cover letter in the text area (optional but recommended).')
    step(doc, 4, 'Paste your CV URL if you have one hosted online.')
    step(doc, 5, 'Click Submit Application.')
    para(doc, 'Track your application status in Dashboard > My Applications.')

    heading(doc, '3.4  Application Statuses', level=2)
    table_2col(doc, [
        ['SUBMITTED',   'Application received, not yet reviewed'],
        ['REVIEWING',   'The employer is actively reviewing your application'],
        ['SHORTLISTED', 'You have been shortlisted for further consideration'],
        ['INTERVIEW',   'You have been invited for an interview'],
        ['OFFERED',     'A job offer has been extended to you'],
        ['HIRED',       'Congratulations — you have been hired'],
        ['REJECTED',    'The employer has moved forward with other candidates'],
    ], header=['Status', 'Meaning'])


def section_talent_pool(doc):
    heading(doc, '4. Talent Pool — Register as a Candidate')
    add_picture(doc, '06_talent_pool.png')
    add_caption(doc, 'Talent Pool registration form')
    para(doc,
         'The Talent Pool is different from applying for a specific job. By registering, you allow '
         'the GLL team to proactively match your profile to relevant opportunities and reach out '
         'to you directly.')

    heading(doc, '4.1  How to Register', level=2)
    para(doc, 'Navigate to Talent Pool and click Join the Talent Pool. The form has four steps:')

    for title, items in [
        ('Step 1 — Personal Details', [
            'Full name, email address, phone number',
            'Location (select your Nigerian state or city)',
        ]),
        ('Step 2 — Professional Background', [
            'Industry and job function',
            'Current role and desired role',
            'Years of experience, highest qualification, field of study',
        ]),
        ('Step 3 — Skills & Preferences', [
            'Key skills (type and press Enter to add each skill tag)',
            'Preferred employment types',
            'Minimum and maximum salary expectation',
            'LinkedIn profile URL',
            'CV/Resume upload (PDF, DOC, or DOCX — maximum 5 MB)',
        ]),
        ('Step 4 — Final Details', [
            'Any additional notes',
            'How you heard about GLL',
            'Data consent checkbox (required)',
        ]),
    ]:
        p = doc.add_paragraph()
        r = p.add_run(title)
        r.font.bold  = True
        r.font.color.rgb = NAVY
        r.font.size  = Pt(11)
        for i in items:
            bullet(doc, i)

    heading(doc, '4.2  Talent Pool Statuses', level=2)
    table_2col(doc, [
        ['ACTIVE',    'Profile is live and visible to the GLL recruitment team'],
        ['CONTACTED', 'GLL has reached out to you regarding an opportunity'],
        ['PLACED',    'You have been successfully placed in a role'],
        ['INACTIVE',  'Profile is no longer being actively matched'],
    ], header=['Status', 'Meaning'])


def section_network(doc):
    heading(doc, '5. Network — Social & Professional Feed')
    add_picture(doc, '13_network.png')
    add_caption(doc, 'The Network feed with post composer and trending sidebar')

    heading(doc, '5.1  Viewing the Feed', level=2)
    para(doc, 'Navigate to Network. The feed shows posts from all platform members.')
    para(doc, 'Filter the feed using the tabs at the top:', bold=False)
    bullet(doc, 'All Posts — everything on the platform')
    bullet(doc, 'Following — only posts from people you follow')
    bullet(doc, 'Tags — click any trending tag (e.g. #HRTech, #NigeriaJobs) to filter')

    heading(doc, '5.2  Creating a Post', level=2)
    info_box(doc, 'You must be logged in to post.')
    step(doc, 1, 'Click the post composer at the top of the feed.')
    step(doc, 2, 'Choose a post type: Thought, Article, Achievement, Question, or Job Share.')
    step(doc, 3, 'Write your content (maximum 2,000 characters).')
    step(doc, 4, 'Add tags by typing and pressing Enter.')
    step(doc, 5, 'Click Post.')

    heading(doc, '5.3  Post Types', level=2)
    table_2col(doc, [
        ['Thought',     'Quick opinions, reflections, short updates'],
        ['Article',     'Long-form written content'],
        ['Achievement', 'Certifications, promotions, milestones'],
        ['Question',    'Ask the community for advice'],
        ['Job Share',   'Share a job opportunity with your network'],
    ], header=['Type', 'Use for'])

    heading(doc, '5.4  Interacting with Posts', level=2)
    bullet(doc, 'Like — click the heart icon to like/unlike a post')
    bullet(doc, 'Comment — click Comment, type your message, press Post')
    bullet(doc, 'Reply — click Reply under any comment to add a threaded reply')
    bullet(doc, 'Share — copy the direct link to a post')
    bullet(doc, 'Delete — use the ... menu on your own posts')

    heading(doc, '5.5  Following People', level=2)
    step(doc, 1, 'Go to Network > People to see all platform members.')
    step(doc, 2, 'Use the search bar to find someone by name or headline.')
    step(doc, 3, 'Click Follow on their card. Click Following to unfollow.')


def section_learning(doc):
    heading(doc, '6. Learning — Enrol in Courses')

    heading(doc, '6.1  Browsing the Course Catalog', level=2)
    add_picture(doc, '07_courses.png')
    add_caption(doc, 'Course catalog with search and filter')
    para(doc, 'Navigate to Learning. All published courses are displayed as cards.')
    table_2col(doc, [
        ['Search',   'Course title keyword'],
        ['Category', 'HR Management, Leadership, Data Analytics, Technology, etc.'],
        ['Level',    'Beginner, Intermediate, Advanced'],
    ], header=['Filter', 'Options'])

    heading(doc, '6.2  Course Detail Page', level=2)
    add_picture(doc, '08_course_detail.png')
    add_caption(doc, 'Course detail page showing curriculum and instructor')
    bullet(doc, 'Price and enrolment button')
    bullet(doc, 'What you will learn — key outcomes and skills')
    bullet(doc, 'Full curriculum — modules and lessons with lesson types and duration')
    bullet(doc, 'Free preview lessons can be viewed before enrolling')
    bullet(doc, 'Instructor bio and student reviews')
    bullet(doc, 'Certificate badge if the course awards a certificate')

    heading(doc, '6.3  Enrolling in a Course', level=2)
    info_box(doc, 'You must be logged in to enrol.')
    step(doc, 1, 'On the course detail page, click Enrol Now (or Enrol Free).')
    step(doc, 2, 'For paid courses, complete the payment flow.')
    step(doc, 3, 'Click Start Learning to begin.')

    heading(doc, '6.4  Taking a Lesson', level=2)
    add_picture(doc, '17_course_learn.png')
    add_caption(doc, 'Course learning player with sidebar navigation and progress bar')
    table_2col(doc, [
        ['Video',            'Watch the video. Marked complete automatically when the video ends.'],
        ['Text / Document',  'Read the content, then click Mark as Complete.'],
        ['Quiz',             'Answer all multiple-choice questions and click Submit. Retry if you do not pass.'],
    ], header=['Lesson Type', 'How it works'])

    heading(doc, '6.5  Certificates', level=2)
    para(doc,
         'When all lessons are complete, a Course Completed banner appears. '
         'Click View Certificate to see and save your certificate. '
         'It can also be accessed from Learning > My Courses at any time.')

    heading(doc, '6.6  My Courses', level=2)
    add_picture(doc, '15_my_courses.png')
    add_caption(doc, 'My Courses page showing enrolment progress')


def section_profile(doc):
    heading(doc, '7. Your Profile')
    add_picture(doc, '14_profile_edit.png')
    add_caption(doc, 'Profile edit page')
    para(doc, 'Click your name or avatar in the top navigation and select My Profile to view your public profile. '
              'Click Edit Profile (or go to /profile/edit) to update your information.')
    table_2col(doc, [
        ['Headline',         'Short professional tagline'],
        ['Current Title',    'Your current role and company'],
        ['Industry',         'Your professional industry'],
        ['Years of Exp.',    'Numeric years of experience'],
        ['Location',         'City / state'],
        ['Bio',              'A paragraph about yourself shown publicly'],
        ['Skills',           'Add or remove skill tags'],
        ['Phone',            'Contact number'],
        ['Website',          'Personal or company website URL'],
        ['LinkedIn',         'Your LinkedIn profile URL'],
        ['Open to Work',     'Displays "Open to Work" badge on your profile'],
    ], header=['Field', 'Description'])


def section_dashboard(doc):
    heading(doc, '8. Dashboard — Track Your Applications')
    add_picture(doc, '16_dashboard.png')
    add_caption(doc, 'User dashboard showing submitted applications')
    para(doc,
         'Navigate to Dashboard (via the user menu) to see all job applications you have submitted. '
         'Status badges show where each application currently stands. '
         'Applications are sorted from most recent to oldest.')


def section_post_job(doc):
    heading(doc, '9. Employers — Post a Job')
    add_picture(doc, '05_post_a_job.png')
    add_caption(doc, 'Post a Job — multi-step form for employers')
    para(doc,
         'Employers do not need an account to submit a job posting. '
         'All submissions go through a review process before going live.')

    heading(doc, '9.1  Submitting a Job', level=2)
    para(doc, 'Navigate to Post a Job. The form has four steps:')
    for title, items in [
        ('Step 1 — Contact Information', [
            'Your full name, business email address, phone number',
        ]),
        ('Step 2 — Job Details', [
            'Job title, company name, location, industry',
            'Job type, experience level, application deadline',
            'Salary range (min, max, currency) — option to hide salary publicly',
        ]),
        ('Step 3 — Job Content', [
            'Job description, requirements, responsibilities',
            'Required skills (add skill tags)',
        ]),
        ('Step 4 — Review & Submit', [
            'Preview your complete job posting, then click Submit for Review',
        ]),
    ]:
        p = doc.add_paragraph()
        r = p.add_run(title)
        r.font.bold = True
        r.font.color.rgb = NAVY
        r.font.size = Pt(11)
        for i in items:
            bullet(doc, i)

    heading(doc, '9.2  Job Submission Statuses', level=2)
    table_2col(doc, [
        ['PENDING',            'Awaiting review by the GLL admin team'],
        ['APPROVED',           'Live on the public job board'],
        ['CHANGES_REQUESTED',  'GLL has requested edits before approval'],
        ['REJECTED',           'Does not meet platform guidelines'],
    ], header=['Status', 'Meaning'])


def section_services(doc):
    heading(doc, '10. Services — HR Consulting for Businesses')
    add_picture(doc, '09_services.png')
    add_caption(doc, 'GLL Services page')
    add_picture(doc, '10_contact.png')
    add_caption(doc, 'Contact & B2B Enquiry form')

    heading(doc, '10.1  Available Services', level=2)
    table_2col(doc, [
        ['Recruitment & Headhunting',      'End-to-end talent acquisition, executive search, CV screening'],
        ['HR Administration & Compliance', 'Policy development, labour law compliance, documentation'],
        ['Outsourced HR',                  'Full HR department services for SMEs'],
        ['Performance Management',         'KPI frameworks, appraisal systems, PIPs'],
        ['HR Strategy & Planning',         'Workforce planning, succession planning, org design'],
        ['Employee Relations',             'Conflict resolution, disciplinary processes, engagement'],
    ], header=['Service', 'What is included'])

    heading(doc, '10.2  Pricing Tiers', level=2)
    table_2col(doc, [
        ['Starter',          'Policy review, basic advisory, payroll support, leave management'],
        ['Growth (popular)', 'Starter + recruitment, performance, compliance, dedicated HR advisor'],
        ['Enterprise',       'Growth + unlimited recruitment, full HR ops, L&D, board advisory'],
    ], header=['Plan', 'Key Inclusions'])

    heading(doc, '10.3  Making a B2B Enquiry', level=2)
    para(doc, 'Navigate to Contact and complete the Business Enquiry Form:')
    step(doc, 1, 'Enter company name, contact person, email, and phone.')
    step(doc, 2, 'Select company size and industry.')
    step(doc, 3, 'Tick all services you are interested in.')
    step(doc, 4, 'Select your approximate budget range and start timeline.')
    step(doc, 5, 'Describe your specific HR challenge in the message box (min 20 characters).')
    step(doc, 6, 'Click Submit Enquiry. A GLL representative will contact you within 1-2 business days.')


def section_instructor(doc):
    heading(doc, '11. Instructor Portal — Create Courses')
    info_box(doc, 'Your account must have the INSTRUCTOR role. Contact GLL admin to have your role upgraded.')

    heading(doc, '11.1  Instructor Dashboard', level=2)
    add_picture(doc, '26_instructor.png')
    add_caption(doc, 'Instructor dashboard showing course stats and list')
    para(doc,
         'Navigate to Instructor (appears in your menu after role upgrade). '
         'The dashboard shows your total courses, published count, total enrolments, '
         'and average ratings.')

    heading(doc, '11.2  My Courses', level=2)
    add_picture(doc, '27_instructor_courses.png')
    add_caption(doc, 'Instructor course grid')

    heading(doc, '11.3  Creating a New Course', level=2)
    step(doc, 1, 'Go to Instructor > My Courses and click Create New Course.')
    step(doc, 2, 'Fill in: Title, Category, Level, Description, What you will learn, Thumbnail, Price, Certificate toggle.')
    step(doc, 3, 'Click Save as Draft to save without submitting.')

    heading(doc, '11.4  Building Your Curriculum', level=2)
    para(doc, 'Inside the course editor, add Modules then Lessons within each module.')
    table_2col(doc, [
        ['Video',     'Paste a YouTube URL or upload an MP4 file. Set estimated duration in minutes.'],
        ['Text',      'Rich-text reading material with formatting.'],
        ['Quiz',      'Multiple-choice questions with a pass mark. Learners can retry.'],
        ['Document',  'Upload a PDF or paste formatted reference material.'],
    ], header=['Lesson Type', 'What to add'])
    para(doc, 'Toggle Free Preview on a lesson to let non-enrolled visitors view it.')

    heading(doc, '11.5  Submitting for Review', level=2)
    step(doc, 1, 'Open the course from Instructor > My Courses.')
    step(doc, 2, 'Click Submit for Review. Status changes to PENDING_REVIEW.')
    step(doc, 3, 'The GLL admin team will review the course and notify you when it is PUBLISHED or if changes are needed.')

    heading(doc, '11.6  Course Statuses', level=2)
    table_2col(doc, [
        ['DRAFT',          'Work in progress — not visible to learners'],
        ['PENDING_REVIEW', 'Submitted and awaiting admin approval'],
        ['PUBLISHED',      'Live on the course catalog — learners can enrol'],
        ['ARCHIVED',       'Removed from the catalog (can be restored by admin)'],
    ], header=['Status', 'Meaning'])


def section_admin(doc):
    heading(doc, '12. Admin Panel — Platform Management')
    info_box(doc, 'The admin panel is accessible only to accounts with the ADMIN role. URL: /admin')

    # Overview
    heading(doc, '12.1  Dashboard Overview', level=2)
    add_picture(doc, '18_admin_overview.png')
    add_caption(doc, 'Admin dashboard showing live platform metrics')
    para(doc, 'The admin home page shows live counts across all modules: Talent Pool, Active Jobs, '
              'B2B Inquiries, Registered Users, Applications, Published Courses, and Enrollments. '
              'An alert banner highlights any courses awaiting review.')

    # Jobs
    heading(doc, '12.2  Managing Jobs', level=2)
    add_picture(doc, '19_admin_jobs.png')
    add_caption(doc, 'Admin Jobs management — full CRUD with search and filters')
    bullet(doc, 'Search by title or company name; filter by Active or Inactive status')
    bullet(doc, 'Create a job directly — bypasses the employer review process')
    bullet(doc, 'Toggle active/inactive — hides a job from the public board without deleting it')
    bullet(doc, 'Mark as Featured — highlights the job on the public board')
    bullet(doc, 'Edit any job field; delete a job permanently')

    # Submissions
    heading(doc, '12.3  Managing Job Submissions', level=2)
    add_picture(doc, '20_admin_submissions.png')
    add_caption(doc, 'Admin Job Submissions — review, approve, or reject employer submissions')
    para(doc, 'Employer-submitted jobs arrive here for review before going live. '
              'Click Review on any card to expand the full job content.')
    table_2col(doc, [
        ['Approve & Publish',   'Makes the job live on the public board immediately'],
        ['Request Changes',     'Sends back with notes explaining what needs fixing'],
        ['Reject',              'Declines the submission permanently'],
    ], header=['Action', 'What it does'])
    para(doc, 'Before approving, you can optionally mark the job as Featured or GLL Managed, '
              'and add notes to the client.')

    # Applications
    heading(doc, '12.4  Managing Applications', level=2)
    add_picture(doc, '21_admin_applications.png')
    add_caption(doc, 'Admin Applications — view, filter, and update application status')
    para(doc, 'View all job applications. Click the expand arrow to see the cover letter, '
              'CV link, and add internal notes. Update status via the Actions dropdown.')

    # Inquiries
    heading(doc, '12.5  Managing B2B Inquiries', level=2)
    add_picture(doc, '22_admin_inquiries.png')
    add_caption(doc, 'Admin Inquiries — Kanban board with search')
    para(doc, 'B2B enquiries are displayed in a Kanban board: '
              'NEW > CONTACTED > PROPOSAL_SENT > NEGOTIATING > CONVERTED / LOST. '
              'Use the search bar to find an enquiry by company name, contact, or email. '
              'Click the next-stage button on each card to advance it, or mark it as Lost.')

    # LMS
    heading(doc, '12.6  Managing the LMS', level=2)
    add_picture(doc, '23_admin_learning.png')
    add_caption(doc, 'Admin LMS Management — course list with stats')
    para(doc, 'The stats bar shows total, published, and pending courses. '
              'Click Review on PENDING_REVIEW courses to see the full curriculum. '
              'Click Approve & Publish to make a course live, or Reject / Archive to decline.')

    # Talent
    heading(doc, '12.7  Managing the Talent Pool', level=2)
    add_picture(doc, '24_admin_talent.png')
    add_caption(doc, 'Admin Talent Pool — searchable candidate database with CSV export')
    para(doc, 'Search by name, email, or skill. Filter by industry and status. '
              'Click the expand arrow to see full candidate details. '
              'Update status via the row dropdown. Click Export CSV to download all data as a spreadsheet.')

    # Users
    heading(doc, '12.8  Managing Users', level=2)
    add_picture(doc, '25_admin_users.png')
    add_caption(doc, 'Admin Users — role management table')
    para(doc, 'Search by name or email; filter by role. '
              'Change a user\'s role using the Change Role dropdown — a confirmation prompt appears. '
              'You cannot demote your own admin account.')

    table_2col(doc, [
        ['JOB_SEEKER',  'Default — can browse and apply'],
        ['PROFESSIONAL','Full networking features'],
        ['EMPLOYER',    'Can submit job postings'],
        ['INSTRUCTOR',  'Can create and manage courses'],
        ['ADMIN',       'Full platform access'],
    ], header=['Role', 'Access level'])


def section_roles(doc):
    heading(doc, '13. User Roles & Permissions')
    table_2col(doc, [
        ['Browse jobs',         'All roles'],
        ['Apply for jobs',      'All roles'],
        ['Join talent pool',    'Job Seeker, Professional, Admin'],
        ['Post to Network',     'All roles'],
        ['Enrol in courses',    'All roles'],
        ['Submit job postings', 'Employer, Admin'],
        ['Create courses',      'Instructor, Admin'],
        ['Access admin panel',  'Admin only'],
        ['Approve / reject',    'Admin only'],
        ['Export data',         'Admin only'],
    ], header=['Feature', 'Roles with access'])


def section_appendix(doc):
    heading(doc, '14. Appendix — Status Definitions')

    for title, rows in [
        ('Job Application Statuses', [
            ['SUBMITTED',   'Application received, not yet reviewed'],
            ['REVIEWING',   'Employer is actively reviewing'],
            ['SHORTLISTED', 'Candidate is on the shortlist'],
            ['INTERVIEW',   'Interview has been scheduled or requested'],
            ['OFFERED',     'A formal offer has been made'],
            ['HIRED',       'Candidate accepted and hired'],
            ['REJECTED',    'Not selected for this role'],
        ]),
        ('Job Submission Statuses', [
            ['PENDING',            'Awaiting admin review'],
            ['APPROVED',           'Live on the job board'],
            ['CHANGES_REQUESTED',  'Edits needed before approval'],
            ['REJECTED',           'Does not meet platform guidelines'],
        ]),
        ('Course (LMS) Statuses', [
            ['DRAFT',          'Work in progress, not submitted'],
            ['PENDING_REVIEW', 'Submitted, awaiting admin approval'],
            ['PUBLISHED',      'Live and enrollable'],
            ['ARCHIVED',       'Removed from the catalog'],
        ]),
        ('Talent Pool Statuses', [
            ['ACTIVE',    'Profile is live and being matched'],
            ['CONTACTED', 'GLL has reached out about an opportunity'],
            ['PLACED',    'Successfully placed in a role'],
            ['INACTIVE',  'Profile is no longer active'],
        ]),
        ('B2B Inquiry Statuses', [
            ['NEW',             'Just submitted, not yet actioned'],
            ['CONTACTED',       'GLL team has made initial contact'],
            ['PROPOSAL_SENT',   'A proposal or quote has been sent'],
            ['NEGOTIATING',     'In active discussion about terms'],
            ['CONVERTED',       'Became a paying client'],
            ['LOST',            'Did not proceed'],
        ]),
    ]:
        heading(doc, title, level=2)
        table_2col(doc, rows, header=['Status', 'Meaning'])


# ── main ───────────────────────────────────────────────────────────────────

def build():
    doc = Document()

    # Page margins
    for section in doc.sections:
        section.top_margin    = Cm(2)
        section.bottom_margin = Cm(2)
        section.left_margin   = Cm(2.5)
        section.right_margin  = Cm(2.5)

    # Heading styles
    styles = doc.styles
    for level, size, bold in [(1, 18, True), (2, 13, True), (3, 11, True)]:
        style_name = f'Heading {level}'
        if style_name in [s.name for s in styles]:
            s = styles[style_name]
            s.font.color.rgb = NAVY
            s.font.size      = Pt(size)
            s.font.bold      = bold

    build_cover(doc)

    section_overview(doc);       page_break(doc)
    section_getting_started(doc);page_break(doc)
    section_jobs(doc);           page_break(doc)
    section_talent_pool(doc);    page_break(doc)
    section_network(doc);        page_break(doc)
    section_learning(doc);       page_break(doc)
    section_profile(doc);        page_break(doc)
    section_dashboard(doc);
    section_post_job(doc);       page_break(doc)
    section_services(doc);       page_break(doc)
    section_instructor(doc);     page_break(doc)
    section_admin(doc);          page_break(doc)
    section_roles(doc);
    section_appendix(doc)

    doc.save(str(OUT))
    print(f'Saved: {OUT}')

build()
