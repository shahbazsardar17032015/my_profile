const env = import.meta.env

function value(key, fallback = '') {
  const raw = env[key]
  return typeof raw === 'string' && raw.trim() ? raw.trim() : fallback
}

const siteName = value('VITE_SITE_NAME', 'Shahbaz Sardar')

export const siteConfig = {
  name: siteName,
  shortName: value('VITE_SITE_SHORT_NAME', siteName.split(' ')[0]),
  title: value('VITE_SITE_TITLE', `${siteName} | Portfolio & Case Studies`),
  description: value(
    'VITE_SITE_DESCRIPTION',
    `${siteName}, Senior Business Analyst: an interactive portfolio of nine enterprise case studies.`,
  ),
  disclaimer: value(
    'VITE_DISCLAIMER',
    'Personal portfolio. Not an official LTM, ITC Infotech or BAT record.',
  ),
  contactEmail: value('VITE_CONTACT_EMAIL'),
  emailSubject: value('VITE_EMAIL_SUBJECT', 'Portfolio enquiry'),
  emailBody: value('VITE_EMAIL_BODY', `Hello ${siteName.split(' ')[0]},`),
  linkedinUrl: value('VITE_LINKEDIN_URL'),
  resumeUrl: value('VITE_RESUME_URL'),
}

export const emailComposeUrl = (() => {
  if (!siteConfig.contactEmail) return ''
  const params = new URLSearchParams({
    to: siteConfig.contactEmail,
    su: siteConfig.emailSubject,
    body: siteConfig.emailBody,
    tf: 'cm',
  })
  return `https://mail.google.com/mail/u/0/?${params.toString()}`
})()
