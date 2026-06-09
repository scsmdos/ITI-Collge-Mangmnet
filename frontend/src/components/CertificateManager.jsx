import React, { useState, useEffect } from 'react'

export default function CertificateManager({ certificates, onAddCertificate, onDeleteCertificate }) {
  const [showFormModal, setShowFormModal] = useState(false)
  const [studentName, setStudentName] = useState('')
  const [rollNo, setRollNo] = useState('')
  const [trade, setTrade] = useState('Electrician')
  const [batchYear, setBatchYear] = useState('2024-2026')
  const [fatherName, setFatherName] = useState('')
  const [certificateType, setCertificateType] = useState('Bonafide Certificate')
  const [purpose, setPurpose] = useState('')
  const [status, setStatus] = useState('Requested')
  const [requestedDate, setRequestedDate] = useState(new Date().toISOString().split('T')[0])
  const [issuedDate, setIssuedDate] = useState('')
  const [issuedBy, setIssuedBy] = useState('Principal Office')
  const [certificateNo, setCertificateNo] = useState('')
  const [feeCharged, setFeeCharged] = useState('50')
  const [remarks, setRemarks] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  const [sortBy, setSortBy] = useState('request_date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Stats
  const totalRequested = certificates.length
  const totalPending = certificates.filter(item => ['Requested', 'Under Process'].includes(item.status)).length
  const totalIssued = certificates.filter(item => item.status === 'Issued').length

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, typeFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
    setStudentName('')
    setRollNo('')
    setTrade('Electrician')
    setBatchYear('2024-2026')
    setFatherName('')
    setCertificateType('Bonafide Certificate')
    setPurpose('')
    setStatus('Requested')
    setRequestedDate(new Date().toISOString().split('T')[0])
    setIssuedDate('')
    setCertificateNo('')
    setFeeCharged('50')
    setRemarks('')
    setShowFormModal(false)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!studentName || !rollNo || !certificateType) return
    setLoading(true)
    const success = await onAddCertificate({
      student_name: studentName,
      roll_no: rollNo,
      trade,
      batch_year: batchYear,
      father_name: fatherName || null,
      certificate_type: certificateType,
      purpose: purpose || null,
      status,
      requested_date: requestedDate,
      issued_date: status === 'Issued' ? (issuedDate || new Date().toISOString().split('T')[0]) : null,
      issued_by: status === 'Issued' ? issuedBy : null,
      certificate_no: ['Ready', 'Issued'].includes(status) ? (certificateNo || `ITI/CERT/${Date.now().toString().slice(-6)}`) : null,
      fee_charged: parseFloat(feeCharged || 0),
      remarks: remarks || null
    })
    if (success) handleCloseModal()
    setLoading(false)
  }

  const filteredCertificates = certificates.filter(item => {
    const matchesType = typeFilter === 'All' || item.certificate_type === typeFilter
    const matchesSearch =
      item.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.roll_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.trade.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.certificate_no && item.certificate_no.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesType && matchesSearch
  })

  const sortedCertificates = [...filteredCertificates].sort((a, b) => {
    let valA, valB
    if (sortBy === 'student_name') { valA = (a.student_name || '').toLowerCase(); valB = (b.student_name || '').toLowerCase() }
    else if (sortBy === 'roll_no') { valA = (a.roll_no || '').toLowerCase(); valB = (b.roll_no || '').toLowerCase() }
    else if (sortBy === 'certificate_type') { valA = (a.certificate_type || '').toLowerCase(); valB = (b.certificate_type || '').toLowerCase() }
    else if (sortBy === 'status') { valA = (a.status || '').toLowerCase(); valB = (b.status || '').toLowerCase() }
    else if (sortBy === 'fee_charged') { valA = parseFloat(a.fee_charged || 0); valB = parseFloat(b.fee_charged || 0) }
    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const totalItemsCount = sortedCertificates.length
  const totalPages = Math.ceil(totalItemsCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItemsCount)
  const paginatedCertificates = sortedCertificates.slice(startIndex, startIndex + itemsPerPage)

  const toggleSort = (field) => {
    if (sortBy === field) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDirection('asc') }
  }

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-cyan-600 to-sky-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Documents & Certificate Desk</h3>
            <p className="text-[10px] text-cyan-100 font-bold opacity-85 mt-0.5">Process Bonafide, Character, TC, and NCVT certificate requests; track serial numbers and issue dates</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowFormModal(true)}
              className="w-8 h-8 rounded-full bg-white text-cyan-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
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
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-cyan-700 hover:text-sky-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Process New Request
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Cert Requests</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{totalRequested}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Sum of all document petitions</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/70 via-white to-amber-50/30 border border-amber-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-amber-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-amber-100 text-amber-800 border border-amber-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Pending / In-Process</span>
              <span className="text-2xl font-bold text-amber-900 font-mono leading-tight mt-0.5 block">{totalPending}</span>
              <span className="text-[9px] text-amber-600/70 font-semibold block mt-1">Documents under preparation</span>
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
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Issued Certificates</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{totalIssued}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Documents signed and handed over</span>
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
                <span className="w-1 h-3.5 bg-cyan-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Official Document Registry</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Generate Bonafide, Character, and Transfer certificates; track NCVT marksheets and serial numbers</p>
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
                  placeholder="Search student name, roll number, certificate no..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-855 focus:outline-none focus:border-cyan-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="w-full sm:w-52">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-cyan-500/50 rounded-[8px] cursor-pointer"
                >
                  <option value="All">All Certificate Types</option>
                  <option value="Bonafide Certificate">Bonafide Certificate</option>
                  <option value="Character Certificate">Character Certificate</option>
                  <option value="TC (Transfer Certificate)">TC (Transfer Cert)</option>
                  <option value="Marksheet Copy">Marksheet Copy</option>
                  <option value="NCVT Certificate">NCVT Certificate</option>
                  <option value="SCVT Certificate">SCVT Certificate</option>
                  <option value="Course Completion Certificate">Course Completion</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('roll_no')}>
                    <div className="flex items-center space-x-1"><span>Student Roll & Name</span>{sortBy === 'roll_no' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Trade & Batch</th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('certificate_type')}>
                    <div className="flex items-center space-x-1"><span>Certificate Type & Purpose</span>{sortBy === 'certificate_type' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('fee_charged')}>
                    <div className="flex items-center space-x-1"><span>Fee Charged</span>{sortBy === 'fee_charged' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Dates Tracking</th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900" onClick={() => toggleSort('status')}>
                    <div className="flex items-center justify-end space-x-1"><span>Status</span>{sortBy === 'status' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedCertificates.length > 0 ? (
                  paginatedCertificates.map((item) => (
                    <tr key={item.id} className="hover:bg-cyan-50/20 group transition-colors duration-150 text-slate-655">
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        <div className="font-mono text-[10px] font-bold text-slate-400">{item.roll_no}</div>
                        <div className="font-bold text-slate-800">{item.student_name}</div>
                      </td>
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        <div className="font-medium text-slate-700">{item.trade}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{item.batch_year}</div>
                      </td>
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{item.certificate_type}</div>
                        <div className="text-[10px] text-slate-400 max-w-[180px] truncate">{item.purpose || 'General Purpose'}</div>
                        {item.certificate_no && (
                          <div className="text-[9px] font-bold font-mono text-cyan-600 mt-0.5">#{item.certificate_no}</div>
                        )}
                      </td>
                      <td className="py-1.5 px-3 font-bold font-mono text-slate-700 whitespace-nowrap">₹{parseFloat(item.fee_charged).toLocaleString('en-IN')}</td>
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        <div className="text-[10px]">
                          <div>Req: <span className="font-bold text-slate-600">{item.requested_date}</span></div>
                          {item.issued_date && (
                            <div className="text-slate-400 font-medium">Issued: {item.issued_date} (By {item.issued_by})</div>
                          )}
                        </div>
                      </td>
                      <td className="py-1.5 px-3 text-right whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] whitespace-nowrap min-w-[96px] text-center ${
                          item.status === 'Issued'
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                            : item.status === 'Ready'
                            ? 'bg-amber-50 border-amber-250 text-amber-805'
                            : item.status === 'Under Process'
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-1.5 px-3 text-right">
                        <button
                          onClick={() => { if(window.confirm('Are you sure you want to delete this certificate request?')) onDeleteCertificate(item.id) }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Record"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No certificate requests found.</span>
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
                    currentPage === page ? 'bg-gradient-to-r from-cyan-600 to-sky-600 text-white font-black shadow-sm' : 'border border-slate-200 bg-white text-slate-655 hover:bg-slate-50'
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
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-md w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">

            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Process Certificate Request</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Post a new request or update ready certificates details</p>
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
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Student Full Name *</label>
                  <input type="text" required value={studentName} onChange={(e) => setStudentName(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Student's name" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Roll Number *</label>
                  <input type="text" required value={rollNo} onChange={(e) => setRollNo(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. ITI24E01" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade Branch</label>
                  <select value={trade} onChange={(e) => setTrade(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Electrician">Electrician</option>
                    <option value="Fitter">Fitter</option>
                    <option value="COPA">COPA</option>
                    <option value="Welder">Welder</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Batch Year *</label>
                  <input type="text" required value={batchYear} onChange={(e) => setBatchYear(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Father Name</label>
                  <input type="text" value={fatherName} onChange={(e) => setFatherName(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Father's name" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Certificate Type *</label>
                  <select value={certificateType} onChange={(e) => setCertificateType(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Bonafide Certificate">Bonafide Certificate</option>
                    <option value="Character Certificate">Character Certificate</option>
                    <option value="TC (Transfer Certificate)">TC (Transfer Certificate)</option>
                    <option value="Marksheet Copy">Marksheet Copy</option>
                    <option value="NCVT Certificate">NCVT Certificate</option>
                    <option value="SCVT Certificate">SCVT Certificate</option>
                    <option value="Course Completion Certificate">Course Completion Certificate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Purpose of Request</label>
                  <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. Scholarship" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Fee Charged (₹) *</label>
                  <input type="number" required value={feeCharged} onChange={(e) => setFeeCharged(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Requested Date *</label>
                  <input type="date" required value={requestedDate} onChange={(e) => setRequestedDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Workflow Status *</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Requested">Requested</option>
                    <option value="Under Process">Under Process</option>
                    <option value="Ready">Ready (Prepared)</option>
                    <option value="Issued">Issued (Handed Over)</option>
                  </select>
                </div>
              </div>

              {['Ready', 'Issued'].includes(status) && (
                <div className="space-y-4 border-l-2 border-amber-500 pl-3 py-1 bg-amber-50/20 rounded-[4px] animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Certificate Serial Number *</label>
                    <input type="text" required value={certificateNo} onChange={(e) => setCertificateNo(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-amber-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                      placeholder="e.g. ITI/2026/BON/042" />
                  </div>
                  {status === 'Issued' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Issued By *</label>
                        <input type="text" required value={issuedBy} onChange={(e) => setIssuedBy(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-amber-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Handover Date *</label>
                        <input type="date" required value={issuedDate} onChange={(e) => setIssuedDate(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-amber-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Remarks / Notes</label>
                <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-cyan-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="Optional Remarks" />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="px-5 py-2.5 text-xs font-black bg-cyan-600 hover:bg-cyan-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider hover:scale-[1.02] active:scale-95 duration-150 shadow-md shadow-cyan-500/10">
                  {loading ? 'Processing...' : 'Save Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

