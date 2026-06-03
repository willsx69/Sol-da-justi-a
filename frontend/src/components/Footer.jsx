function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-links">
          <a href="https://wa.me/5511999999999" target="_blank" rel="noopener noreferrer" className="footer-link">
            <span className="footer-icon">💬</span>
            WhatsApp
          </a>
          <a href="mailto:contato@pizzasoldajustica.com.br" className="footer-link">
            <span className="footer-icon">✉️</span>
            Email
          </a>
          <a href="https://instagram.com/pizzasoldajustica" target="_blank" rel="noopener noreferrer" className="footer-link">
            <span className="footer-icon">📷</span>
            Instagram
          </a>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} Pizza Sol da Justiça</p>
      </div>
    </footer>
  );
}

export default Footer;
