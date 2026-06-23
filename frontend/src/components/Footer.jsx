import { FaWhatsapp, FaInstagram } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-links">
          <a href="https://wa.me/559285939717" target="_blank" rel="noopener noreferrer" className="footer-link">
            <FaWhatsapp className="footer-icon" />
            WhatsApp
          </a>
          <a href="mailto:contato@pizzasoldajustica.com.br" className="footer-link">
            <FiMail className="footer-icon" />
            Email
          </a>
          <a href="https://www.instagram.com/pizzariasoldajustica/" target="_blank" rel="noopener noreferrer" className="footer-link">
            <FaInstagram className="footer-icon" />
            Instagram
          </a>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} Pizza Sol da Justiça</p>
      </div>
    </footer>
  );
}

export default Footer;
