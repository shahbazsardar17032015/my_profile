export default function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <span>© <span id="year">{new Date().getFullYear()}</span> Shahbaz Sardar</span>
        <span>Personal portfolio. Not an official LTM, ITC Infotech or BAT record.</span>
      </div>
    </footer>
  )
}
