import { useState } from 'react'

const FACILITIES = {
  Nairobi: [
    { name: 'Mathare National Hospital', type: 'Public Hospital', phone: '+254 20 2012000', address: 'Thika Road, Nairobi' },
    { name: 'KNH Psychiatry Unit', type: 'Public Hospital', phone: '+254 20 2726300', address: 'Hospital Rd, Nairobi' },
    { name: 'Chiromo Lane Medical Centre', type: 'Private Clinic', phone: '+254 20 2717430', address: 'Chiromo Lane, Westlands' },
    { name: 'Befrienders Kenya', type: 'Crisis Helpline', phone: '0800 723 253', address: 'Free 24/7 hotline', free: true },
  ],
  Mombasa: [
    { name: 'Coast General Hospital Psych Unit', type: 'Public Hospital', phone: '+254 41 2314201', address: 'Kisauni Rd, Mombasa' },
    { name: 'Aga Khan Hospital Mombasa', type: 'Private Hospital', phone: '+254 41 2227710', address: 'Vanga Rd, Mombasa' },
  ],
  Kisumu: [
    { name: 'Kisumu County Referral Hospital', type: 'Public Hospital', phone: '+254 57 2020212', address: 'Kakamega Rd, Kisumu' },
    { name: 'Jaramogi Oginga Odinga Teaching', type: 'Public Hospital', phone: '+254 57 2024431', address: 'Kisumu Central' },
  ],
  Nakuru: [
    { name: 'Nakuru Level 5 Hospital', type: 'Public Hospital', phone: '+254 51 2212408', address: 'Hospital Rd, Nakuru' },
    { name: 'St. Lukes Orthopaedic & Trauma', type: 'Private Hospital', phone: '+254 51 2212000', address: 'Kenyatta Ave, Nakuru' },
  ],
  Eldoret: [
    { name: 'Moi Teaching & Referral Hospital', type: 'Public Hospital', phone: '+254 53 2033471', address: 'Nandi Rd, Eldoret' },
    { name: 'Eldoret Hospital', type: 'Private Hospital', phone: '+254 53 2062000', address: 'Uganda Rd, Eldoret' },
  ],
  Thika: [
    { name: 'Thika Level 5 Hospital', type: 'Public Hospital', phone: '+254 67 2220246', address: 'Hospital Rd, Thika' },
  ],
  Embu: [
    { name: 'Embu Level 5 Hospital', type: 'Public Hospital', phone: '+254 68 2130073', address: 'Hospital Rd, Embu' },
  ],
  Nyeri: [
    { name: 'Nyeri County Referral Hospital', type: 'Public Hospital', phone: '+254 61 2030308', address: 'Kimathi Way, Nyeri' },
  ],
}

const typeColors = {
  'Public Hospital': 'bg-sage-100 text-sage-700',
  'Private Hospital': 'bg-blue-50 text-blue-700',
  'Private Clinic': 'bg-purple-50 text-purple-700',
  'Crisis Helpline': 'bg-red-50 text-red-600',
}

export const FacilitiesFinder = () => {
  const [county, setCounty] = useState('')
  const facilities = county ? FACILITIES[county] || [] : []

  return (
    <div className="glass-card p-4 mb-4 animate-fade-in">
      <p className="text-xs font-medium text-sage-500 uppercase tracking-wide mb-3">
        Find support near you
      </p>

      <select
        value={county}
        onChange={e => setCounty(e.target.value)}
        className="w-full text-sm bg-sage-50 border border-sage-200 rounded-xl px-3 py-2.5 text-sage-700 focus:outline-none focus:border-sage-400 mb-3"
      >
        <option value="">Select your county...</option>
        {Object.keys(FACILITIES).map(c => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      {facilities.length > 0 && (
        <div className="space-y-2">
          {facilities.map((f, i) => (
            <div key={i} className="bg-white rounded-xl border border-sage-100 p-3">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-xs font-medium text-sage-800 leading-tight">{f.name}</p>
                {f.free && <span className="text-xs bg-sage-100 text-sage-600 px-2 py-0.5 rounded-full flex-shrink-0">Free</span>}
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[f.type]}`}>{f.type}</span>
              <p className="text-xs text-sage-400 mt-1.5">{f.address}</p>
              <a
                href={`tel:${f.phone}`}
                className="flex items-center gap-1.5 text-xs text-sage-600 hover:text-sage-800 mt-1.5 font-medium"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M10.5 8.5c-.7-.7-1.5-1.1-2.2-.4L7.1 9.3C6 8.7 5 7.7 4.4 6.6l1.2-1.2c.7-.7.3-1.5-.4-2.2L3.8 1.8C3.1 1.1 2.1 1.3 1.7 2L1 3.1C.7 3.7.9 5.4 3.2 7.7s4 2.5 4.6 2.2l1.1-.7c.7-.4.9-1.4.6-2.7z"/>
                </svg>
                {f.phone}
              </a>
            </div>
          ))}
        </div>
      )}

      {county && !facilities.length && (
        <p className="text-xs text-sage-400 text-center py-2">
          No facilities listed yet. Try Befrienders Kenya: 0800 723 253
        </p>
      )}
    </div>
  )
}
