import { useEffect, useState } from 'react'
import { apiRequest } from './api'

const emptyProfile = {
  blood_group: '',
  height_cm: '',
  weight_kg: '',
  emergency_contact_name: '',
  emergency_relationship: '',
  emergency_phone: '',
}

const emptyAllergy = { name: '', description: '', severity: 'Mild' }
const emptyCondition = { name: '', description: '', diagnosis_date: '', status: 'Active' }

function FieldErrors({ errors, name }) {
  return errors[name] ? <span className="field-error">{errors[name][0]}</span> : null
}

export default function HealthProfilePage() {
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState(emptyProfile)
  const [profileMode, setProfileMode] = useState('view')
  const [allergyForm, setAllergyForm] = useState(emptyAllergy)
  const [conditionForm, setConditionForm] = useState(emptyCondition)
  const [editingAllergy, setEditingAllergy] = useState(null)
  const [editingCondition, setEditingCondition] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  async function loadProfile() {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest('/health-profile')
      setProfile(result.data)
      if (result.data) setProfileForm({ ...emptyProfile, ...result.data })
    } catch (requestError) {
      setError(requestError.status === 401 ? 'Please sign in to view your health profile.' : requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProfile()
  }, [])

  function reportError(requestError) {
    setErrors(requestError.errors || {})
    setError(requestError.message || 'Unable to complete the request.')
  }

  async function saveProfile(event) {
    event.preventEvent?.()
    event.preventDefault()
    setBusy(true)
    setErrors({})
    setMessage('')
    setError('')
    try {
      const method = profile ? 'PUT' : 'POST'
      const result = await apiRequest('/health-profile', { method, body: JSON.stringify(profileForm) })
      setProfile(result.data)
      setProfileForm({ ...emptyProfile, ...result.data })
      setProfileMode('view')
      setMessage(result.message)
    } catch (requestError) {
      reportError(requestError)
    } finally {
      setBusy(false)
    }
  }

  async function saveAllergy(event) {
    event.preventDefault()
    setBusy(true)
    setErrors({})
    setMessage('')
    setError('')
    try {
      const editing = editingAllergy !== null
      const path = editing ? `/health-profile/allergies/${editingAllergy}` : '/health-profile/allergies'
      const result = await apiRequest(path, { method: editing ? 'PUT' : 'POST', body: JSON.stringify(allergyForm) })
      setEditingAllergy(null)
      setAllergyForm(emptyAllergy)
      setMessage(result.message)
      await loadProfile()
    } catch (requestError) {
      reportError(requestError)
    } finally {
      setBusy(false)
    }
  }

  async function deleteAllergy(id) {
    if (!window.confirm('Delete this allergy?')) return
    try {
      const result = await apiRequest(`/health-profile/allergies/${id}`, { method: 'DELETE' })
      setMessage(result.message)
      await loadProfile()
    } catch (requestError) {
      reportError(requestError)
    }
  }

  async function saveCondition(event) {
    event.preventDefault()
    setBusy(true)
    setErrors({})
    setMessage('')
    setError('')
    try {
      const editing = editingCondition !== null
      const path = editing ? `/health-profile/conditions/${editingCondition}` : '/health-profile/conditions'
      const result = await apiRequest(path, { method: editing ? 'PUT' : 'POST', body: JSON.stringify(conditionForm) })
      setEditingCondition(null)
      setConditionForm(emptyCondition)
      setMessage(result.message)
      await loadProfile()
    } catch (requestError) {
      reportError(requestError)
    } finally {
      setBusy(false)
    }
  }

  async function deleteCondition(id) {
    if (!window.confirm('Delete this health condition?')) return
    try {
      const result = await apiRequest(`/health-profile/conditions/${id}`, { method: 'DELETE' })
      setMessage(result.message)
      await loadProfile()
    } catch (requestError) {
      reportError(requestError)
    }
  }

  if (loading) {
    return (
      <main className="page" id="health-profile" aria-busy="true" aria-label="Loading health profile">
        <div className="page-heading skeleton-heading">
          <div className="skeleton-line short"/>
          <div className="skeleton-line title"/>
          <div className="skeleton-line"/>
        </div>
        <div className="card skeleton-card"><div className="skeleton-line"/><div className="skeleton-line"/><div className="skeleton-line short"/></div>
      </main>
    )
  }

  const allergies = profile?.allergies || []
  const conditions = profile?.health_conditions || []
  const normalizedSearch = search.trim().toLowerCase()
  const visibleAllergies = allergies.filter((item) => `${item.name} ${item.description || ''}`.toLowerCase().includes(normalizedSearch))
  const visibleConditions = conditions.filter((item) => {
    const matchesSearch = `${item.name} ${item.description || ''}`.toLowerCase().includes(normalizedSearch)
    const matchesFilter = filter === 'All'
      || (filter === 'Current' && item.status !== 'Resolved')
      || (filter === 'Archived' && item.status === 'Resolved')
    return matchesSearch && matchesFilter
  })

  return (
    <main className="page" id="health-profile">
      <header className="page-heading">
        <div>
          <p className="page-pill">Personal Healthcare</p>
          <h1>My health profile</h1>
          <p className="page-subtitle">Keep your medical information, allergies and emergency contacts up to date.</p>
        </div>
        <button className="primary-action" type="button" onClick={() => {
          setProfileMode(profile ? 'edit' : 'create')
          document.querySelector('.card')?.scrollIntoView({ behavior: 'smooth' })
        }}>{profile ? 'Edit profile' : 'Create profile'}</button>
      </header>

      <div className="profile-tools">
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <span className="sr-only">Search profile records</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search allergies or conditions"/>
        </label>
        <div className="filter-tabs" aria-label="Filter conditions">
          {['All', 'Current', 'Archived'].map((tab) => (
            <button type="button" key={tab} className={filter === tab ? 'active' : ''} aria-pressed={filter === tab} onClick={() => setFilter(tab)}>{tab}</button>
          ))}
        </div>
      </div>

      {message && <div className="alert success" role="status">{message}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}

      <section className="card profile-card">
        <div className="section-heading">
          <h2>Basic Health Information &amp; Emergency Contact</h2>
          {profile && profileMode === 'view' && <button className="button secondary" onClick={() => setProfileMode('edit')}>Edit profile</button>}
        </div>
        {!profile || profileMode !== 'view' ? (
          <form onSubmit={saveProfile} className="form-grid">
            <label>Blood group
              <select value={profileForm.blood_group || ''} onChange={(event) => setProfileForm({ ...profileForm, blood_group: event.target.value })}>
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((value) => <option key={value}>{value}</option>)}
              </select>
              <FieldErrors errors={errors} name="blood_group" />
            </label>
            <label>Height (cm)<input type="number" min="0" max="300" step="0.01" value={profileForm.height_cm || ''} onChange={(event) => setProfileForm({ ...profileForm, height_cm: event.target.value })} /><FieldErrors errors={errors} name="height_cm" /></label>
            <label>Weight (kg)<input type="number" min="0" max="1000" step="0.01" value={profileForm.weight_kg || ''} onChange={(event) => setProfileForm({ ...profileForm, weight_kg: event.target.value })} /><FieldErrors errors={errors} name="weight_kg" /></label>
            <label>Emergency contact name<input value={profileForm.emergency_contact_name || ''} onChange={(event) => setProfileForm({ ...profileForm, emergency_contact_name: event.target.value })} /><FieldErrors errors={errors} name="emergency_contact_name" /></label>
            <label>Relationship<input value={profileForm.emergency_relationship || ''} onChange={(event) => setProfileForm({ ...profileForm, emergency_relationship: event.target.value })} /><FieldErrors errors={errors} name="emergency_relationship" /></label>
            <label>Contact phone number<input type="tel" value={profileForm.emergency_phone || ''} onChange={(event) => setProfileForm({ ...profileForm, emergency_phone: event.target.value })} /><FieldErrors errors={errors} name="emergency_phone" /></label>
            <div className="form-actions">
              <button className="button" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button>
              {profile && <button type="button" className="button secondary" onClick={() => { setProfileMode('view'); setProfileForm({ ...emptyProfile, ...profile }) }}>Cancel</button>}
            </div>
          </form>
        ) : (
          <div className="profile-summary">
            <dl><dt>Blood group</dt><dd>{profile.blood_group || 'Not provided'}</dd></dl>
            <dl><dt>Height</dt><dd>{profile.height_cm ? `${profile.height_cm} cm` : 'Not provided'}</dd></dl>
            <dl><dt>Weight</dt><dd>{profile.weight_kg ? `${profile.weight_kg} kg` : 'Not provided'}</dd></dl>
            <dl><dt>Emergency contact</dt><dd>{profile.emergency_contact_name || 'Not provided'}</dd></dl>
            <dl><dt>Relationship</dt><dd>{profile.emergency_relationship || 'Not provided'}</dd></dl>
            <dl><dt>Phone</dt><dd>{profile.emergency_phone || 'Not provided'}</dd></dl>
          </div>
        )}
      </section>

      {profile && (
        <>
          <section className="card">
            <div className="section-heading"><h2>Allergies</h2></div>
            <form onSubmit={saveAllergy} className="inline-form">
              <label>Allergy name<input required value={allergyForm.name} onChange={(event) => setAllergyForm({ ...allergyForm, name: event.target.value })} /></label>
              <label>Description<input value={allergyForm.description} onChange={(event) => setAllergyForm({ ...allergyForm, description: event.target.value })} /></label>
              <label>Severity<select value={allergyForm.severity} onChange={(event) => setAllergyForm({ ...allergyForm, severity: event.target.value })}><option>Mild</option><option>Moderate</option><option>Severe</option></select></label>
              <div className="form-actions"><button className="button" disabled={busy}>{editingAllergy !== null ? 'Update allergy' : 'Add allergy'}</button>{editingAllergy !== null && <button type="button" className="button secondary" onClick={() => { setEditingAllergy(null); setAllergyForm(emptyAllergy) }}>Cancel</button>}</div>
            </form>
            <div className="items">
              {visibleAllergies.length === 0 && <p className="empty">No allergies match your search.</p>}
              {visibleAllergies.map((allergy) => <article className="item record-card" key={allergy.id}><div className="record-icon" aria-hidden="true">A</div><div className="record-copy"><strong>{allergy.name}</strong><span className="badge">{allergy.severity}</span><p>{allergy.description || 'No description'}</p></div><div className="item-actions"><button className="link-button" onClick={() => { setEditingAllergy(allergy.id); setAllergyForm(allergy) }}>Edit</button><button className="link-button danger" onClick={() => deleteAllergy(allergy.id)}>Delete</button></div></article>)}
            </div>
          </section>

          <section className="card">
            <div className="section-heading"><h2>Existing Health Conditions</h2></div>
            <form onSubmit={saveCondition} className="inline-form">
              <label>Condition name<input required value={conditionForm.name} onChange={(event) => setConditionForm({ ...conditionForm, name: event.target.value })} /></label>
              <label>Description<input value={conditionForm.description} onChange={(event) => setConditionForm({ ...conditionForm, description: event.target.value })} /></label>
              <label>Diagnosis date<input type="date" value={conditionForm.diagnosis_date || ''} onChange={(event) => setConditionForm({ ...conditionForm, diagnosis_date: event.target.value })} /></label>
              <label>Current status<select value={conditionForm.status} onChange={(event) => setConditionForm({ ...conditionForm, status: event.target.value })}><option>Active</option><option>Managed</option><option>Resolved</option></select></label>
              <div className="form-actions"><button className="button" disabled={busy}>{editingCondition !== null ? 'Update condition' : 'Add condition'}</button>{editingCondition !== null && <button type="button" className="button secondary" onClick={() => { setEditingCondition(null); setConditionForm(emptyCondition) }}>Cancel</button>}</div>
            </form>
            <div className="items">
              {visibleConditions.length === 0 && <p className="empty">No health conditions match this view.</p>}
              {visibleConditions.map((condition) => <article className="item record-card" key={condition.id}><div className="record-icon" aria-hidden="true">C</div><div className="record-copy"><strong>{condition.name}</strong><span className="badge">{condition.status}</span><p>{condition.description || 'No description'}</p>{condition.diagnosis_date && <small>Diagnosed: {condition.diagnosis_date}</small>}</div><div className="item-actions"><button className="link-button" onClick={() => { setEditingCondition(condition.id); setConditionForm({ ...condition, diagnosis_date: condition.diagnosis_date?.slice(0, 10) || '' }) }}>Edit</button><button className="link-button danger" onClick={() => deleteCondition(condition.id)}>Delete</button></div></article>)}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
