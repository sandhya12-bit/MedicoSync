import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../api'
import useAuth from '../useAuth'
import DashboardLayout from '../components/DashboardLayout'
import SearchBar from '../components/SearchBar'
import './HealthProfilePage.css'

const emptyProfile = {
  phone: '',
  date_of_birth: '',
  gender: '',
  address: '',
  city: '',
  relationship_to_patient: '',
  caregiver_type: '',
  organisation: '',
  qualification: '',
  years_of_experience: '',
  availability: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  bio: '',
}

function FieldError({ errors, name, id }) {
  const message = errors[name]
  return message ? <span id={id} className="health-field-error" role="alert">{Array.isArray(message) ? message[0] : message}</span> : null
}

export default function CaregiverProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(emptyProfile)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [toast, setToast] = useState('')
  const [search, setSearch] = useState('')
  const requestRef = useRef(null)

  const applyProfile = useCallback((value) => {
    setProfile(value)
    if (!value) {
      setForm(emptyProfile)
      return
    }
    setForm(Object.fromEntries(Object.keys(emptyProfile).map((key) => [key, value[key] ?? ''])))
  }, [])

  useEffect(() => {
    let active = true
    if (!requestRef.current) requestRef.current = api.get('/caregiver-profile')
    requestRef.current
      .then(({ data }) => { if (active) { applyProfile(data.data || null); setRequestError('') } })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 404) applyProfile(null)
        else setRequestError(error.response?.data?.message || 'Unable to load caregiver profile.')
      })
      .finally(() => { if (active) setLoading(false); requestRef.current = null })
    return () => { active = false }
  }, [applyProfile])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const validate = () => {
    const next = {}
    if (!form.phone.trim()) next.phone = 'Phone is required.'
    else if (!/^[+\d][\d\s()-]{6,29}$/.test(form.phone)) next.phone = 'Enter a valid phone number.'
    if (!form.relationship_to_patient) next.relationship_to_patient = 'Relationship to patient is required.'
    if (!form.caregiver_type) next.caregiver_type = 'Caregiver type is required.'
    if (form.years_of_experience !== '' && (Number(form.years_of_experience) < 0 || Number(form.years_of_experience) > 60)) next.years_of_experience = 'Enter a value from 0 to 60.'
    if (form.emergency_contact_phone && !/^[+\d][\d\s()-]{6,29}$/.test(form.emergency_contact_phone)) next.emergency_contact_phone = 'Enter a valid phone number.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const save = async (event) => {
    event.preventDefault()
    setRequestError('')
    if (!validate()) return
    setSaving(true)
    try {
      const payload = { ...form, years_of_experience: form.years_of_experience === '' ? null : Number(form.years_of_experience) }
      const { data } = await api[profile ? 'put' : 'post']('/caregiver-profile', payload)
      applyProfile(data.data)
      setEditing(false)
      setErrors({})
      setToast(data.message)
    } catch (error) {
      const validation = error.response?.data?.errors || {}
      setErrors(validation)
      setRequestError(Object.keys(validation).length ? 'Please correct the highlighted fields.' : error.response?.data?.message || 'Unable to save caregiver profile.')
    } finally {
      setSaving(false)
    }
  }

  const cards = [
    { title: 'Personal details', subtitle: user?.name || 'Not provided', detail: [form.date_of_birth || 'Date of birth not set', form.gender || 'Gender not set'].join(' · '), icon: 'profile' },
    { title: 'Contact', subtitle: form.phone || 'Phone not set', detail: [form.address || 'Address not set', form.city || 'City not set', user?.email || 'Email not set'].join(' · '), icon: 'contact' },
    { title: 'Caregiver details', subtitle: form.caregiver_type || 'Type not set', detail: [form.relationship_to_patient || 'Relationship not set', form.organisation || 'Organisation not set', form.qualification || 'Qualification not set', form.years_of_experience !== '' ? `${form.years_of_experience} years` : 'Experience not set', form.availability || 'Availability not set'].join(' · '), icon: 'condition' },
    { title: 'Emergency contact', subtitle: form.emergency_contact_name || 'Not added', detail: form.emergency_contact_phone || 'Phone not set', icon: 'contact' },
    { title: 'About me', subtitle: form.bio ? 'Bio' : 'Not provided', detail: form.bio || 'Add a short description.', icon: 'heart' },
  ].filter((card) => `${card.title} ${card.subtitle} ${card.detail}`.toLowerCase().includes(search.toLowerCase()))

  const showForm = !loading && (!profile || editing)

  return (
    <DashboardLayout role="Caregiver" navItems={[{ to: '/caregiver', icon:'overview', label:'Overview' }]} activePath="/caregiver/profile">
      <div className="health-page-heading">
        <div><span className="workspace-pill">CAREGIVER WORKSPACE</span><h1>My profile</h1><p>Keep your personal and professional details accurate.</p></div>
        <button type="button" className="health-page-action" onClick={() => setEditing(true)}><svg className="health-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>{profile ? 'Edit profile' : 'Create profile'}</button>
      </div>

      <section className="health-toolbar-card" aria-label="Profile search">
        <SearchBar value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search profile details..." label="Search profile cards" />
      </section>

      {loading && <div className="health-loading" role="status"><span /><span /><span /></div>}
      {requestError && <div className="health-error" role="alert"><strong>Unable to complete request</strong><span>{requestError}</span></div>}

      {showForm && (
        <section className="health-card health-profile-form-card">
          <div className="health-card-header"><h2>{profile ? 'Update caregiver profile' : 'Create caregiver profile'}</h2><p>Enter accurate personal and professional information.</p></div>
          <form className="health-form" onSubmit={save} noValidate>
            <h3 className="health-form-section">Personal</h3>
            <div className="health-field"><label htmlFor="date_of_birth">Date of birth</label><input id="date_of_birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={update} /><FieldError id="dob-error" errors={errors} name="date_of_birth" /></div>
            <div className="health-field"><label htmlFor="gender">Gender</label><input id="gender" name="gender" value={form.gender} onChange={update} /></div>

            <h3 className="health-form-section">Contact</h3>
            <div className="health-field"><label htmlFor="phone">Phone *</label><input className={errors.phone ? 'input-error' : ''} id="phone" name="phone" value={form.phone} onChange={update} /><FieldError id="phone-error" errors={errors} name="phone" /></div>
            <div className="health-field"><label htmlFor="address">Address</label><input id="address" name="address" value={form.address} onChange={update} /></div>
            <div className="health-field"><label htmlFor="city">City</label><input id="city" name="city" value={form.city} onChange={update} /></div>

            <h3 className="health-form-section">Caregiver details</h3>
            <div className="health-field"><label htmlFor="relationship_to_patient">Relationship to patient *</label><select className={errors.relationship_to_patient ? 'input-error' : ''} id="relationship_to_patient" name="relationship_to_patient" value={form.relationship_to_patient} onChange={update}><option value="">Select relationship</option>{['family','friend','professional'].map((item) => <option key={item} value={item}>{item}</option>)}</select><FieldError id="relationship-error" errors={errors} name="relationship_to_patient" /></div>
            <div className="health-field"><label htmlFor="caregiver_type">Caregiver type *</label><select className={errors.caregiver_type ? 'input-error' : ''} id="caregiver_type" name="caregiver_type" value={form.caregiver_type} onChange={update}><option value="">Select type</option>{['family','professional','volunteer'].map((item) => <option key={item} value={item}>{item}</option>)}</select><FieldError id="type-error" errors={errors} name="caregiver_type" /></div>
            <div className="health-field"><label htmlFor="organisation">Organisation</label><input id="organisation" name="organisation" value={form.organisation} onChange={update} /></div>
            <div className="health-field"><label htmlFor="qualification">Qualification</label><input id="qualification" name="qualification" value={form.qualification} onChange={update} /></div>
            <div className="health-field"><label htmlFor="years_of_experience">Years of experience</label><input id="years_of_experience" name="years_of_experience" type="number" min="0" max="60" value={form.years_of_experience} onChange={update} /><FieldError id="experience-error" errors={errors} name="years_of_experience" /></div>
            <div className="health-field"><label htmlFor="availability">Availability</label><input id="availability" name="availability" value={form.availability} onChange={update} /></div>

            <h3 className="health-form-section">Emergency contact</h3>
            <div className="health-field"><label htmlFor="emergency_contact_name">Emergency contact name</label><input id="emergency_contact_name" name="emergency_contact_name" value={form.emergency_contact_name} onChange={update} /></div>
            <div className="health-field"><label htmlFor="emergency_contact_phone">Emergency contact phone</label><input className={errors.emergency_contact_phone ? 'input-error' : ''} id="emergency_contact_phone" name="emergency_contact_phone" value={form.emergency_contact_phone} onChange={update} /><FieldError id="emergency-phone-error" errors={errors} name="emergency_contact_phone" /></div>

            <h3 className="health-form-section">About</h3>
            <div className="health-field"><label htmlFor="bio">Bio</label><textarea id="bio" name="bio" value={form.bio} onChange={update} /></div>
            <div className="health-actions"><button className="health-primary-button" type="submit" disabled={saving}>{saving ? 'Saving...' : (profile ? 'Update profile' : 'Create profile')}</button>{profile && <button type="button" className="health-secondary-button" onClick={() => setEditing(false)}>Cancel</button>}</div>
          </form>
        </section>
      )}

      {!loading && profile && !editing && (
        <div className="health-card-grid">
          {cards.map((card) => (
            <article className="health-info-card" key={card.title}>
              <div className="health-card-top"><span className="health-card-icon" aria-hidden="true">
                {card.icon === 'profile' && <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>}
                {card.icon === 'contact' && <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>}
                {card.icon === 'condition' && <svg viewBox="0 0 24 24"><path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/></svg>}
                {card.icon === 'heart' && <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.35-7-10.2C5 7.6 7.1 5.5 9.8 5.5c1.3 0 2.2.55 2.2 1.55 0-1 .9-1.55 2.2-1.55C16.9 5.5 19 7.6 19 10.8 19 16.65 12 21 12 21Z"/></svg>}
              </span><span className="health-status">Verified</span></div>
              <h2>{card.title}</h2><strong>{card.subtitle}</strong><p>{card.detail}</p>
              <div className="health-card-divider" />
              <div className="health-card-footer"><button type="button" className="health-card-action"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>View</button><button type="button" className="health-card-action" onClick={() => setEditing(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/></svg>Edit</button></div>
            </article>
          ))}
        </div>
      )}
      {toast && <div className="health-toast" role="status">{toast}</div>}
    </DashboardLayout>
  )
}
