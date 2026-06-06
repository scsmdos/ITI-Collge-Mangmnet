import React, { useState } from 'react'

export default function AdmissionManager({ admissions, onAddAdmission }) {
  const [applicantName, setApplicantName] = useState('')
  const [fatherName, setFatherName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [dob, setDob] = useState('')
  const [tradeApplied, setTradeApplied] = useState('Electrician')
  const [batchYear, setBatchYear] = useState('2026-2028')
  const [qualification, setQualification] = useState('10th Passed')
  const [gender, setGender] = useState('Male')
  
  // Document checklists
  const [aadharSubmitted, setAadharSubmitted] = useState(false)
  const [marksheetSubmitted, setMarksheetSubmitted] = useState(false)
  const [photoSubmitted, setPhotoSubmitted] = useState(false)
  const [tcSubmitted, setTcSubmitted] = useState(false)
  const [casteCertSubmitted, setCasteCertSubmitted] = useState(false)

  const [status, setStatus] = useState('Enquiry')
  const [enquirySource, setEnquirySource] = useState('Walk-in')
  const [remarks, setRemarks] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  // Calculations
  const totalEnquiries = admissions.length
  const totalVerified = admissions.filter(item => ['Documents Verified', 'Admitted'].includes(item.status)).length
  const totalAdmitted = admissions.filter(item => item.status === 'Admitted').length

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!applicantName || !fatherName || !mobile || !tradeApplied) return

    setLoading(true)
    const success = await onAddAdmission({
      applicant_name: applicantName,
      father_name: fatherName,
      mobile,
      email: email || null,
      address: address || null,
      dob: dob || null,
      trade_applied: tradeApplied,
      batch_year: batchYear,
      qualification,
      gender,
      aadhar_submitted: aadharSubmitted,
      marksheet_submitted: marksheetSubmitted,
      photo_submitted: photoSubmitted,
      tc_submitted: tcSubmitted,
      caste_cert_submitted: casteCertSubmitted,
      status,
      enquiry_source: enquirySource,
      remarks: remarks || null
    })

    if (success) {
      setApplicantName('')
      setFatherName('')
      setMobile('')
      setEmail('')
      setAddress('')
      setDob('')
      setTradeApplied('Electrician')
      setBatchYear('2026-2028')
      setQualification('10th Passed')
      setGender('Male')
      setAadharSubmitted(false)
      setMarksheetSubmitted(false)
      setPhotoSubmitted(false)
      setTcSubmitted(false)
      setCasteCertSubmitted(false)
      setStatus('Enquiry')
      setEnquirySource('Walk-in')
      setRemarks('')
    }
    setLoading(false)
  }

  const filteredAdmissions = admissions.filter(item => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter
    const matchesSearch = 
      item.applicant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.father_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.trade_applied.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mobile.includes(searchQuery)
    return matchesStatus && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Total Admissions Enquiries</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalEnquiries}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">All registered admission leads</span>
        </div>
        <div className="bg-purple-50/35 border border-purple-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Verified Documents</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalVerified}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Applicants with clear checklist</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Enrolled / Admitted Students</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalAdmitted}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Finalized admissions in trade</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Admissions Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Admission Enquiry Registry</h3>
                <p className="text-[10px] text-slate-400 whitespace-nowrap">Track student lead pipelines, verify checklists and complete admissions</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search applicant, mobile, trade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-48 text-slate-700 transition"
                />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition whitespace-nowrap"
                >
                  <option value="All">All Pipeline Status</option>
                  <option value="Enquiry">Enquiry</option>
                  <option value="Applied">Applied</option>
                  <option value="Documents Verified">Documents Verified</option>
                  <option value="Admitted">Admitted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">Applicant Name</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Contact & Mobile</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Trade & Batch</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Qualification</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Documents Checklist</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Pipeline Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdmissions.length > 0 ? (
                    filteredAdmissions.map((item) => {
                      const docs = [
                        item.aadhar_submitted && 'Aadhar',
                        item.marksheet_submitted && 'Marksheet',
                        item.photo_submitted && 'Photo',
                        item.tc_submitted && 'TC',
                        item.caste_cert_submitted && 'Caste'
                      ].filter(Boolean)

                      return (
                        <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-800">{item.applicant_name}</div>
                            <div className="text-[10px] text-slate-400">S/o: {item.father_name}</div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-mono">{item.mobile}</div>
                            <div className="text-[10px] text-slate-400">{item.email || '-'}</div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-bold uppercase text-slate-700 text-[10px]">{item.trade_applied}</div>
                            <div className="text-[9px] text-slate-400 font-mono">{item.batch_year}</div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{item.qualification}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {docs.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-[150px]">
                                {docs.map((doc, i) => (
                                  <span key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1 py-0.2 rounded-[4px] text-[8px] font-bold uppercase whitespace-nowrap">
                                    {doc}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-slate-400 italic text-[10px] whitespace-nowrap">None submitted</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] whitespace-nowrap ${
                              item.status === 'Admitted'
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                                : item.status === 'Documents Verified'
                                ? 'bg-purple-50 border-purple-100 text-purple-700'
                                : item.status === 'Applied'
                                ? 'bg-blue-50 border-blue-100 text-blue-700'
                                : item.status === 'Rejected'
                                ? 'bg-rose-50 border-rose-100 text-rose-700'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400 font-medium whitespace-nowrap">No admission enquiries registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Register Applicant Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Add Admission Applicant</h3>
            <p className="text-[10px] text-slate-400 whitespace-nowrap">Register a walk-in lead or submit application paperwork</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Applicant Name</label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Applicant's name"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Father Name</label>
                <input
                  type="text"
                  required
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Father's name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Mobile no."
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Optional email"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="Full residential address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Applied Trade Course</label>
                <select
                  value={tradeApplied}
                  onChange={(e) => setTradeApplied(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Electrician">Electrician</option>
                  <option value="Fitter">Fitter</option>
                  <option value="COPA">COPA</option>
                  <option value="Welder">Welder</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Batch Term</label>
                <input
                  type="text"
                  required
                  value={batchYear}
                  onChange={(e) => setBatchYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Qualification</label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="8th Passed">8th Passed</option>
                  <option value="10th Passed">10th Passed</option>
                  <option value="12th Passed">12th Passed</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Source of Lead</label>
                <select
                  value={enquirySource}
                  onChange={(e) => setEnquirySource(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Walk-in">Walk-in</option>
                  <option value="Phone">Phone</option>
                  <option value="Online">Online / Website</option>
                </select>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block mb-2 whitespace-nowrap">Documents Checklist Submitted</span>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={aadharSubmitted}
                    onChange={(e) => setAadharSubmitted(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                  />
                  <span className="whitespace-nowrap">Aadhar Card Copy</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={marksheetSubmitted}
                    onChange={(e) => setMarksheetSubmitted(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                  />
                  <span className="whitespace-nowrap">Marksheet (8th/10th)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={photoSubmitted}
                    onChange={(e) => setPhotoSubmitted(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                  />
                  <span className="whitespace-nowrap">Passport Photo (x4)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={tcSubmitted}
                    onChange={(e) => setTcSubmitted(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                  />
                  <span className="whitespace-nowrap">Transfer Certificate</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={casteCertSubmitted}
                    onChange={(e) => setCasteCertSubmitted(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                  />
                  <span className="whitespace-nowrap">Caste Cert (if app.)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Admission Pipeline State</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Enquiry">Enquiry (Lead)</option>
                  <option value="Applied">Applied (Form In)</option>
                  <option value="Documents Verified">Documents Verified</option>
                  <option value="Admitted">Admitted (Finalized)</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Internal Notes</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Optional internal remarks"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Submitting...' : 'Register Applicant'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
