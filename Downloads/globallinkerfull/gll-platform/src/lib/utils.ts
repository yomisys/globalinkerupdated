import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export function formatSalary(min?: number | null, max?: number | null, currency = 'NGN') {
  if (!min && !max) return 'Salary not disclosed'
  const f = (n: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
  if (min && max) return `${f(min)} – ${f(max)}/mo`
  if (min) return `From ${f(min)}/mo`
  return `Up to ${f(max!)}/mo`
}

export function timeAgo(date: Date | string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s/60)}m ago`
  if (s < 86400) return `${Math.floor(s/3600)}h ago`
  if (s < 604800) return `${Math.floor(s/86400)}d ago`
  return new Date(date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const INDUSTRIES = [
  'Banking & Finance','Oil & Gas','Technology','Telecommunications','Healthcare',
  'Manufacturing','FMCG','Consulting','Real Estate','Education','Logistics',
  'Agriculture','Media & Entertainment','Government','NGO/Non-profit','Legal',
  'Insurance','Retail','Other'
]

export const JOB_FUNCTIONS = [
  'Accounting & Finance','Administration','Business Development','Customer Service',
  'Engineering','Human Resources','Information Technology','Legal',
  'Marketing & Communications','Operations','Procurement & Supply Chain',
  'Project Management','Research & Analytics','Sales','Strategy','Other'
]

export const GLL_SERVICES = [
  { id: 'recruitment', label: 'Recruitment & Talent Acquisition', icon: '👥',
    desc: 'Full-cycle recruitment, executive search, onboarding design, and panel participation.' },
  { id: 'hr-admin', label: 'HR Administration & Compliance', icon: '📋',
    desc: 'HR audits, contracts, statutory compliance, and policy handbook development.' },
  { id: 'outsourced-hr', label: 'Outsourced HR Services', icon: '🏢',
    desc: 'Fully outsourced HR department, monthly advisory, and payroll management.' },
  { id: 'performance', label: 'Performance Management', icon: '📈',
    desc: 'KPI/OKR frameworks, competency models, PIPs, and review system design.' },
  { id: 'hr-strategy', label: 'HR Strategy & Org Development', icon: '🎯',
    desc: 'Workforce planning, org structure, succession planning, culture change.' },
  { id: 'employee-relations', label: 'Employee Relations', icon: '🤝',
    desc: 'Conflict resolution, engagement strategies, grievance handling, mediation.' },
]

export const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT - Abuja','Gombe',
  'Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos',
  'Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto',
  'Taraba','Yobe','Zamfara'
]
