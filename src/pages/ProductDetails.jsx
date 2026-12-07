import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHeart, faShareNodes, faFlag, faPhone, faLocationDot, faShieldHalved, faMessage } from '@fortawesome/free-solid-svg-icons'
import { useFavorites } from '../hooks/useFavorites'
import { listings } from '../data/listings'
import { getMoroccanContactLinks, getValidEmailHref } from '../utils/contact'
import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()
  const listing = listings.find((item) => item.id === Number(id)) || listings[0]
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorite = isFavorite(listing.id)
  const [activeImage, setActiveImage] = useState(0)
  const [contactOpen, setContactOpen] = useState(false)
  const phoneLinks = getMoroccanContactLinks(listing.phone)
  const emailHref = getValidEmailHref(listing.email)
  const images = [listing.image, listings[(listing.id % listings.length)].image, listings[((listing.id + 2) % listings.length)].image]

  const share = async () => {
    if (navigator.share) await navigator.share({ title: listing.title, url: window.location.href })
  }

  return (
    <div className="details-page">
      <div className="container">
        <nav className="breadcrumbs"><Link to="/">Accueil</Link><span>/</span><Link to="/products">Pièces</Link><span>/</span><span>{listing.title}</span></nav>
        <div className="details-layout">
          <section className="details-gallery">
            <div className="details-main-image"><img src={images[activeImage]} alt={listing.title} /></div>
            <div className="details-thumbnails">
              {images.map((image, index) => (
                <button type="button" className={activeImage === index ? 'active' : ''} onClick={() => setActiveImage(index)} key={image}>
                  <img src={image} alt={`${listing.title} - vue ${index + 1}`} />
                </button>
              ))}
            </div>
          </section>
          <section className="details-info">
            <span className="details-category">{listing.category}</span>
            <h1>{listing.title}</h1>
            <strong className="details-price">{listing.price.toLocaleString('fr-MA')} MAD</strong>
            <div className="details-specs">
              <div><span>État</span><strong>{listing.condition}</strong></div>
              <div><span>Ville</span><strong>{listing.city}</strong></div>
              <div><span>Catégorie</span><strong>{listing.category}</strong></div>
            </div>
            <div className="seller-box">
              <div className="seller-avatar">{listing.seller.charAt(0)}</div>
              <div><strong>{listing.seller}</strong><span>{listing.isPro ? <><FontAwesomeIcon icon={faShieldHalved} /> Professionnel vérifié</> : 'Vendeur particulier'}</span></div>
            </div>
            <button
              type="button"
              className="contact-primary"
              aria-expanded={contactOpen}
              aria-controls="seller-contact-options"
              onClick={() => setContactOpen((open) => !open)}
            >
              <FontAwesomeIcon icon={faMessage} />
              Contacter le vendeur
            </button>
            {contactOpen && (
              <div id="seller-contact-options" className="seller-contact-options">
                {phoneLinks.telHref && (
                  <a href={phoneLinks.telHref}>
                    <FontAwesomeIcon icon={faPhone} /> Appeler {listing.phone}
                  </a>
                )}
                {phoneLinks.whatsappHref && (
                  <a href={phoneLinks.whatsappHref} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                )}
                {emailHref && <a href={emailHref}>Envoyer un email à {listing.email}</a>}
                {!phoneLinks.telHref && !emailHref && (
                  <p role="status">Le vendeur n’a renseigné aucune coordonnée de contact valide.</p>
                )}
              </div>
            )}
            <div className="details-actions">
              <button type="button" className={favorite ? 'active' : ''} onClick={() => toggleFavorite(listing.id)} aria-pressed={favorite}><FontAwesomeIcon icon={faHeart} /> {favorite ? 'Ajouté' : 'Favoris'}</button>
              <button type="button" onClick={share}><FontAwesomeIcon icon={faShareNodes} /> Partager</button>
              <button type="button"><FontAwesomeIcon icon={faFlag} /> Signaler</button>
            </div>
          </section>
        </div>
        <section className="details-description">
          <h2>Description</h2>
          <p>Pièce compatible avec : <strong>{listing.compatibility}</strong>. Consultez les informations du vendeur avant l’achat et vérifiez la référence exacte sur votre véhicule.</p>
          <div><FontAwesomeIcon icon={faLocationDot} /> <span>Retrait ou livraison possible à {listing.city}</span></div>
        </section>
      </div>
    </div>
  )
}

export default ProductDetails