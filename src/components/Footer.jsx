
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faGear,
  faArrowRight,
  faEnvelope,
  faLocationDot,
  faArrowUp,
} from "@fortawesome/free-solid-svg-icons";

import {
  faFacebookF,
  faInstagram,
  faYoutube,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";

import "./Footer.css";

function Footer() {
  const currentYear = 2026;

  return (
    <footer className="site-footer">
      <div className="footer-container">

        {/* Footer main content */}
        <div className="footer-main">

          {/* Brand column */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-icon">
                <FontAwesomeIcon icon={faGear} />
              </span>

              <span className="footer-logo-name">
                piesty<span>auto</span>
              </span>
            </Link>

            <p className="footer-description">
              Piesty Auto simplifie la recherche et l'achat de pièces
              automobiles, industrielles et agricoles au Maroc.
              Connectez-vous avec des vendeurs et trouvez les pièces
              adaptées à vos besoins.
            </p>

            <div className="footer-socials">
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
                <FontAwesomeIcon icon={faFacebookF} />
              </a>

              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                <FontAwesomeIcon icon={faInstagram} />
              </a>

              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">
                <FontAwesomeIcon icon={faYoutube} />
              </a>

              <a href="https://www.whatsapp.com/" target="_blank" rel="noreferrer" aria-label="WhatsApp">
                <FontAwesomeIcon icon={faWhatsapp} />
              </a>
            </div>
          </div>

          {/* Products column */}
          <div className="footer-column">
            <h3>Nos produits</h3>

            <ul>
              <li><Link to="/products">Pièces automobiles</Link></li>
              <li><Link to="/products">Pièces industrielles</Link></li>
              <li><Link to="/products">Pièces agricoles</Link></li>
              <li><Link to="/products">Accessoires</Link></li>
              <li><Link to="/products">Toutes les pièces</Link></li>
            </ul>
          </div>

          {/* Resources column */}
          <div className="footer-column">
            <h3>Ressources</h3>

            <ul>
              <li><Link to="/products">Trouver une pièce</Link></li>
              <li><Link to="/register?role=professionnel">Publier une annonce</Link></li>
              <li><Link to="/register?role=professionnel">Créer une boutique</Link></li>
              <li><a href="mailto:contact@piesty.ma">Centre d'aide</a></li>
            </ul>
          </div>

          {/* Company column */}
          <div className="footer-column">
            <h3>Entreprise</h3>

            <ul>
              <li><Link to="/">À propos</Link></li>
              <li><a href="mailto:contact@piesty.ma">Nous contacter</a></li>
              <li><Link to="/login">Mon compte</Link></li>
              <li><a href="mailto:contact@piesty.ma">Partenariats</a></li>
            </ul>
          </div>

          {/* Contact column */}
          <div className="footer-column footer-contact">
            <h3>Contact</h3>

            <ul>
              <li>
                <FontAwesomeIcon icon={faEnvelope} />
                <a href="mailto:contact@piesty.ma">
                  contact@piesty.ma
                </a>
              </li>

              <li>
                <FontAwesomeIcon icon={faLocationDot} />
                <span>Maroc</span>
              </li>
            </ul>

            <a
              href="mailto:contact@piesty.ma"
              className="footer-contact-button"
            >
              Contactez notre équipe
              <FontAwesomeIcon icon={faArrowRight} />
            </a>
          </div>
        </div>

        {/* Footer bottom */}
        <div className="footer-bottom">
          <p>
            © {currentYear} Piesty Auto. Tous droits réservés.
          </p>

          <div className="footer-bottom-links">
            <a href="mailto:contact@piesty.ma?subject=Politique%20de%20confidentialit%C3%A9">
              Confidentialité
            </a>

            <a href="mailto:contact@piesty.ma?subject=Conditions%20d%27utilisation">
              Conditions d'utilisation
            </a>
          </div>

          <a href="#top" className="back-to-top">
            Retour en haut
            <FontAwesomeIcon icon={faArrowUp} />
          </a>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
