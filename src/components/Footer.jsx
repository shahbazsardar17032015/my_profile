import { siteConfig } from '../lib/config.js'

export default function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <span>© <span id="year">{new Date().getFullYear()}</span> {siteConfig.name}</span>
        <span>{siteConfig.disclaimer}</span>
      </div>
    </footer>
  )
}
