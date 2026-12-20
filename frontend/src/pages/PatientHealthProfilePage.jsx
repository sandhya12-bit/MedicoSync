import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import DashboardLayout from '../components/DashboardLayout'
import SearchBar from '../components/SearchBar'
import './HealthProfilePage.css'

const emptyProfile = { blood_group:'', height_cm:'', weight_kg:'', emergency_contact_name:'', emergency_relationship:'', emergency_phone:'' }
const emptyAllergy = { name:'', reaction:'', notes:'', severity:'Mild', status:'current' }
const emptyCondition = { name:'', notes:'', diagnosis_date:'', status:'current' }

function Icon({name}) {
  const paths={
    plus:<path d="M12 5v14M5 12h14"/>,
    search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    heart:<path d="M12 21s-7-4.35-7-10.2C5 7.6 7.1 5.5 9.8 5.5c1.3 0 2.2.55 2.2 1.55 0-1 .9-1.55 2.2-1.55C16.9 5.5 19 7.6 19 10.8 19 16.65 12 21 12 21Z"/>,
    contact:<><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></>,
    allergy:<><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="8"/></>,
    condition:<><path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/></>,
    eye:<><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
    edit:<><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/><path d="m14 7 3 3"/></>,
    close:<path d="M6 6l12 12M18 6 6 18"/>,
  }
  return <svg className="health-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function FieldError({errors,name,id}) {
  const message=errors[name]
  return message ? <span id={id} className="health-field-error" role="alert">{Array.isArray(message)?message[0]:message}</span> : null
}

export default function PatientHealthProfilePage() {
  const navigate=useNavigate()
  const [profile,setProfile]=useState(null)
  const [profileForm,setProfileForm]=useState(emptyProfile)
  const [profileEditing,setProfileEditing]=useState(false)
  const [allergies,setAllergies]=useState([])
  const [conditions,setConditions]=useState([])
  const [allergyForm,setAllergyForm]=useState(emptyAllergy)
  const [conditionForm,setConditionForm]=useState(emptyCondition)
  const [allergyEditing,setAllergyEditing]=useState(null)
  const [conditionEditing,setConditionEditing]=useState(null)
  const [showAllergyForm,setShowAllergyForm]=useState(false)
  const [showConditionForm,setShowConditionForm]=useState(false)
  const [loading,setLoading]=useState(true)
  const [savingProfile,setSavingProfile]=useState(false)
  const [savingRecord,setSavingRecord]=useState(false)
  const [recordErrors,setRecordErrors]=useState({})
  const [recordError,setRecordError]=useState('')
  const [,setMessage]=useState('')
  const [toast,setToast]=useState(null)
  const [requestError,setRequestError]=useState(null)
  const [errors,setErrors]=useState({})
  const [searchTerm,setSearchTerm]=useState('')
  const [activeFilter,setActiveFilter]=useState('All')
  const [expanded,setExpanded]=useState(null)
  const profileRequestRef=useRef(null)

  const notify=(text,type='success')=>{ setToast({text,type}); setMessage(text) }
  useEffect(()=>{ if(!toast) return; const timer=setTimeout(()=>setToast(null),3500); return()=>clearTimeout(timer) },[toast])

  const applyProfile=(value)=>{
    setProfile(value)
    if(!value){setProfileForm(emptyProfile);setAllergies([]);setConditions([]);return}
    setProfileForm({blood_group:value.blood_group||'',height_cm:value.height_cm||'',weight_kg:value.weight_kg||'',emergency_contact_name:value.emergency_contact_name||'',emergency_relationship:value.emergency_relationship||'',emergency_phone:value.emergency_phone||''})
    setAllergies(value.allergies||[])
    setConditions(value.healthConditions||value.health_conditions||[])
  }
  const handleRequestError=useCallback((error)=>{
    const status=error.response?.status
    if(status===401){localStorage.removeItem('medicosync_token');window.dispatchEvent(new Event('medicosync:session-expired'));navigate('/login',{replace:true});return}
    if(status===404){setProfile(null);setProfileForm(emptyProfile);setAllergies([]);setConditions([]);setErrors({});setRequestError(null);return}
    if(!error.response){setRequestError({title:'Network error',message:'Unable to reach the server. Check your connection and try again.'});return}
    if(status===403){setRequestError({title:'No permission',message:'You do not have permission to view this health profile.'});return}
    if(status>=500){setRequestError({title:'Server error',message:'The server could not complete the request. Please try again.'});return}
    setRequestError({title:'Unable to complete request',message:error.response?.data?.message||'Please check the form and try again.'})
  },[navigate])

  useEffect(()=>{
    let active=true
    if(!profileRequestRef.current) profileRequestRef.current=api.get('/health-profile')
    profileRequestRef.current.then(({data})=>{if(active){applyProfile(data.data??null);setRequestError(null)}}).catch(error=>{if(active)handleRequestError(error)}).finally(()=>{if(active)setLoading(false);profileRequestRef.current=null})
    return()=>{active=false}
  },[handleRequestError])

  const validateProfile=()=>{
    const next={}
    if(!profileForm.blood_group) next.blood_group='Blood group is required.'
    const height=Number(profileForm.height_cm)
    if(!profileForm.height_cm||height<=0||height>300) next.height_cm='Enter a height between 1 and 300 cm.'
    const weight=Number(profileForm.weight_kg)
    if(!profileForm.weight_kg||weight<=0||weight>500) next.weight_kg='Enter a weight between 1 and 500 kg.'
    if(!profileForm.emergency_phone||!/^[+\d][\d\s()-]{6,19}$/.test(profileForm.emergency_phone)) next.emergency_phone='Enter a valid phone number.'
    setErrors(next);return Object.keys(next).length===0
  }
  const saveProfile=async event=>{
    event.preventDefault();setRequestError(null);if(!validateProfile())return
    setSavingProfile(true)
    try{const {data}=await api[profile?'put':'post']('/health-profile',profileForm);applyProfile(data.data);setProfileEditing(false);setErrors({});notify(data.message)}
    catch(error){setErrors(error.response?.data?.errors||{});handleRequestError(error)}
    finally{setSavingProfile(false)}
  }
  const saveAllergy=async event=>{
    event.preventDefault();setSavingRecord(true);setRequestError(null);setRecordErrors({});setRecordError('')
    const payload={name:allergyForm.name,severity:allergyForm.severity,status:allergyForm.status,description:[allergyForm.reaction?`Reaction: ${allergyForm.reaction}`:'',allergyForm.notes?`Notes: ${allergyForm.notes}`:''].filter(Boolean).join('\n')}
    try{const url=allergyEditing?`/health-profile/allergies/${allergyEditing}`:'/health-profile/allergies';const {data}=await api[allergyEditing?'put':'post'](url,payload);setAllergies(current=>allergyEditing?current.map(item=>item.id===allergyEditing?data.data:item):[data.data,...current]);setAllergyForm(emptyAllergy);setAllergyEditing(null);setShowAllergyForm(false);notify(data.message)}
    catch(error){const validation=error.response?.data?.errors||{};setRecordErrors(validation);setRecordError(Object.keys(validation).length?'Please correct the highlighted fields.':error.response?.data?.message||'Unable to save allergy.');handleRequestError(error)}finally{setSavingRecord(false)}
  }
  const saveCondition=async event=>{
    event.preventDefault();setSavingRecord(true);setRequestError(null);setRecordErrors({});setRecordError('')
    const payload={name:conditionForm.name,diagnosis_date:conditionForm.diagnosis_date||null,status:conditionForm.status,description:conditionForm.notes}
    try{const url=conditionEditing?`/health-profile/conditions/${conditionEditing}`:'/health-profile/conditions';const {data}=await api[conditionEditing?'put':'post'](url,payload);setConditions(current=>conditionEditing?current.map(item=>item.id===conditionEditing?data.data:item):[data.data,...current]);setConditionForm(emptyCondition);setConditionEditing(null);setShowConditionForm(false);notify(data.message)}
    catch(error){const validation=error.response?.data?.errors||{};setRecordErrors(validation);setRecordError(Object.keys(validation).length?'Please correct the highlighted fields.':error.response?.data?.message||'Unable to save condition.');handleRequestError(error)}finally{setSavingRecord(false)}
  }
  const deleteAllergy=async id=>{if(!window.confirm('Delete this allergy?'))return;try{const {data}=await api.delete(`/health-profile/allergies/${id}`);setAllergies(current=>current.filter(item=>item.id!==id));notify(data.message)}catch(error){handleRequestError(error);notify(error.response?.data?.message||'Unable to delete allergy','error')}}
  const deleteCondition=async id=>{if(!window.confirm('Delete this health condition?'))return;try{const {data}=await api.delete(`/health-profile/conditions/${id}`);setConditions(current=>current.filter(item=>item.id!==id));notify(data.message)}catch(error){handleRequestError(error);notify(error.response?.data?.message||'Unable to delete condition','error')}}

  const allergyStatus=(item)=>item.status==='archived'?'Archived':'Current'
  const visibleAllergies=allergies.filter(item=>{
    const matchesSearch=`${item.name} ${item.description||''}`.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch&&(activeFilter==='All'||(activeFilter==='Current'&&allergyStatus(item)==='Current')||(activeFilter==='Archived'&&allergyStatus(item)==='Archived'))
  })
  const visibleConditions=conditions.filter(item=>{
    const search=`${item.name} ${item.description||''}`.toLowerCase().includes(searchTerm.toLowerCase())
    const status=item.status==='Resolved'||item.status==='archived'?'Archived':'Current'
    return search&&(activeFilter==='All'||activeFilter===status)
  })

  const openProfileEditor=()=>setProfileEditing(true)
  return (
    <DashboardLayout role="Patient" navItems={[{to:'/patient',icon:'overview',label:'Patient Dashboard'}]} activePath="/patient/health-profile">
      <div className="health-page-heading">
        <div><span className="workspace-pill">PATIENT WORKSPACE</span><h1>Health profile</h1><p>Manage your personal medical information.</p></div>
        <button type="button" className="health-page-action" onClick={openProfileEditor}><Icon name="plus"/>{profile?'Edit profile':'Create profile'}</button>
      </div>
      <section className="health-toolbar-card" aria-label="Health records search and filter">
        <SearchBar value={searchTerm} onChange={event=>setSearchTerm(event.target.value)} placeholder="Search allergies or conditions..." label="Search health records" />
        <div className="health-filter-tabs" role="group" aria-label="Filter health conditions">{['All','Current','Archived'].map(filter=><button type="button" key={filter} className={activeFilter===filter?'active':''} aria-pressed={activeFilter===filter} onClick={()=>setActiveFilter(filter)}>{filter}</button>)}</div>
      </section>
      {loading && <div className="health-loading" role="status"><span/><span/><span/></div>}
      {requestError && <div className="health-error" role="alert"><strong>{requestError.title}</strong><span>{requestError.message}</span></div>}
      {!loading && (!profile||profileEditing) && (
        <section className="health-card health-profile-form-card">
          <div className="health-card-header"><h2>{profile?'Update Health Profile':'Create Health Profile'}</h2><p>{profile?'Review and update your basic health information.':'Add your basic health information to get started.'}</p></div>
          <form onSubmit={saveProfile} className="health-form" noValidate>
            <h3 className="health-form-section">Basic Information</h3>
            <div className="health-field"><label htmlFor="blood_group">Blood Group</label><select className={errors.blood_group?'input-error':''} id="blood_group" value={profileForm.blood_group} onChange={e=>setProfileForm({...profileForm,blood_group:e.target.value})} aria-invalid={Boolean(errors.blood_group)}><option value="">Select blood group</option>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(item=><option key={item}>{item}</option>)}</select><FieldError id="blood_group-error" errors={errors} name="blood_group"/></div>
            <div className="health-field"><label htmlFor="height_cm">Height (cm)</label><input className={errors.height_cm?'input-error':''} id="height_cm" type="number" min="1" max="300" value={profileForm.height_cm} onChange={e=>setProfileForm({...profileForm,height_cm:e.target.value})}/><FieldError id="height-error" errors={errors} name="height_cm"/></div>
            <div className="health-field"><label htmlFor="weight_kg">Weight (kg)</label><input className={errors.weight_kg?'input-error':''} id="weight_kg" type="number" min="1" max="500" value={profileForm.weight_kg} onChange={e=>setProfileForm({...profileForm,weight_kg:e.target.value})}/><FieldError id="weight-error" errors={errors} name="weight_kg"/></div>
            <h3 className="health-form-section">Emergency Contact</h3>
            <div className="health-field"><label htmlFor="emergency_contact_name">Contact Person Name</label><input id="emergency_contact_name" value={profileForm.emergency_contact_name} onChange={e=>setProfileForm({...profileForm,emergency_contact_name:e.target.value})}/></div>
            <div className="health-field"><label htmlFor="emergency_relationship">Relationship</label><input id="emergency_relationship" value={profileForm.emergency_relationship} onChange={e=>setProfileForm({...profileForm,emergency_relationship:e.target.value})}/></div>
            <div className="health-field"><label htmlFor="emergency_phone">Contact Phone Number</label><input className={errors.emergency_phone?'input-error':''} id="emergency_phone" type="tel" value={profileForm.emergency_phone} onChange={e=>setProfileForm({...profileForm,emergency_phone:e.target.value})}/><FieldError id="phone-error" errors={errors} name="emergency_phone"/></div>
            <div className="health-actions"><button className="health-primary-button" type="submit" disabled={savingProfile}>{savingProfile?'Saving...':(profile?'Update profile':'Create profile')}</button>{profile&&<button className="health-secondary-button" type="button" onClick={()=>setProfileEditing(false)}>Cancel</button>}</div>
          </form>
        </section>
      )}
      {!loading&&!profileEditing&&profile&&(
        <div className="health-card-grid">
          <InfoCard icon="heart" title="Basic health information" subtitle={`${profile.blood_group||'—'} blood group`} detail={`${profile.height_cm||'—'} cm · ${profile.weight_kg||'—'} kg`} expanded={expanded==='basic'} onView={()=>setExpanded(expanded==='basic'?null:'basic')} onEdit={openProfileEditor}/>
          <InfoCard icon="contact" title="Emergency contact" subtitle={profile.emergency_contact_name||'Not added'} detail={`${profile.emergency_relationship||'Relationship not set'} · ${profile.emergency_phone||'Phone not set'}`} expanded={expanded==='contact'} onView={()=>setExpanded(expanded==='contact'?null:'contact')} onEdit={openProfileEditor}/>
          {visibleAllergies.map(item=>{
            const description=item.description||''
            const reaction=description.match(/Reaction:\s*(.*?)(?:\n|$)/)?.[1]||''
            const notes=description.match(/Notes:\s*(.*)/)?.[1]||(!description.includes('Reaction:')&&!description.includes('Notes:')?description:'')
            return <RecordCard key={item.id} kind="allergy" title={item.name} subtitle={`${item.severity} · ${allergyStatus(item)}`} detail={description||'No description provided.'} onView={()=>setExpanded(expanded===`allergy-${item.id}`?null:`allergy-${item.id}`)} expanded={expanded===`allergy-${item.id}`} onEdit={()=>{setAllergyEditing(item.id);setAllergyForm({name:item.name,reaction,notes,severity:item.severity,status:item.status==='archived'?'archived':'current'});setRecordErrors({});setRecordError('');setShowAllergyForm(true)}} onDelete={()=>deleteAllergy(item.id)}/>
          })}
          {visibleConditions.map(item=>{
            const status=item.status==='Resolved'||item.status==='archived'||item.status==='Archived'?'archived':'current'
            return <RecordCard key={item.id} kind="condition" title={item.name} subtitle={status==='archived'?'Archived':'Current'} detail={item.description||'No description provided.'} date={item.diagnosis_date} onView={()=>setExpanded(expanded===`condition-${item.id}`?null:`condition-${item.id}`)} expanded={expanded===`condition-${item.id}`} onEdit={()=>{setConditionEditing(item.id);setConditionForm({name:item.name,notes:item.description||'',diagnosis_date:item.diagnosis_date||'',status});setRecordErrors({});setRecordError('');setShowConditionForm(true)}} onDelete={()=>deleteCondition(item.id)}/>
          })}
          <button type="button" className="health-add-card" onClick={()=>{setAllergyEditing(null);setAllergyForm(emptyAllergy);setRecordErrors({});setRecordError('');setShowAllergyForm(true)}}><span><Icon name="plus"/></span><strong>Add allergy</strong><small>Record a known allergy</small></button>
          <button type="button" className="health-add-card" onClick={()=>{setConditionEditing(null);setConditionForm(emptyCondition);setRecordErrors({});setRecordError('');setShowConditionForm(true)}}><span><Icon name="plus"/></span><strong>Add condition</strong><small>Record a health condition</small></button>
        </div>
      )}
      {!loading&&profile&&showAllergyForm&&<RecordForm title={allergyEditing?'Edit allergy':'Add allergy'} onSubmit={saveAllergy} onCancel={()=>setShowAllergyForm(false)} saving={savingRecord} error={recordError} errors={recordErrors}>
        <label>Allergen name *<input className={recordErrors.name?'input-error':''} value={allergyForm.name} onChange={e=>setAllergyForm({...allergyForm,name:e.target.value})} required/><FieldError id="allergy-name-error" errors={recordErrors} name="name"/></label>
        <label>Reaction/symptoms<textarea value={allergyForm.reaction} onChange={e=>setAllergyForm({...allergyForm,reaction:e.target.value})}/></label>
        <label>Severity<select value={allergyForm.severity} onChange={e=>setAllergyForm({...allergyForm,severity:e.target.value})}>{['Mild','Moderate','Severe'].map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Status<select value={allergyForm.status} onChange={e=>setAllergyForm({...allergyForm,status:e.target.value})}><option value="current">Current</option><option value="archived">Archived</option></select></label>
        <label>Notes<textarea value={allergyForm.notes} onChange={e=>setAllergyForm({...allergyForm,notes:e.target.value})}/></label>
      </RecordForm>}
      {!loading&&profile&&showConditionForm&&<RecordForm title={conditionEditing?'Edit condition':'Add condition'} onSubmit={saveCondition} onCancel={()=>setShowConditionForm(false)} saving={savingRecord} error={recordError} errors={recordErrors}>
        <label>Condition name *<input className={recordErrors.name?'input-error':''} value={conditionForm.name} onChange={e=>setConditionForm({...conditionForm,name:e.target.value})} required/><FieldError id="condition-name-error" errors={recordErrors} name="name"/></label>
        <label>Diagnosed date<input type="date" value={conditionForm.diagnosis_date||''} onChange={e=>setConditionForm({...conditionForm,diagnosis_date:e.target.value})}/></label>
        <label>Status<select value={conditionForm.status} onChange={e=>setConditionForm({...conditionForm,status:e.target.value})}><option value="current">Current</option><option value="archived">Archived</option></select></label>
        <label>Notes<textarea value={conditionForm.notes} onChange={e=>setConditionForm({...conditionForm,notes:e.target.value})}/></label>
      </RecordForm>}
      {!loading&&!profile&&!profileEditing&&<EmptyProfile onCreate={()=>setProfileEditing(true)}/>}
      {toast&&<div className={`health-toast ${toast.type}`} role="status">{toast.text}</div>}
    </DashboardLayout>
  )
}

function InfoCard({icon,title,subtitle,detail,expanded,onView,onEdit}) {
  return <article className="health-info-card"><div className="health-card-top"><span className="health-card-icon"><Icon name={icon}/></span><span className="health-status">Verified</span></div><h2>{title}</h2><strong>{subtitle}</strong><p>{detail}</p>{expanded&&<p className="health-card-expanded">Complete profile information is shown above.</p>}<div className="health-card-divider"/><div className="health-card-footer"><button type="button" className="health-card-action" onClick={onView}><Icon name="eye"/>{expanded?'Close':'View'}</button><button type="button" className="health-card-action" onClick={onEdit}><Icon name="edit"/>Edit</button></div></article>
}
function RecordCard({kind,title,subtitle,detail,date,onView,expanded,onEdit,onDelete}) {
  return <article className="health-info-card"><div className="health-card-top"><span className={`health-card-icon ${kind}`}><Icon name={kind==='allergy'?'allergy':'condition'}/></span><span className="health-status">{subtitle}</span></div><h2>{kind==='allergy'?'Allergy':'Health condition'}</h2><strong>{title}</strong><p>{detail}</p>{expanded&&date&&<p>Diagnosed: {date}</p>}<div className="health-card-divider"/><div className="health-card-footer"><button type="button" className="health-card-action" onClick={onView}><Icon name="eye"/>{expanded?'Close':'View'}</button><button type="button" className="health-card-action" onClick={onEdit}><Icon name="edit"/>Edit</button><button type="button" className="health-card-delete" aria-label={`Delete ${title}`} onClick={onDelete}><Icon name="close"/></button></div></article>
}
function RecordForm({title,onSubmit,onCancel,saving,error,children}) {
  const dialogRef=useRef(null)
  const cancelRef=useRef(onCancel)
  useEffect(()=>{cancelRef.current=onCancel},[onCancel])
  useEffect(()=>{
    const previous=document.activeElement
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    dialogRef.current?.querySelector('input,select,textarea,button')?.focus()
    const handleKey=(event)=>{
      if(event.key==='Escape'){cancelRef.current();return}
      if(event.key==='Tab'){
        const focusable=dialogRef.current?.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')
        if(!focusable?.length)return
        const first=focusable[0], last=focusable[focusable.length-1]
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
      }
    }
    document.addEventListener('keydown',handleKey)
    return()=>{document.removeEventListener('keydown',handleKey);document.body.style.overflow=previousOverflow;previous?.focus()}
  },[])
  return <div className="health-modal-overlay" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onCancel()}}>
    <section ref={dialogRef} className="health-modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title">
      <div className="health-modal-header"><h2 id="record-modal-title">{title}</h2><button type="button" className="health-modal-close" aria-label="Close" onClick={onCancel}><Icon name="close"/></button></div>
      {error&&<div className="health-modal-error" role="alert">{error}</div>}
      <form onSubmit={onSubmit} className="health-record-fields">{children}<div className="health-actions"><button className="health-primary-button" type="submit" disabled={saving}>{saving?'Saving...':'Save'}</button><button className="health-secondary-button" type="button" onClick={onCancel}>Cancel</button></div></form>
    </section>
  </div>
}
function EmptyProfile({onCreate}) {
  return <div className="health-empty-profile"><span><Icon name="heart"/></span><h2>Create your health profile</h2><p>Add basic health and emergency contact information to get started.</p><button type="button" className="health-primary-button" onClick={onCreate}>Create profile</button></div>
}
