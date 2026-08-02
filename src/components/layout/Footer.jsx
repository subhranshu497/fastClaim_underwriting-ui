import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span>© {new Date().getFullYear()} FastClaim Underwriting Processing</span>
        <span>Automated, auditable, agentic claims decisioning for commercial insurers.</span>
      </div>
    </footer>
  )
}
