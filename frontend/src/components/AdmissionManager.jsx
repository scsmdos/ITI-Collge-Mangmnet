import React, { useState, useEffect } from 'react'

export default function AdmissionManager({ admissions, onAddAdmission, onDeleteAdmission }) {
  const [showFormModal, setShowFormModal] = useState(false)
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

  const [sortBy, setSortBy] = useState('application_date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Stats
  const totalEnquiries = admissions.length
  const totalVerified = admissions.filter(item => ['Documents Verified', 'Admitted'].includes(item.status)).length
  const totalAdmitted = admissions.filter(item => item.status === 'Admitted').length

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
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
    setShowFormModal(false)
  }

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
    if (success) handleCloseModal()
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

  const sortedAdmissions = [...filteredAdmissions].sort((a, b) => {
    let valA, valB
    if (sortBy === 'applicant_name') { valA = (a.applicant_name || '').toLowerCase(); valB = (b.applicant_name || '').toLowerCase() }
    else if (sortBy === 'trade_applied') { valA = (a.trade_applied || '').toLowerCase(); valB = (b.trade_applied || '').toLowerCase() }
    else if (sortBy === 'batch_year') { valA = (a.batch_year || '').toLowerCase(); valB = (b.batch_year || '').toLowerCase() }
    else if (sortBy === 'status') { valA = (a.status || '').toLowerCase(); valB = (b.status || '').toLowerCase() }
    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const totalItemsCount = sortedAdmissions.length
  const totalPages = Math.ceil(totalItemsCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItemsCount)
  const paginatedAdmissions = sortedAdmissions.slice(startIndex, startIndex + itemsPerPage)

  const toggleSort = (field) => {
    if (sortBy === field) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDirection('asc') }
  }

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-violet-600 to-purple-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Admissions & Enquiry Management</h3>
            <p className="text-[10px] text-violet-100 font-bold opacity-85 mt-0.5">Track student admission pipeline, verify document checklists, and finalize enrollments</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowFormModal(true)}
              className="w-8 h-8 rounded-full bg-white text-violet-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>

        <div className="hidden md:flex flex-col md:flex-row gap-3 items-center w-full md:w-auto md:justify-end animate-fade-in">
          <button
            onClick={() => setShowFormModal(true)}
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-violet-700 hover:text-purple-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Register Applicant
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none">

        <div className="bg-gradient-to-br from-blue-50/70 via-white to-blue-50/30 border border-blue-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-blue-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-blue-100 text-blue-700 border border-blue-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Enquiries</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{totalEnquiries}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">All registered admission leads</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-50/70 via-white to-violet-50/30 border border-violet-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-violet-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-violet-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-violet-100 text-violet-700 border border-violet-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Verified Documents</span>
              <span className="text-2xl font-bold text-violet-900 font-mono leading-tight mt-0.5 block">{totalVerified}</span>
              <span className="text-[9px] text-violet-600/70 font-semibold block mt-1">Applicants with clear checklist</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Enrolled / Admitted</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{totalAdmitted}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Finalized admissions in trade</span>
            </div>
          </div>
        </div>

      </div>

      {/* Full-width Table */}
      <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm flex flex-col justify-between overflow-hidden">
        <div>
          <div className="p-5 border-b border-slate-100 space-y-4">
            <div className="flex justify-between items-center w-full md:w-auto">
              <div className="flex items-center gap-2">
                <span className="w-1 h-3.5 bg-violet-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Admission Enquiry Registry</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Track student lead pipelines, verify checklists and complete admissions</p>
                </div>
              </div>

              {/* Mobile Action Icons */}
              <div className="flex sm:hidden items-center gap-2">
                <button 
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>

              <div className="hidden sm:block text-[10px] font-bold text-slate-500 font-mono bg-slate-50 border border-slate-150 px-3 py-1.5 rounded-[8px] shrink-0 w-fit">
                Showing {startIndex + 1}–{endIndex} of {totalItemsCount} Records
              </div>
            </div>
            
            <div className={`${showMobileFilters ? 'flex' : 'hidden'} sm:flex flex-col sm:flex-row gap-3 pt-1 animate-fade-in`}>
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search applicant name, mobile, trade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-855 focus:outline-none focus:border-violet-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="w-full sm:w-48">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-violet-500/50 rounded-[8px] cursor-pointer"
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
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('applicant_name')}>
                    <div className="flex items-center space-x-1"><span>Applicant Name</span>{sortBy === 'applicant_name' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Contact & Mobile</th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('trade_applied')}>
                    <div className="flex items-center space-x-1"><span>Trade & Batch</span>{sortBy === 'trade_applied' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Qualification</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Documents Submitted</th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900" onClick={() => toggleSort('status')}>
                    <div className="flex items-center justify-end space-x-1"><span>Pipeline Status</span>{sortBy === 'status' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedAdmissions.length > 0 ? (
                  paginatedAdmissions.map((item) => {
                    const docs = [
                      item.aadhar_submitted && 'Aadhar',
                      item.marksheet_submitted && 'Marksheet',
                      item.photo_submitted && 'Photo',
                      item.tc_submitted && 'TC',
                      item.caste_cert_submitted && 'Caste'
                    ].filter(Boolean)
                    return (
                      <tr key={item.id} className="hover:bg-violet-50/20 group transition-colors duration-150 text-slate-655">
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <div className="font-bold text-slate-800">{item.applicant_name}</div>
                          <div className="text-[10px] text-slate-400">S/o: {item.father_name}</div>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <div className="font-mono text-slate-700">{item.mobile}</div>
                          <div className="text-[10px] text-slate-400">{item.email || '-'}</div>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <div className="font-bold uppercase text-slate-700 text-[10px]">{item.trade_applied}</div>
                          <div className="text-[9px] text-slate-400 font-mono">{item.batch_year}</div>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap font-medium text-slate-600">{item.qualification}</td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          {docs.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {docs.map((doc, i) => (
                                <span key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded-[4px] text-[8px] font-bold uppercase whitespace-nowrap">
                                  {doc}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[10px]">None submitted</span>
                          )}
                        </td>
                        <td className="py-1.5 px-3 text-right whitespace-nowrap">
                          <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] whitespace-nowrap min-w-[110px] text-center ${
                            item.status === 'Admitted'
                              ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                              : item.status === 'Documents Verified'
                              ? 'bg-violet-50 border-violet-200 text-violet-700'
                              : item.status === 'Applied'
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : item.status === 'Rejected'
                              ? 'bg-rose-50 border-rose-200 text-rose-700'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          <button
                            onClick={() => { if(window.confirm('Are you sure you want to delete this admission record?')) onDeleteAdmission(item.id) }}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Record"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No admission enquiries registered.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Footer */}
        {totalItemsCount > 0 && (
          <div className="bg-slate-50 px-6 py-2.5 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none shrink-0">
            <span className="text-xs text-slate-555 font-bold">
              Showing <span className="font-extrabold text-slate-800">{startIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endIndex}</span> of <span className="font-extrabold text-slate-800">{totalItemsCount}</span> records
            </span>
            <div className="flex gap-1.5 items-center">
              <button type="button" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}
                className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 disabled:opacity-40 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button key={page} type="button" onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-[6px] text-xs font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center ${
                    currentPage === page ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white font-black shadow-sm' : 'border border-slate-200 bg-white text-slate-655 hover:bg-slate-50'
                  }`}>
                  {page}
                </button>
              ))}
              <button type="button" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}
                className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 disabled:opacity-40 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-lg w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">

            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Register Admission Applicant</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Register a walk-in lead or submit application paperwork</p>
              </div>
              <button type="button" onClick={handleCloseModal}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-650">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Applicant Name *</label>
                  <input type="text" required value={applicantName} onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Applicant's name" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Father Name *</label>
                  <input type="text" required value={fatherName} onChange={(e) => setFatherName(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Father's name" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Mobile Number *</label>
                  <input type="tel" required value={mobile} onChange={(e) => setMobile(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Mobile no." />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Optional email" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Date of Birth</label>
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Address</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="Full residential address" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Applied Trade *</label>
                  <select value={tradeApplied} onChange={(e) => setTradeApplied(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Electrician">Electrician</option>
                    <option value="Fitter">Fitter</option>
                    <option value="COPA">COPA</option>
                    <option value="Welder">Welder</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Batch Term *</label>
                  <input type="text" required value={batchYear} onChange={(e) => setBatchYear(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Qualification</label>
                  <select value={qualification} onChange={(e) => setQualification(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="8th Passed">8th Passed</option>
                    <option value="10th Passed">10th Passed</option>
                    <option value="12th Passed">12th Passed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Source of Lead</label>
                  <select value={enquirySource} onChange={(e) => setEnquirySource(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Walk-in">Walk-in</option>
                    <option value="Phone">Phone</option>
                    <option value="Online">Online / Website</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block mb-2">Documents Checklist Submitted</span>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                  {[
                    [aadharSubmitted, setAadharSubmitted, 'Aadhar Card Copy'],
                    [marksheetSubmitted, setMarksheetSubmitted, 'Marksheet (8th/10th)'],
                    [photoSubmitted, setPhotoSubmitted, 'Passport Photo (x4)'],
                    [tcSubmitted, setTcSubmitted, 'Transfer Certificate'],
                    [casteCertSubmitted, setCasteCertSubmitted, 'Caste Certificate']
                  ].map(([val, setter, label], idx) => (
                    <label key={idx} className="flex items-center gap-2 cursor-pointer select-none">
                      <input type="checkbox" checked={val} onChange={(e) => setter(e.target.checked)}
                        className="w-3.5 h-3.5 accent-violet-600 cursor-pointer" />
                      <span className="whitespace-nowrap text-[11px]">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Admission Pipeline State</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Enquiry">Enquiry (Lead)</option>
                    <option value="Applied">Applied (Form In)</option>
                    <option value="Documents Verified">Documents Verified</option>
                    <option value="Admitted">Admitted (Finalized)</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Internal Notes</label>
                  <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-violet-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Optional internal remarks" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="px-5 py-2.5 text-xs font-black bg-violet-600 hover:bg-violet-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider hover:scale-[1.02] active:scale-95 duration-150 shadow-md shadow-violet-500/10">
                  {loading ? 'Submitting...' : 'Register Applicant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

