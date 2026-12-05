export const SECTIONS = ['challenge', 'role', 'journey', 'solution', 'rules', 'outcomes', 'next']

export function parseCasePath(pathname, projects) {
  const [slug, section] = pathname.split('/').filter(Boolean)
  const project = projects.find((item) => item.slug === slug)
  return {
    isCaseRoute: Boolean(project),
    slug: project ? project.slug : projects[0].slug,
    section: project && SECTIONS.includes(section) ? section : 'challenge',
  }
}
