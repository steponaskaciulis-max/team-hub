import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn, signUp } from '../../services/auth.service'
import { useAuth } from '../../contexts/AuthContext'

const ACCENT = '#10b981'
const CHARCOAL = '#1c1c1e'
const BORDER = '#e5e5ea'
const MUTED = '#8e8e93'

export default function AuthPage() {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    if (user) navigate('/')
  }, [user])

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const fd = new FormData(e.target)
    try {
      await signIn(fd.get('email'), fd.get('password'))
      navigate('/')
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.target)
    if (fd.get('password') !== fd.get('confirm')) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await signUp(fd.get('email'), fd.get('password'), fd.get('name'))
      navigate('/')
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: CHARCOAL }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 mb-4"
            style={{ backgroundColor: ACCENT, borderRadius: '10px' }}
          >
            <span className="text-white text-2xl font-bold">AT</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Association Trimegiste</h1>
          <p className="text-sm mt-1" style={{ color: '#8e8e93' }}>Team Hub · Internal Platform</p>
        </div>

        {/* Card */}
        <div className="shadow-2xl p-8" style={{ backgroundColor: '#2c2c2e', borderRadius: '8px', border: '1px solid #3a3a3c' }}>
          {/* Tabs */}
          <div className="flex p-1 mb-6" style={{ backgroundColor: '#3a3a3c', borderRadius: '6px' }}>
            {['login', 'register'].map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError('') }}
                className="flex-1 py-2 text-sm font-medium transition-all"
                style={{
                  borderRadius: '4px',
                  backgroundColor: tab === t ? '#48484a' : 'transparent',
                  color: tab === t ? '#f2f2f7' : MUTED,
                  boxShadow: tab === t ? '0 1px 3px rgba(0,0,0,0.3)' : 'none'
                }}
              >
                {t === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {error && (
            <div
              className="text-sm px-4 py-3 mb-4"
              style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '6px' }}
            >
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <Field label="Email" name="email" type="email" placeholder="you@example.com" required />
              <Field label="Password" name="password" type="password" placeholder="••••••••" required />
              <SubmitButton loading={loading} label="Sign In" loadingLabel="Signing in..." />
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <Field label="Full Name" name="name" type="text" placeholder="Jane Smith" required />
              <Field label="Email" name="email" type="email" placeholder="you@example.com" required />
              <Field label="Password" name="password" type="password" placeholder="Min. 6 characters" required />
              <Field label="Confirm Password" name="confirm" type="password" placeholder="••••••••" required />
              <SubmitButton loading={loading} label="Create Account" loadingLabel="Creating account..." />
              <p className="text-center text-xs" style={{ color: MUTED }}>
                The first user to register will automatically become an admin.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function Field({ label, name, type, placeholder, required }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: '#aeaeb2' }}>{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full px-3 py-2.5 text-sm focus:outline-none"
        style={{
          border: '1px solid #48484a',
          borderRadius: '6px',
          backgroundColor: '#3a3a3c',
          color: '#f2f2f7'
        }}
        onFocus={(e) => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = `0 0 0 2px rgba(16,185,129,0.2)` }}
        onBlur={(e) => { e.target.style.borderColor = '#48484a'; e.target.style.boxShadow = 'none' }}
      />
    </div>
  )
}

function SubmitButton({ loading, label, loadingLabel }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="submit"
      disabled={loading}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="w-full text-white font-medium py-2.5 text-sm transition-colors disabled:opacity-60"
      style={{ backgroundColor: hovered ? '#059669' : '#10b981', borderRadius: '6px' }}
    >
      {loading ? loadingLabel : label}
    </button>
  )
}

function friendlyError(code) {
  const map = {
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.'
  }
  return map[code] || 'Something went wrong. Please try again.'
}
