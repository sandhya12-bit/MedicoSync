import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import useAuth from '../useAuth'
import DashboardLayout from '../components/DashboardLayout'
import './HealthProfilePage.css'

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

function FieldError({ id, errors, name }) {
  const message = errors[name]
  return message ? <span id={id} className="health-field-error" role="alert">{Array.isArray(message) ? message[0] : message}</span> : null
}

export default function PatientHealthProfilePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState(emptyProfile)
  const [profileEditing, setProfileEditing] = useState(false)
  const [allergies, setAllergies] = useState([])
  const [conditions, setConditions] = useState([])
  const [allergyForm, setAllergyForm] = useState(emptyAllergy)
  const [conditionForm, setConditionForm] = useState(emptyCondition)
  const [allergyEditing, setAllergyEditing] = useState(null)
  const [conditionEditing, setConditionEditing] = useState(null)
  const [showAllergyForm, setShowAllergyForm] = useState(false)
  const [showConditionForm, setShowConditionForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingRecord, setSavingRecord] = useState(false)
  const [message, setMessage] = useState('')
  const [requestError, setRequestError] = useState(null)
  const [errors, setErrors] = useState({})
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const profileRequestRef = useRef(null)

  const applyProfile = (value) => {
    setProfile(value)
    if (!value) {
      setProfileForm(emptyProfile)
      setAllergies([])
      setConditions([])
      return
    }
    setProfileForm({
      blood_group: value.blood_group || '',
      height_cm: value.height_cm || '',
      weight_kg: value.weight_kg || '',
      emergency_contact_name: value.emergency_contact_name || '',
      emergency_relationship: value.emergency_relationship || '',
      emergency_phone: value.emergency_phone || '',
    })
    setAllergies(value.allergies || [])
    setConditions(value.healthConditions || value.health_conditions || [])
  }

  const handleRequestError = useCallback((error) => {
    const status = error.response?.status
    if (status === 401) {
      localStorage.removeItem('medicosync_token')
      window.dispatchEvent(new Event('medicosync:session-expired'))
      navigate('/login', { replace: true })
      return
    }
    if (status === 404) {
      setProfile(null)
      setProfileForm(emptyProfile)
      setAllergies([])
      setConditions([])
      setErrors({})
      setRequestError(null)
      return
    }
    if (!error.response) {
      setRequestError({ title: 'Network error', message: 'Unable to reach the server. Check your connection and try again.' })
      return
    }
    if (status === 403) {
      setRequestError({ title: 'No permission', message: 'You do not have permission to view this health profile.' })
      return
    }
    if (status >= 500) {
      setRequestError({ title: 'Server error', message: 'The server could not complete the request. Please try again.' })
      return
    }
    setRequestError({ title: 'Unable to complete request', message: error.response?.data?.message || 'Please check the form and try again.' })
  }, [navigate])

  useEffect(() => {
    let active = true
    if (!profileRequestRef.current) profileRequestRef.current = api.get('/health-profile')
    profileRequestRef.current
      .then(({ data }) => {
        if (active) {
          applyProfile(data.data ?? null)
          setRequestError(null)
        }
      })
      .catch((error) => {
        if (active) handleRequestError(error)
      })
      .finally(() => {
        if (active) setLoading(false)
        profileRequestRef.current = null
      })
    return () => { active = false }
  }, [handleRequestError])

  const validateProfile = () => {
    const next = {}
    if (!profileForm.blood_group) next.blood_group = 'Blood group is required.'
    const height = Number(profileForm.height_cm)
    if (!profileForm.height_cm || height <= 0 || height > 300) next.height_cm = 'Enter a height between 1 and 300 cm.'
    const weight = Number(profileForm.weight_kg)
    if (!profileForm.weight_kg || weight <= 0 || weight > 500) next.weight_kg = 'Enter a weight between 1 and 500 kg.'
    if (!profileForm.emergency_phone || !/^[+\d][\d\s()-]{6,19}$/.test(profileForm.emergency_phone)) next.emergency_phone = 'Enter a valid phone number.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setMessage('')
    setRequestError(null)
    if (!validateProfile()) return
    setSavingProfile(true)
    try {
      const { data } = await api[profile ? 'put' : 'post']('/health-profile', profileForm)
      applyProfile(data.data)
      setProfileEditing(false)
      setMessage(data.message)
      setErrors({})
    } catch (error) {
      setErrors(error.response?.data?.errors || {})
      handleRequestError(error)
    } finally {
      setSavingProfile(false)
    }
  }

  const saveAllergy = async (event) => {
    event.preventDefault()
    setSavingRecord(true)
    setMessage('')
    setRequestError(null)
    try {
      const url = allergyEditing ? `/health-profile/allergies/${allergyEditing}` : '/health-profile/allergies'
      const { data } = await api[allergyEditing ? 'put' : 'post'](url, allergyForm)
      setAllergies((current) => allergyEditing ? current.map((item) => item.id === allergyEditing ? data.data : item) : [data.data, ...current])
      setAllergyForm(emptyAllergy)
      setAllergyEditing(null)
      setShowAllergyForm(false)
      setMessage(data.message)
    } catch (error) { handleRequestError(error) } finally { setSavingRecord(false) }
  }

  const saveCondition = async (event) => {
    event.preventDefault()
    setSavingRecord(true)
    setMessage('')
    setRequestError(null)
    try {
      const url = conditionEditing ? `/health-profile/conditions/${conditionEditing}` : '/health-profile/conditions'
      const { data } = await api[conditionEditing ? 'put' : 'post'](url, conditionForm)
      setConditions((current) => conditionEditing ? current.map((item) => item.id === conditionEditing ? data.data : item) : [data.data, ...current])
      setConditionForm(emptyCondition)
      setConditionEditing(null)
      setShowConditionForm(false)
      setMessage(data.message)
    } catch (error) { handleRequestError(error) } finally { setSavingRecord(false) }
  }

  const deleteAllergy = async (id) => {
    if (!window.confirm('Delete this allergy?')) return
    try {
      const { data } = await api.delete(`/health-profile/allergies/${id}`)
      setAllergies((current) => current.filter((item) => item.id !== id))
      setMessage(data.message)
    } catch (error) { handleRequestError(error) }
  }

  const deleteCondition = async (id) => {
    if (!window.confirm('Delete this health condition?')) return
    try {
      const { data } = await api.delete(`/health-profile/conditions/${id}`)
      setConditions((current) => current.filter((item) => item.id !== id))
      setMessage(data.message)
    } catch (error) { handleRequestError(error) }
  }

  const visibleAllergies = allergies.filter((item) => `${item.name} ${item.description || ''}`.toLowerCase().includes(searchTerm.toLowerCase()))
  const visibleConditions = conditions.filter((item) => {
    const matchesSearch = `${item.name} ${item.description || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = activeFilter === 'All' || (activeFilter === 'Current' && item.status !== 'Resolved') || (activeFilter === 'Archived' && item.status === 'Resolved')
    return matchesSearch && matchesFilter
  })

  return (
    <DashboardLayout role="Patient" sectionLabel="PATIENT WORKSPACE" navItems={[
      { to: '/patient', icon: 'dashboard', label: 'Patient Dashboard' },
      { to: '/patient/health-profile', icon: 'health', label: 'Health Profile' },
    ]} activePath="/patient/health-profile">
      <div className="health-page-heading">
        <div><span className="workspace-pill">My health profile</span><h1>Patient Health Profile</h1><p>Welcome, {user?.name}. Manage your personal medical information.</p></div>
        {profile && !profileEditing && <button type="button" className="workspace-primary-action" onClick={() => setProfileEditing(true)}>Edit profile</button>}
      </div>

      <div className="health-toolbar">
        <label className="health-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg><span className="sr-only">Search health records</span><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search allergies or conditions" /></label>
        <div className="health-filter-tabs" role="group" aria-label="Filter health conditions">
          {['All', 'Current', 'Archived'].map((filter) => <button type="button" key={filter} className={activeFilter === filter ? 'active' : ''} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
        </div>
      </div>

      {loading && <div className="health-loading" role="status" aria-label="Loading health profile"><span /><span /><span /></div>}
      {message && <div className="health-success" role="status">{message}</div>}
      {requestError && <div className="health-error" role="alert"><strong>{requestError.title}</strong><span>{requestError.message}</span></div>}

      {!loading && (!profile || profileEditing) && (
        <section className="health-card health-profile-form-card">
          <div className="health-card-header"><h2>{profile ? 'Update Health Profile' : 'Create Health Profile'}</h2><p>{profile ? 'Review and update your basic health information.' : 'Add your basic health information to get started.'}</p></div>
          <form onSubmit={saveProfile} className="health-form" noValidate>
            <h3 className="health-form-section">Basic Information</h3>
            <div className="health-field"><label htmlFor="blood_group">Blood Group</label><select className={errors.blood_group ? 'input-error' : ''} id="blood_group" value={profileForm.blood_group} onChange={(event) => setProfileForm({ ...profileForm, blood_group: event.target.value })} aria-invalid={Boolean(errors.blood_group)}><option value="">Select blood group</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((item) => <option key={item}>{item}</option>)}</select><FieldError id="blood_group-error" errors={errors} name="blood_group" /></div>
            <div className="health-field"><label htmlFor="height_cm">Height (cm)</label><input className={errors.height_cm ? 'input-error' : ''} id="height_cm" type="number" min="1" max="300" step="0.01" value={profileForm.height_cm} onChange={(event) => setProfileForm({ ...profileForm, height_cm: event.target.value })} aria-invalid={Boolean(errors.height_cm)} /><FieldError id="height-error" errors={errors} name="height_cm" /></div>
            <div className="health-field"><label htmlFor="weight_kg">Weight (kg)</label><input className={errors.weight_kg ? 'input-error' : ''} id="weight_kg" type="number" min="1" max="500" step="0.01" value={profileForm.weight_kg} onChange={(event) => setProfileForm({ ...profileForm, weight_kg: event.target.value })} aria-invalid={Boolean(errors.weight_kg)} /><FieldError id="weight-error" errors={errors} name="weight_kg" /></div>
            <h3 className="health-form-section">Emergency Contact</h3>
            <div className="health-field"><label htmlFor="emergency_contact_name">Contact Person Name</label><input id="emergency_contact_name" value={profileForm.emergency_contact_name} onChange={(event) => setProfileForm({ ...profileForm, emergency_contact_name: event.target.value })} /></div>
            <div className="health-field"><label htmlFor="emergency_relationship">Relationship</label><input id="emergency_relationship" value={profileForm.emergency_relationship} onChange={(event) => setProfileForm({ ...profileForm, emergency_relationship: event.target.value })} /></div>
            <div className="health-field"><label htmlFor="emergency_phone">Contact Phone Number</label><input className={errors.emergency_phone ? 'input-error' : ''} id="emergency_phone" type="tel" value={profileForm.emergency_phone} onChange={(event) => setProfileForm({ ...profileForm, emergency_phone: event.target.value })} aria-invalid={Boolean(errors.emergency_phone)} /><FieldError id="phone-error" errors={errors} name="emergency_phone" /></div>
            <div className="health-actions"><button className="health-primary-button" type="submit" disabled={savingProfile}>{savingProfile ? 'Saving...' : (profile ? 'Update Profile' : 'Create Profile')}</button>{profile && <button className="outline-button" type="button" onClick={() => setProfileEditing(false)}>Cancel</button>}</div>
          </form>
        </section>
      )}

      {!loading && profile && !profileEditing && (
        <section className="health-card profile-summary-card">
          <div className="health-card-heading"><h2>Basic Health Information</h2><button className="outline-button" onClick={() => setProfileEditing(true)}>Edit Profile</button></div>
          <div className="health-summary"><div><span>Blood Group</span><strong>{profile.blood_group}</strong></div><div><span>Height</span><strong>{profile.height_cm} cm</strong></div><div><span>Weight</span><strong>{profile.weight_kg} kg</strong></div></div>
          <h3>Emergency Contact</h3><p><strong>{profile.emergency_contact_name}</strong>{profile.emergency_relationship ? ` (${profile.emergency_relationship})` : ''}<br />{profile.emergency_phone}</p>
        </section>
      )}

      {!loading && profile && (
        <>
          <section className="health-card"><div className="health-card-heading"><h2>Allergies</h2><button className="health-primary-button" type="button" onClick={() => { setAllergyEditing(null); setAllergyForm(emptyAllergy); setShowAllergyForm(true) }}>Add Allergy</button></div>
            {showAllergyForm && <form onSubmit={saveAllergy} className="health-inline-form">
              <label>Allergy Name<input value={allergyForm.name} onChange={(event) => setAllergyForm({ ...allergyForm, name: event.target.value })} required /></label><label>Description<textarea value={allergyForm.description} onChange={(event) => setAllergyForm({ ...allergyForm, description: event.target.value })} /></label><label>Severity<select value={allergyForm.severity} onChange={(event) => setAllergyForm({ ...allergyForm, severity: event.target.value })}>{['Mild','Moderate','Severe'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <div className="health-actions"><button className="health-primary-button" type="submit" disabled={savingRecord}>{savingRecord ? 'Saving...' : 'Save'}</button><button className="outline-button" type="button" onClick={() => setShowAllergyForm(false)}>Cancel</button></div>
            </form>}
            {visibleAllergies.length === 0 ? <div className="health-empty-state"><strong>No allergies found</strong><span>{searchTerm ? 'Try a different search.' : 'Add an allergy to keep your profile up to date.'}</span></div> : <div className="health-list">{visibleAllergies.map((item) => <article key={item.id}><div className="health-record-icon">A</div><div><h3>{item.name}</h3><span>{item.severity}</span><p>{item.description || 'No description provided.'}</p></div><div className="item-actions"><button type="button" onClick={() => { setAllergyEditing(item.id); setAllergyForm({ name: item.name, description: item.description || '', severity: item.severity }); setShowAllergyForm(true) }}>Edit</button><button type="button" className="danger" onClick={() => deleteAllergy(item.id)}>Delete</button></div></article>)}</div>}
          </section>
          <section className="health-card"><div className="health-card-heading"><h2>Existing Health Conditions</h2><button className="health-primary-button" type="button" onClick={() => { setConditionEditing(null); setConditionForm(emptyCondition); setShowConditionForm(true) }}>Add Condition</button></div>
            {showConditionForm && <form onSubmit={saveCondition} className="health-inline-form">
              <label>Condition Name<input value={conditionForm.name} onChange={(event) => setConditionForm({ ...conditionForm, name: event.target.value })} required /></label><label>Description<textarea value={conditionForm.description} onChange={(event) => setConditionForm({ ...conditionForm, description: event.target.value })} /></label><label>Diagnosis Date<input type="date" value={conditionForm.diagnosis_date || ''} onChange={(event) => setConditionForm({ ...conditionForm, diagnosis_date: event.target.value })} /></label><label>Current Status<select value={conditionForm.status} onChange={(event) => setConditionForm({ ...conditionForm, status: event.target.value })}>{['Active','Managed','Resolved'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <div className="health-actions"><button className="health-primary-button" type="submit" disabled={savingRecord}>{savingRecord ? 'Saving...' : 'Save'}</button><button className="outline-button" type="button" onClick={() => setShowConditionForm(false)}>Cancel</button></div>
            </form>}
            {visibleConditions.length === 0 ? <div className="health-empty-state"><strong>No health conditions found</strong><span>{searchTerm || activeFilter !== 'All' ? 'Try a different search or filter.' : 'Add a condition to keep your profile up to date.'}</span></div> : <div className="health-list">{visibleConditions.map((item) => <article key={item.id}><div className="health-record-icon">C</div><div><h3>{item.name}</h3><span>{item.status}</span><p>{item.description || 'No description provided.'}</p>{item.diagnosis_date && <small>Diagnosed: {item.diagnosis_date}</small>}</div><div className="item-actions"><button type="button" onClick={() => { setConditionEditing(item.id); setConditionForm({ name: item.name, description: item.description || '', diagnosis_date: item.diagnosis_date || '', status: item.status }); setShowConditionForm(true) }}>Edit</button><button type="button" className="danger" onClick={() => deleteCondition(item.id)}>Delete</button></div></article>)}</div>}
          </section>
        </>
      )}
    </DashboardLayout>
  )
}
