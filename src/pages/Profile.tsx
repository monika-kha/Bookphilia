
import { useEffect, useState, type FormEvent } from 'react'
import { getMyProfile, updateMyProfile, type UserProfile } from '../lib/profile'

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getMyProfile()
        setProfile(data)
        setFullName(data.full_name ?? '')
        setUsername(data.username ?? '')
        setBio(data.bio ?? '')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)

    try {
      const updated = await updateMyProfile({
        full_name: fullName.trim() || null,
        username: username.trim() || null,
        avatar_url: profile?.avatar_url ?? null,
        bio: bio.trim() || null,
      })

      setProfile(updated)
      setMessage('Profile updated successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="dashboard-content">Loading profile...</div>
  }

  if (!profile) {
    return <div className="dashboard-content auth-error">{error || 'Profile not found.'}</div>
  }

  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <span className="welcome-label">ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information.</p>
        </div>
      </section>

      <section className="profile-card">
        <div className="profile-avatar">
          {(fullName || username || 'U').charAt(0).toUpperCase()}
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={100}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="profile-username">Username</label>
            <input
              id="profile-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Choose a username"
              maxLength={30}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="profile-bio">About me</label>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Tell other readers about yourself..."
              maxLength={300}
              rows={4}
            />
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}

          <button type="submit" className="auth-submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </section>
    </div>
  )
}
