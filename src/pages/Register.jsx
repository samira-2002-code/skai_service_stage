import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash, faGear } from '@fortawesome/free-solid-svg-icons'
import './Auth.css'

function Register() {
  const [role, setRole] = useState('particulier')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const password = data.get('password')
    const confirmation = data.get('confirmation')
    const phone = data.get('phone')
    if (!data.get('name') || !data.get('email') || !phone || !password || !confirmation) {
      setMessage('Veuillez compléter tous les champs obligatoires.')
    } else if (!/^(?:\+212|0)[5-7]\d{8}$/.test(phone.replace(/\s/g, ''))) {
      setMessage('Le numéro de téléphone marocain est invalide.')
    } else if (password !== confirmation) {
      setMessage('Les mots de passe ne correspondent pas.')
    } else if (!data.get('terms')) {
      setMessage('Veuillez accepter les conditions d’utilisation.')
    } else {
      setMessage('Compte de démonstration prêt — aucune donnée de compte réelle n’est enregistrée.')
    }
  }

  return (
    <div className="auth-page auth-page--register">
      <div className="auth-card">
        <Link to="/" className="auth-brand"><span><FontAwesomeIcon icon={faGear} /></span><strong>piesty<em>auto</em></strong></Link>
        <h1>Créer mon compte</h1>
        <p className="auth-subtitle">Rejoignez la marketplace Piesty Auto.</p>
        <div className="role-selector">
          <button type="button" className={role === 'particulier' ? 'active' : ''} onClick={() => setRole('particulier')}>Particulier</button>
          <button type="button" className={role === 'professionnel' ? 'active' : ''} onClick={() => setRole('professionnel')}>Professionnel</button>
        </div>
        <form onSubmit={submit} noValidate>
          <label>Nom complet<input name="name" placeholder="Votre nom" /></label>
          <div className="form-two-columns">
            <label>Email<input name="email" type="email" placeholder="vous@example.com" /></label>
            <label>Téléphone<input name="phone" type="tel" placeholder="06 12 34 56 78" /></label>
          </div>
          {role === 'professionnel' && <label>Nom de la boutique<input name="shop" placeholder="Nom professionnel" /></label>}
          <div className="form-two-columns">
            <label>Mot de passe
              <div className="password-input"><input name="password" type={showPassword ? 'text' : 'password'} /><button type="button" onClick={() => setShowPassword((value) => !value)}><FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} /></button></div>
            </label>
            <label>Confirmation
              <div className="password-input"><input name="confirmation" type={showPassword ? 'text' : 'password'} /><button type="button" onClick={() => setShowPassword((value) => !value)}><FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} /></button></div>
            </label>
          </div>
          <label className="terms"><input type="checkbox" name="terms" /> J’accepte les conditions d’utilisation</label>
          {message && <div className="auth-message">{message}</div>}
          <button className="auth-submit" type="submit">Créer mon compte</button>
        </form>
        <p className="auth-switch">Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
      </div>
    </div>
  )
}

export default Register
