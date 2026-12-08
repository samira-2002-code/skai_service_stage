import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash, faGear, faShieldHalved } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../hooks/useAuth'
import './Auth.css'

function Login() {
  const { apiEnabled, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const identifier = String(data.get('identifier') || '').trim()
    const password = String(data.get('password') || '')
    if (!identifier || !password) {
      setMessage('Veuillez renseigner tous les champs.')
      return
    }
    setLoading(true)
    setMessage('')
    if (!apiEnabled) {
      window.setTimeout(() => {
        setLoading(false)
        setMessage('Connexion frontend simulée — aucun compte réel n’est créé.')
      }, 700)
      return
    }

    try {
      const user = await login({ identifier, password, remember: data.get('remember') === 'on' })
      const destination = user.role === 'seller'
        ? '/seller/dashboard'
        : user.role === 'admin'
          ? '/admin/dashboard'
          : location.state?.from?.pathname || '/'
      navigate(destination, { replace: true })
    } catch (error) {
      const fieldError = error.errors?.identifier?.[0]
      setMessage(fieldError || error.message)
    } finally {
      setLoading(false)
    }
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
          <div className="auth-options"><label><input name="remember" type="checkbox" /> Se souvenir de moi</label><a href="mailto:contact@piesty.ma">Mot de passe oublié ?</a></div>
          {message && <div className="auth-message" role="alert">{message}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Connexion...' : 'Se connecter'}</button>
        </form>
        <p className="auth-switch">Nouveau sur Piesty ? <Link to="/register">Créer un compte</Link></p>
        <div className="auth-note"><FontAwesomeIcon icon={faShieldHalved} /> {apiEnabled ? 'Connexion sécurisée à votre compte' : 'Démonstration frontend uniquement'}</div>
      </div>
    </div>
  )
}

export default Login
