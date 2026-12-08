import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHeart, faShareNodes, faFlag, faPhone, faLocationDot, faShieldHalved, faMessage } from '@fortawesome/free-solid-svg-icons'
import { useFavorites } from '../hooks/useFavorites'
import { listings } from '../data/listings'
import { getMoroccanContactLinks, getValidEmailHref } from '../utils/contact'
import { API_ENABLED, apiRequest } from '../services/api'
import { mapApiListing } from '../utils/apiListing'
import { useAuth } from '../hooks/useAuth'
import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()
  const demoListing = listings.find((item) => String(item.id) === id)
  const [apiListing, setApiListing] = useState(null)
  const [apiState, setApiState] = useState({ loading: API_ENABLED, error: '' })
  const listing = API_ENABLED ? apiListing : demoListing
  const { user } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorite = listing ? isFavorite(listing.id) : false
  const [activeImage, setActiveImage] = useState(0)
  const [contactOpen, setContactOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [contactSending, setContactSending] = useState(false)
  const [contactFeedback, setContactFeedback] = useState('')
  const [reportFeedback, setReportFeedback] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const images = listing?.images?.length ? listing.images : listing ? [listing.image] : []

  useEffect(() => {
    if (!API_ENABLED) return undefined

    let active = true
    apiRequest(`/api/v1/listings/${encodeURIComponent(id)}`)
      .then((response) => {
        if (active) setApiListing(mapApiListing(response.data))
      })
      .catch((error) => {
        if (active) setApiState({ loading: false, error: error.message })
      })
      .finally(() => {
        if (active) setApiState((current) => ({ ...current, loading: false }))
      })

    return () => {
      active = false
    }
  }, [id])

  if (!listing) {
    if (API_ENABLED && apiState.loading) {
      return <section className="details-not-found container" role="status"><p>Chargement de l’annonce…</p></section>
    }
    return (
      <section className="details-not-found container">
        <h1>{API_ENABLED && apiState.error ? 'Annonce indisponible' : 'Annonce introuvable'}</h1>
        <p>{API_ENABLED && apiState.error ? apiState.error : 'Cette annonce n’existe pas ou n’est plus disponible.'}</p>
        <Link to="/products">Retour au catalogue</Link>
      </section>
    )
  }

  const phoneLinks = getMoroccanContactLinks(listing.phone)
  const emailHref = getValidEmailHref(listing.email)

  const submitContact = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setContactSending(true)
    setContactFeedback('')
    try {
      const response = await apiRequest(`/api/v1/listings/${listing.id}/contact`, {
        method: 'POST',
        body: Object.fromEntries(formData.entries()),
      })
      setContactFeedback(response.message)
      form.reset()
    } catch (error) {
      setContactFeedback(error.message)
    } finally {
      setContactSending(false)
    }
  }

  const submitReport = async (event) => {
    event.preventDefault()
    if (!user) {
      setReportFeedback('Connectez-vous pour signaler cette annonce.')
      return
    }

    const formData = new FormData(event.currentTarget)
    try {
      const response = await apiRequest(`/api/v1/listings/${listing.id}/reports`, {
        method: 'POST',
        body: Object.fromEntries(formData.entries()),
      })
      setReportFeedback(response.message)
      setReportOpen(false)
    } catch (error) {
      setReportFeedback(error.message)
    }
  }

  const share = async () => {
    setShareMessage('')
    try {
      if (navigator.share) {
        await navigator.share({ title: listing.title, url: window.location.href })
        return
      }
      await navigator.clipboard.writeText(window.location.href)
      setShareMessage('Lien copié dans le presse-papiers.')
    } catch (error) {
      if (error.name !== 'AbortError') setShareMessage('Le partage n’est pas disponible dans ce navigateur.')
    }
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
              <div><strong>{listing.seller}</strong><span>{listing.isPro ? <><FontAwesomeIcon icon={faShieldHalved} /> {API_ENABLED ? 'Boutique professionnelle' : 'Professionnel'}</> : 'Vendeur particulier'}</span></div>
            </div>
            <div className="details-specs details-specs--product">
              <div><span>Marque</span><strong>{listing.brand || 'Non renseignée'}</strong></div>
              <div><span>Référence</span><strong>{listing.reference || 'Non renseignée'}</strong></div>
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
                {API_ENABLED ? (
                  <form className="seller-message-form" onSubmit={submitContact}>
                    <label>Votre nom<input name="name" required maxLength="120" /></label>
                    <label>Email<input name="email" type="email" required maxLength="255" /></label>
                    <label>Téléphone<input name="phone" type="tel" required placeholder="06 12 34 56 78" /></label>
                    <label>Message<textarea name="message" required minLength="10" maxLength="3000" rows="4" /></label>
                    {contactFeedback && <p role="status">{contactFeedback}</p>}
                    <button type="submit" disabled={contactSending}>{contactSending ? 'Envoi…' : 'Envoyer au vendeur'}</button>
                  </form>
                ) : phoneLinks.telHref && (
                  <a href={phoneLinks.telHref}>
                    <FontAwesomeIcon icon={faPhone} /> Appeler {listing.phone}
                  </a>
                )}
                {!API_ENABLED && phoneLinks.whatsappHref && (
                  <a href={phoneLinks.whatsappHref} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                )}
                {!API_ENABLED && emailHref && <a href={emailHref}>Envoyer un email à {listing.email}</a>}
                {!API_ENABLED && !phoneLinks.telHref && !emailHref && (
                  <p role="status">Le vendeur n’a renseigné aucune coordonnée de contact valide.</p>
                )}
              </div>
            )}
            <div className="details-actions">
              <button type="button" className={favorite ? 'active' : ''} onClick={() => toggleFavorite(listing.id)} aria-pressed={favorite}><FontAwesomeIcon icon={faHeart} /> {favorite ? 'Ajouté' : 'Favoris'}</button>
              <button type="button" onClick={share}><FontAwesomeIcon icon={faShareNodes} /> Partager</button>
              <button type="button" onClick={() => API_ENABLED ? setReportOpen((open) => !open) : setShareMessage('Le signalement sera disponible lorsque le service sera connecté.')}>
                <FontAwesomeIcon icon={faFlag} /> Signaler
              </button>
            </div>
            {shareMessage && <p className="details-feedback" role="status">{shareMessage}</p>}
            {API_ENABLED && reportFeedback && <p className="details-feedback" role="status">{reportFeedback}</p>}
            {API_ENABLED && reportOpen && (
              <form className="seller-message-form" onSubmit={submitReport}>
                <label>Motif<select name="reason" required><option value="">Choisir un motif</option><option value="Annonce trompeuse">Annonce trompeuse</option><option value="Produit interdit">Produit interdit</option><option value="Contenu inapproprié">Contenu inapproprié</option><option value="Autre">Autre</option></select></label>
                <label>Détails<textarea name="details" maxLength="2000" rows="3" /></label>
                <button type="submit">Transmettre le signalement</button>
                {!user && <Link to="/login">Se connecter</Link>}
              </form>
            )}
          </section>
        </div>
        <section className="details-description">
          <h2>Description</h2>
          <p>Pièce compatible avec : <strong>{listing.compatibility || 'Non renseignée'}</strong>. Consultez les informations du vendeur avant l’achat et vérifiez la référence exacte sur votre véhicule.</p>
          <div><FontAwesomeIcon icon={faLocationDot} /> <span>Retrait ou livraison possible à {listing.city}</span></div>
        </section>
      </div>
    </div>
  )
}

export default ProductDetails