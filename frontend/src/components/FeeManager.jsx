import React, { useState, useEffect } from 'react'

const getInitials = (name) => {
  const cleaned = name.replace(/^(Shri|Smt\.|Prof\.|Dr\.)\s+/i, '')
  return cleaned ? cleaned.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'ST'
}

const getAvatarBg = (name) => {
  const colors = [
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-violet-100 text-violet-700 border-violet-200',
    'bg-amber-100 text-amber-800 border-amber-200',
    'bg-rose-100 text-rose-700 border-rose-200',
    'bg-pink-100 text-pink-700 border-pink-200',
    'bg-cyan-100 text-cyan-750 border-cyan-200'
  ]
  let sum = 0
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i)
  }
  return colors[sum % colors.length]
}

export default function FeeManager({ fees, students, onSaveFees, onDeleteFee }) {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [paidAmount, setPaidAmount] = useState('')
  const [totalAmount, setTotalAmount] = useState('12000') // Standard ITI annual fee
  
  // Search, Filtering, Sorting and Pagination States
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('student_name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const feesPerPage = 10
  
  const [loading, setLoading] = useState(false)

  // Calculate overall stats
  const totalCollected = fees.reduce((sum, item) => sum + parseFloat(item.paid_amount || 0), 0)
  const totalTarget = fees.reduce((sum, item) => sum + parseFloat(item.total_amount || 0), 0)
  const totalOutstanding = totalTarget - totalCollected

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter, sortBy, sortDirection])

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudentId || !paidAmount) return

    setLoading(true)
    const success = await onSaveFees({
      student_id: parseInt(selectedStudentId),
      total_amount: parseFloat(totalAmount),
      paid_amount: parseFloat(paidAmount)
    })

    if (success) {
      setSelectedStudentId('')
      setPaidAmount('')
    }
    setLoading(false)
  }

  // Filter fees list
  const filteredFees = fees.filter(item => {
    if (!item.student) return false
    
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter
    const matchesSearch = 
      item.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student.roll_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.student.trade?.name && item.student.trade.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.student.trade?.code && item.student.trade.code.toLowerCase().includes(searchQuery.toLowerCase()))
      
    return matchesStatus && matchesSearch
  })

  // Sort fees list
  const sortedFees = [...filteredFees].sort((a, b) => {
    let valA, valB

    if (sortBy === 'student_name') {
      valA = (a.student?.name || '').toLowerCase()
      valB = (b.student?.name || '').toLowerCase()
    } else if (sortBy === 'roll_no') {
      valA = (a.student?.roll_no || '').toLowerCase()
      valB = (b.student?.roll_no || '').toLowerCase()
    } else if (sortBy === 'annual_fee') {
      valA = parseFloat(a.total_amount || 0)
      valB = parseFloat(b.total_amount || 0)
    } else if (sortBy === 'paid_amount') {
      valA = parseFloat(a.paid_amount || 0)
      valB = parseFloat(b.paid_amount || 0)
    } else if (sortBy === 'status') {
      valA = (a.status || '').toLowerCase()
      valB = (b.status || '').toLowerCase()
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  // Pagination Calculations
  const totalFeesItems = sortedFees.length
  const totalPages = Math.ceil(totalFeesItems / feesPerPage)
  const startIndex = (currentPage - 1) * feesPerPage
  const endIndex = Math.min(startIndex + feesPerPage, totalFeesItems)
  const paginatedFees = sortedFees.slice(startIndex, startIndex + feesPerPage)

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDirection('asc')
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Premium Colorful Stats Board with rounded-[12px] curves */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none">
        
        {/* Total Fee Target - Blue Course Gradient */}
        <div className="bg-gradient-to-br from-blue-50/70 via-white to-blue-50/30 border border-blue-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-blue-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-blue-100 text-blue-700 border border-blue-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Fee Target</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">₹{totalTarget.toLocaleString('en-IN')}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Expected Annual Collection</span>
            </div>
          </div>
        </div>

        {/* Total Collected - Emerald Green Course Gradient */}
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Collected</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">₹{totalCollected.toLocaleString('en-IN')}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Fees Recorded In Accounts</span>
            </div>
          </div>
        </div>

        {/* Outstanding Balance - Rose/Red Course Gradient */}
        <div className="bg-gradient-to-br from-rose-50/70 via-white to-rose-50/30 border border-rose-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-rose-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-rose-100 text-rose-700 border border-rose-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Outstanding Balance</span>
              <span className="text-2xl font-bold text-rose-900 font-mono leading-tight mt-0.5 block">₹{totalOutstanding.toLocaleString('en-IN')}</span>
              <span className="text-[9px] text-rose-600/70 font-semibold block mt-1">Remaining Balance to Collect</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Fees Table & Controls */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] shadow-sm flex flex-col justify-between overflow-hidden">
          
          <div>
            {/* Header and Filter Row */}
            <div className="p-5 border-b border-slate-100 space-y-4">
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
                  <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Fees Register</h3>
                    <p className="text-[10px] text-slate-405 mt-0.5">Manage student annual tuition accounts and tracking status</p>
                  </div>
                </div>

                {/* Mobile Action Icons */}
                <div className="flex sm:hidden items-center gap-2">
                  <button 
                    onClick={() => setShowMobileActions(!showMobileActions)}
                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </div>

                <div className="hidden sm:block text-[10px] font-bold text-slate-500 font-mono bg-slate-50 border border-slate-150 px-3 py-1.5 rounded-[8px] shrink-0 w-fit">
                  Showing {startIndex + 1}-{endIndex} of {totalFeesItems} Accounts
                </div>
              </div>

              {/* Controls */}
              <div className={`${showMobileActions ? 'flex' : 'hidden'} sm:flex flex-col sm:flex-row gap-3 pt-1 animate-fade-in`}>
                
                {/* Search Input */}
                <div className="relative flex-1">
                  <input 
                    type="text" 
                    placeholder="Search student, roll no or course..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-850 focus:outline-none focus:border-blue-500/50 rounded-[8px] transition duration-150"
                  />
                  <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Status dropdown */}
                <div className="w-full sm:w-40">
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
                  >
                    <option value="All">All Status</option>
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                    <th className="py-2.5 px-4 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('roll_no')}>
                      <div className="flex items-center space-x-1">
                        <span>Roll No</span>
                        {sortBy === 'roll_no' && (sortDirection === 'asc' ? '▲' : '▼')}
                      </div>
                    </th>
                    <th className="py-2.5 px-4 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('student_name')}>
                      <div className="flex items-center space-x-1">
                        <span>Student Name</span>
                        {sortBy === 'student_name' && (sortDirection === 'asc' ? '▲' : '▼')}
                      </div>
                    </th>
                    <th className="py-2.5 px-4">Trade</th>
                    <th className="py-2.5 px-4 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('annual_fee')}>
                      <div className="flex items-center space-x-1">
                        <span>Annual Fee</span>
                        {sortBy === 'annual_fee' && (sortDirection === 'asc' ? '▲' : '▼')}
                      </div>
                    </th>
                    <th className="py-2.5 px-4 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('paid_amount')}>
                      <div className="flex items-center space-x-1">
                        <span>Paid Amount</span>
                        {sortBy === 'paid_amount' && (sortDirection === 'asc' ? '▲' : '▼')}
                      </div>
                    </th>
                    <th className="py-2.5 px-4 text-center cursor-pointer hover:text-slate-900" onClick={() => toggleSort('status')}>
                      <div className="flex items-center justify-center space-x-1">
                        <span>Status</span>
                        {sortBy === 'status' && (sortDirection === 'asc' ? '▲' : '▼')}
                      </div>
                    </th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedFees.length > 0 ? (
                    paginatedFees.map((item) => {
                      if (!item.student) return null
                      
                      return (
                        <tr key={item.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                          
                          {/* Roll No */}
                          <td className="py-1.5 px-4 font-mono font-bold text-slate-500 tracking-tight">{item.student.roll_no}</td>
                          
                          {/* Student Name & Avatar */}
                          <td className="py-1.5 px-4">
                            <div className="flex items-center space-x-3">
                              {item.student.profile_photo ? (
                                <img src={item.student.profile_photo} alt={item.student.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 group-hover:scale-105 transition-transform" />
                              ) : (
                                <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-250 ${getAvatarBg(item.student.name)}`}>
                                  {getInitials(item.student.name)}
                                </div>
                              )}
                              <div>
                                <span className="font-bold text-slate-800 group-hover:text-blue-755 block truncate max-w-[150px]">{item.student.name}</span>
                                <span className="text-[9px] text-slate-400 font-mono">ID: #{item.student.id}</span>
                              </div>
                            </div>
                          </td>

                          {/* Trade Course Badge */}
                          <td className="py-1.5 px-4">
                            <span className="inline-block bg-slate-50 border border-slate-200 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                              {item.student.trade?.code || 'GEN'}
                            </span>
                          </td>

                          {/* Annual Fee */}
                          <td className="py-1.5 px-4 font-mono font-bold text-slate-700">
                            ₹{parseFloat(item.total_amount).toLocaleString('en-IN')}
                          </td>

                          {/* Paid Amount */}
                          <td className="py-1.5 px-4 font-mono font-bold text-slate-700">
                            ₹{parseFloat(item.paid_amount).toLocaleString('en-IN')}
                          </td>

                          {/* Status Badge */}
                          <td className="py-1.5 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] min-w-[68px] text-center ${
                              item.status === 'Paid'
                                ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                                : item.status === 'Partial'
                                ? 'bg-amber-50 border-amber-250 text-amber-800'
                                : 'bg-rose-50 border-rose-250 text-rose-700'
                            }`}>
                              {item.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-1.5 px-4 text-right">
                            <button
                              onClick={() => { if(window.confirm('Are you sure you want to delete this fee record?')) onDeleteFee(item.id) }}
                              className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete Fee Record"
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
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-xs font-bold text-slate-400">No fee accounts found matching filters.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

          {/* Pagination Footer - matching curves */}
          {totalFeesItems > 0 && (
            <div className="bg-slate-50 px-6 py-2.5 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none animate-fade-in shrink-0">
              <span className="text-xs text-slate-555 font-bold">
                Showing <span className="font-extrabold text-slate-800">{startIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endIndex}</span> of <span className="font-extrabold text-slate-800">{totalFeesItems}</span> accounts
              </span>

              <div className="flex gap-1.5 items-center">
                {/* Prev Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                  title="Previous Page"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                {/* Page Numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                  const isActive = currentPage === page
                  return (
                    <button
                      type="button"
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-7 h-7 rounded-[6px] text-xs font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center ${
                        isActive 
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-655 hover:bg-slate-50 hover:text-slate-800'
                      }`}
                    >
                      {page}
                    </button>
                  )
                })}

                {/* Next Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                  title="Next Page"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Record Fee Form Panel with curves and clean select */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-sm h-fit space-y-4">
          
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <span className="w-1 h-3.5 bg-indigo-600 rounded-full"></span>
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Collect Student Fee</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Post or update a fee payment transaction</p>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Select Student Assignment *</label>
              <select
                required
                value={selectedStudentId}
                onChange={(e) => {
                  setSelectedStudentId(e.target.value)
                  // Populate default total fee if exists
                  const existingFee = fees.find(f => f.student_id === parseInt(e.target.value))
                  if (existingFee) {
                    setPaidAmount(existingFee.paid_amount)
                    setTotalAmount(existingFee.total_amount)
                  } else {
                    setPaidAmount('')
                    setTotalAmount('12000')
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-[8px] px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition cursor-pointer"
              >
                <option value="">-- Choose Student --</option>
                {students.map(std => (
                  <option key={std.id} value={std.id}>
                    {std.roll_no} - {std.name} ({std.trade?.code || 'GEN'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Course Annual Fee</label>
                <input
                  type="number"
                  required
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[8px] px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition font-mono font-bold"
                  placeholder="Total Fee"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Paid Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[8px] px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition font-mono font-bold"
                  placeholder="Paid Amount"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-[8px] text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md shadow-blue-500/10 hover:scale-[1.01] active:scale-95 duration-150 disabled:opacity-50"
            >
              {loading ? 'Recording transaction...' : 'Update Fee Account'}
            </button>
          </form>

        </div>

      </div>

    </div>
  )
}

