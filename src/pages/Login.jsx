import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash, faGear, faShieldHalved } from '@fortawesome/free-solid-svg-icons'
import './Auth.css'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!data.get('identifier') || !data.get('password')) {
      setMessage('Veuillez renseigner tous les champs.')
      return
    }
    setLoading(true)
    setMessage('')
    window.setTimeout(() => {
      setLoading(false)
      setMessage('Connexion frontend simulée — aucun compte réel n’est créé.')
    }, 700)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand"><span><FontAwesomeIcon icon={faGear} /></span><strong>piesty<em>auto</em></strong></Link>
        <h1>Bon retour</h1>
        <p className="auth-subtitle">Connectez-vous à votre espace Piesty Auto.</p>
        <form onSubmit={submit} noValidate>
          <label>Email ou téléphone<input name="identifier" type="text" placeholder="vous@example.com" /></label>
          <label>Mot de passe
            <div className="password-input">
              <input name="password" type={showPassword ? 'text' : 'password'} placeholder="Votre mot de passe" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Masquer' : 'Afficher'}><FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} /></button>
            </div>
          </label>
          <div className="auth-options"><label><input type="checkbox" /> Se souvenir de moi</label><a href="mailto:contact@piesty.ma">Mot de passe oublié ?</a></div>
          {message && <div className="auth-message">{message}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Connexion...' : 'Se connecter'}</button>
        </form>
        <p className="auth-switch">Nouveau sur Piesty ? <Link to="/register">Créer un compte</Link></p>
        <div className="auth-note"><FontAwesomeIcon icon={faShieldHalved} /> Démonstration frontend uniquement</div>
      </div>
    </div>
  )
}

export default Login
