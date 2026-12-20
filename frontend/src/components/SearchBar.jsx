import './SearchBar.css'

export default function SearchBar({ value, onChange, placeholder, label = 'Search' }) {
  return (
    <label className="health-search">
      <svg className="health-search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <span className="sr-only">{label}</span>
      <input value={value} onChange={onChange} placeholder={placeholder} />
    </label>
  )
}
