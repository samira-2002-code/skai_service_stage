import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash, faGear } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../hooks/useAuth'
import './Auth.css'

function Register() {
  const { apiEnabled, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [role, setRole] = useState(() => new URLSearchParams(location.search).get('role') === 'professionnel' ? 'professionnel' : 'particulier')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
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
    } else if (String(password).length < 8) {
      setMessage('Le mot de passe doit contenir au moins 8 caractères.')
    } else if (!data.get('terms')) {
      setMessage('Veuillez accepter les conditions d’utilisation.')
    } else if (apiEnabled) {
      setLoading(true)
      setMessage('')
      try {
        const user = await register({
          name: String(data.get('name')).trim(),
          email: String(data.get('email')).trim(),
          phone: String(phone).replace(/\s/g, ''),
          password,
          password_confirmation: confirmation,
          role: role === 'professionnel' ? 'seller' : 'buyer',
          shop_name: data.get('shop'),
          accepted_terms: true,
        })
        navigate(user.role === 'seller' ? '/seller/dashboard' : '/', { replace: true })
      } catch (error) {
        const firstFieldError = Object.values(error.errors || {})[0]?.[0]
        setMessage(firstFieldError || error.message)
      } finally {
        setLoading(false)
      }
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
          {message && <div className="auth-message" role="alert">{message}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Création...' : 'Créer mon compte'}</button>
        </form>
        <p className="auth-switch">Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
      </div>
    </div>
  )
}

export default Register
