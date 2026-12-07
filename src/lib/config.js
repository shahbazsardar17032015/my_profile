import resumeFile from '../../Personal_Doc/Shahbaz_Sardar_Sr_BA_DA 5+.pdf?url'
import portraitFile from '../../Personal_Doc/EF77AAD2-161D-4A62-9AC5-BA18414101EF_1_105_c.jpeg'

const env = import.meta.env

function value(key, fallback = '') {
  const raw = env[key]
  return typeof raw === 'string' && raw.trim() ? raw.trim() : fallback
}

const siteName = value('VITE_SITE_NAME', 'Shahbaz Sardar')
const resumeFileName = value('VITE_RESUME_FILENAME', 'Shahbaz_Sardar_Sr_BA_DA 5+.pdf')
const resumeUrl = value('VITE_RESUME_URL', resumeFile)
const portraitUrl = value('VITE_PORTRAIT_URL', portraitFile)
const portraitAlt = value('VITE_PORTRAIT_ALT', `${siteName} professional portrait`)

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
  resumeUrl,
  resumeFileName,
  resumeExternal: /^https?:\/\//i.test(resumeUrl),
  portraitUrl,
  portraitAlt,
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
