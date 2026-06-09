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

export default function PlacementManager({ placements, students, onAddPlacement, onDeletePlacement }) {
  const [showFormModal, setShowFormModal] = useState(false)
  
  // Form Input States
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobRole, setJobRole] = useState('')
  const [packageOrStipend, setPackageOrStipend] = useState('')
  const [status, setStatus] = useState('Placed') // Placed, Apprenticeship, In-Training
  const [placementDate, setPlacementDate] = useState(new Date().toISOString().split('T')[0])
  
  // Form student search, filtering, and validation states
  const [formBatchFilter, setFormBatchFilter] = useState('')
  const [formTradeFilter, setFormTradeFilter] = useState('')
  const [studentSearchQuery, setStudentSearchQuery] = useState('')
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false)
  const [formError, setFormError] = useState('')

  // Search, Filtering, Sorting and Pagination States
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  const [sortBy, setSortBy] = useState('placement_date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const placementsPerPage = 10

  // Extract unique batches and trades from students list for filtering in the registration form
  const uniqueBatches = Array.from(new Set(students.map(s => s.batch_year).filter(Boolean))).sort()
  
  // Extract unique trades
  const uniqueTrades = Array.from(
    new Map(
      students
        .map(s => s.trade)
        .filter(Boolean)
        .map(t => [t.id, t])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name))

  // Calculate statistics
  const totalRecruited = placements.length
  const totalJobs = placements.filter(p => p.status === 'Placed').length
  const totalApprenticeships = placements.filter(p => p.status === 'Apprenticeship').length

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedStatusFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
    setSelectedStudentId('')
    setCompanyName('')
    setJobRole('')
    setPackageOrStipend('')
    setStatus('Placed')
    setPlacementDate(new Date().toISOString().split('T')[0])
    setFormBatchFilter('')
    setFormTradeFilter('')
    setStudentSearchQuery('')
    setIsStudentDropdownOpen(false)
    setFormError('')
    setShowFormModal(false)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudentId) {
      setFormError('Please select a student from the list.')
      return
    }
    if (!companyName || !jobRole || !packageOrStipend) return
    setFormError('')

    setLoading(true)
    const success = await onAddPlacement({
      student_id: parseInt(selectedStudentId),
      company_name: companyName,
      job_role: jobRole,
      package_or_stipend: packageOrStipend,
      status: status,
      placement_date: placementDate
    })

    if (success) {
      handleCloseModal()
    } else {
      setFormError('Failed to register placement offer. Please try again.')
    }
    setLoading(false)
  }

  // Filter students list in the registration form
  const formFilteredStudents = students.filter(std => {
    // Filter by batch if selected
    if (formBatchFilter && std.batch_year !== formBatchFilter) return false
    // Filter by trade if selected
    if (formTradeFilter && (!std.trade || std.trade.id !== parseInt(formTradeFilter))) return false
    
    // Filter by search query (name or roll number)
    if (studentSearchQuery) {
      const query = studentSearchQuery.toLowerCase()
      const matchesName = std.name.toLowerCase().includes(query)
      const matchesRoll = std.roll_no.toLowerCase().includes(query)
      return matchesName || matchesRoll
    }
    
    return true
  })

  // Filter placements list
  const filteredPlacements = placements.filter(p => {
    if (!p.student) return false

    const matchesStatus = selectedStatusFilter === 'All' || p.status === selectedStatusFilter
    const matchesSearch = 
      p.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.student.roll_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.job_role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.student.batch_year && p.student.batch_year.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.student.trade?.code && p.student.trade.code.toLowerCase().includes(searchQuery.toLowerCase()))

    return matchesStatus && matchesSearch
  })

  // Sort placements list
  const sortedPlacements = [...filteredPlacements].sort((a, b) => {
    let valA, valB

    if (sortBy === 'student_name') {
      valA = (a.student?.name || '').toLowerCase()
      valB = (b.student?.name || '').toLowerCase()
    } else if (sortBy === 'roll_no') {
      valA = (a.student?.roll_no || '').toLowerCase()
      valB = (b.student?.roll_no || '').toLowerCase()
    } else if (sortBy === 'batch') {
      valA = (a.student?.batch_year || '').toLowerCase()
      valB = (b.student?.batch_year || '').toLowerCase()
    } else if (sortBy === 'company_name') {
      valA = (a.company_name || '').toLowerCase()
      valB = (b.company_name || '').toLowerCase()
    } else if (sortBy === 'job_role') {
      valA = (a.job_role || '').toLowerCase()
      valB = (b.job_role || '').toLowerCase()
    } else if (sortBy === 'placement_date') {
      valA = (a.placement_date || '').toLowerCase()
      valB = (b.placement_date || '').toLowerCase()
    } else if (sortBy === 'status') {
      valA = (a.status || '').toLowerCase()
      valB = (b.status || '').toLowerCase()
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  // Pagination Calculations
  const totalPlacementsItems = sortedPlacements.length
  const totalPages = Math.ceil(totalPlacementsItems / placementsPerPage)
  const startIndex = (currentPage - 1) * placementsPerPage
  const endIndex = Math.min(startIndex + placementsPerPage, totalPlacementsItems)
  const paginatedPlacements = sortedPlacements.slice(startIndex, startIndex + placementsPerPage)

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
      
      {/* Unified Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Placement & Apprenticeship Cell</h3>
            <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Track company recruitment drives, apprenticeship contracts, packages, and batches</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowFormModal(true)}
              className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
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
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-blue-700 hover:text-indigo-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Register Recruitment Offer
          </button>
        </div>
      </div>

      {/* Premium Colorful Stats Board with rounded-[12px] curves */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none">
        
        {/* Total Recruited Students */}
        <div className="bg-gradient-to-br from-blue-50/70 via-white to-blue-50/30 border border-blue-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-blue-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-blue-100 text-blue-700 border border-blue-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 4a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h-2zm-5-4H7m5 4H7m3 4H7" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Recruited Students</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{totalRecruited}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Active Recruitment Records</span>
            </div>
          </div>
        </div>

        {/* Full-time Job Placements */}
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Full-time Job Placements</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{totalJobs}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Permanent Employment Offers</span>
            </div>
          </div>
        </div>

        {/* Industry Apprenticeships */}
        <div className="bg-gradient-to-br from-purple-50/70 via-white to-purple-50/30 border border-purple-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-purple-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-purple-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-purple-100 text-purple-700 border border-purple-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479L12 21l-6.83-4.043a12.083 12.083 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Industry Apprenticeships</span>
              <span className="text-2xl font-bold text-purple-900 font-mono leading-tight mt-0.5 block">{totalApprenticeships}</span>
              <span className="text-[9px] text-purple-600/70 font-semibold block mt-1">Vocational Training Contracts</span>
            </div>
          </div>
        </div>

      </div>

      {/* Full-width Placements Table & Controls */}
      <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm flex flex-col justify-between overflow-hidden">
        
        <div>
          {/* Header and Filter Row */}
          <div className="p-5 border-b border-slate-100 space-y-4">
            <div className="flex justify-between items-center w-full md:w-auto">
              <div className="flex items-center gap-2">
                <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Recruitment Registry</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Track company recruitment drives, apprenticeship contracts, packages, and student batch years</p>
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
                Showing {startIndex + 1}-{endIndex} of {totalPlacementsItems} Records
              </div>
            </div>

            {/* Controls */}
            <div className={`${showMobileFilters ? 'flex' : 'hidden'} sm:flex flex-col sm:flex-row gap-3 pt-1 animate-fade-in`}>
              
              {/* Search Input */}
              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Search company, student name, roll no, batch or designation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-850 focus:outline-none focus:border-blue-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Offer Type Dropdown */}
              <div className="w-full sm:w-40">
                <select 
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
                >
                  <option value="All">All Status Types</option>
                  <option value="Placed">Permanent Job</option>
                  <option value="Apprenticeship">Apprenticeship</option>
                  <option value="In-Training">In-Training</option>
                </select>
              </div>

            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('roll_no')}>
                    <div className="flex items-center space-x-1">
                      <span>Roll No</span>
                      {sortBy === 'roll_no' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('student_name')}>
                    <div className="flex items-center space-x-1">
                      <span>Student Name</span>
                      {sortBy === 'student_name' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('batch')}>
                    <div className="flex items-center space-x-1">
                      <span>Student Batch</span>
                      {sortBy === 'batch' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3">Trade</th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('company_name')}>
                    <div className="flex items-center space-x-1">
                      <span>Company Name</span>
                      {sortBy === 'company_name' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('job_role')}>
                    <div className="flex items-center space-x-1">
                      <span>Job Role / Designation</span>
                      {sortBy === 'job_role' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3">Package/Stipend</th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('placement_date')}>
                    <div className="flex items-center space-x-1">
                      <span>Placement Date</span>
                      {sortBy === 'placement_date' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 text-center cursor-pointer hover:text-slate-900" onClick={() => toggleSort('status')}>
                    <div className="flex items-center justify-center space-x-1">
                      <span>Offer Status</span>
                      {sortBy === 'status' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedPlacements.length > 0 ? (
                  paginatedPlacements.map((item) => {
                    if (!item.student) return null
                    
                    return (
                      <tr key={item.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                        
                        {/* Roll No */}
                        <td className="py-1.5 px-3 font-mono font-bold text-slate-500 tracking-tight">{item.student.roll_no}</td>
                        
                        {/* Student Name & Avatar */}
                        <td className="py-1.5 px-3">
                          <div className="flex items-center space-x-2.5">
                            {item.student.profile_photo ? (
                              <img src={item.student.profile_photo} alt={item.student.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 group-hover:scale-105 transition-transform shrink-0" />
                            ) : (
                              <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-250 ${getAvatarBg(item.student.name)}`}>
                                {getInitials(item.student.name)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <span className="font-bold text-slate-800 group-hover:text-blue-755 block whitespace-nowrap">{item.student.name}</span>
                              <span className="text-[9px] text-slate-400 font-mono block">ID: #{item.student.id}</span>
                            </div>
                          </div>
                        </td>

                        {/* Batch Year */}
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <span className="font-semibold text-slate-700 font-mono text-[10px]">
                            {item.student.batch_year || 'N/A'}
                          </span>
                        </td>

                        {/* Trade Course Code Badge */}
                        <td className="py-1.5 px-3">
                          <span className="inline-block bg-slate-50 border border-slate-200 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                            {item.student.trade?.code || 'GEN'}
                          </span>
                        </td>

                        {/* Company Name */}
                        <td className="py-1.5 px-3 font-bold text-slate-800 whitespace-nowrap">
                          {item.company_name}
                        </td>

                        {/* Job Designation */}
                        <td className="py-1.5 px-3 text-slate-505 font-medium whitespace-nowrap">
                          {item.job_role}
                        </td>

                        {/* Package or Stipend info */}
                        <td className="py-1.5 px-3 font-semibold text-slate-700 font-mono text-[10px] whitespace-nowrap">
                          {item.package_or_stipend}
                        </td>

                        {/* Placement Date */}
                        <td className="py-1.5 px-3 font-mono font-bold text-slate-500 whitespace-nowrap">
                          {item.placement_date || 'N/A'}
                        </td>

                        {/* Offer Status Badge */}
                        <td className="py-1.5 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] whitespace-nowrap min-w-[100px] text-center ${
                            item.status === 'Placed'
                              ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                              : item.status === 'Apprenticeship'
                              ? 'bg-violet-50 border-violet-255 text-violet-750'
                              : 'bg-amber-50 border-amber-250 text-amber-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-1.5 px-3 text-right">
                          <button
                            onClick={() => { if(window.confirm('Are you sure you want to delete this placement record?')) onDeletePlacement(item.id) }}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Placement Record"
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
                    <td colSpan="10" className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No recruitment records found matching filters.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

        {/* Pagination Footer */}
        {totalPlacementsItems > 0 && (
          <div className="bg-slate-50 px-6 py-2.5 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none animate-fade-in shrink-0">
            <span className="text-xs text-slate-555 font-bold">
              Showing <span className="font-extrabold text-slate-800">{startIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endIndex}</span> of <span className="font-extrabold text-slate-800">{totalPlacementsItems}</span> records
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

      {/* Register Recruitment Offer Modal Dialog */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-md w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Register Recruitment Offer</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Record a student placement or apprentice offer details</p>
              </div>
              <button 
                type="button"
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-650"
                title="Close"
              >
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Error Message */}
            {formError && (
              <div className="mb-4 text-rose-700 font-bold text-xs bg-rose-50 border border-rose-250 p-3 rounded-[8px] flex items-center gap-2 animate-fade-in select-none">
                <span>⚠️</span>
                <span>{formError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Filter Row: Batch & Department */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Filter By Batch</label>
                  <select
                    value={formBatchFilter}
                    onChange={(e) => {
                      setFormBatchFilter(e.target.value)
                      // Reset search query to show all students matching new filter
                      setStudentSearchQuery('')
                    }}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500/50 text-xs px-3 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                  >
                    <option value="">All Batches</option>
                    {uniqueBatches.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Filter By Trade</label>
                  <select
                    value={formTradeFilter}
                    onChange={(e) => {
                      setFormTradeFilter(e.target.value)
                      setStudentSearchQuery('')
                    }}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500/50 text-xs px-3 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                  >
                    <option value="">All Trades</option>
                    {uniqueTrades.map(t => (
                      <option key={t.id} value={t.id}>{t.code} - {t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Searchable Student Selector Field */}
              <div className="relative">
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Select Student *</label>
                
                {selectedStudentId ? (
                  /* Selected Student Display */
                  (() => {
                    const selectedStudent = students.find(s => s.id === parseInt(selectedStudentId))
                    return (
                      <div className="flex items-center justify-between bg-blue-50/70 border border-blue-200 rounded-[8px] px-3.5 py-2.5 text-xs">
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span className="font-mono font-bold text-blue-700 shrink-0">{selectedStudent?.roll_no}</span>
                          <span className="font-bold text-slate-800 truncate">{selectedStudent?.name}</span>
                          <span className="text-[10px] text-blue-600/80 font-semibold font-mono shrink-0">({selectedStudent?.trade?.code || 'GEN'})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId('')}
                          className="text-slate-400 hover:text-rose-600 p-1 hover:bg-slate-200/50 rounded-full transition cursor-pointer"
                          title="Change Student"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )
                  })()
                ) : (
                  /* Searchable Selector Input */
                  <>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search student by name or roll no..."
                        value={studentSearchQuery}
                        onChange={(e) => {
                          setStudentSearchQuery(e.target.value)
                          setIsStudentDropdownOpen(true)
                        }}
                        onFocus={() => setIsStudentDropdownOpen(true)}
                        className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 pl-9 pr-9 focus:outline-none text-slate-800 rounded-[8px]"
                      />
                      <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      {isStudentDropdownOpen && (
                        <button
                          type="button"
                          onClick={() => setIsStudentDropdownOpen(false)}
                          className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-full transition cursor-pointer"
                          title="Hide suggestions"
                        >
                          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                          </svg>
                        </button>
                      )}
                    </div>

                    {/* Dropdown Options List */}
                    {isStudentDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsStudentDropdownOpen(false)}></div>
                        <div className="absolute left-0 right-0 mt-1.5 max-h-40 overflow-y-auto bg-white border border-slate-200 rounded-[8px] shadow-lg z-20 divide-y divide-slate-100 no-scrollbar">
                          {formFilteredStudents.length > 0 ? (
                            formFilteredStudents.map(std => (
                              <button
                                key={std.id}
                                type="button"
                                onClick={() => {
                                  setSelectedStudentId(std.id.toString())
                                  setStudentSearchQuery('')
                                  setIsStudentDropdownOpen(false)
                                }}
                                className="w-full text-left px-3.5 py-2 hover:bg-blue-50/50 transition flex flex-col cursor-pointer"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-800 text-xs">{std.name}</span>
                                  <span className="font-mono text-[10px] font-bold text-blue-600">{std.roll_no}</span>
                                </div>
                                <div className="flex justify-between items-center text-[9px] text-slate-400 font-semibold mt-0.5">
                                  <span>Trade: {std.trade?.name || 'General'} ({std.trade?.code || 'GEN'})</span>
                                  <span className="font-mono">Batch: {std.batch_year || 'N/A'}</span>
                                </div>
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-3 text-center text-xs font-bold text-slate-400 select-none">
                              No students match current filters.
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Company Name *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="e.g. Maruti Suzuki India Ltd."
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Job Role / Designation *</label>
                <input
                  type="text"
                  required
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-850 rounded-[8px]"
                  placeholder="e.g. Apprentice Electrician"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Package/Stipend *</label>
                  <input
                    type="text"
                    required
                    value={packageOrStipend}
                    onChange={(e) => setPackageOrStipend(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold"
                    placeholder="e.g. Rs. 16,500/m"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Offer Type *</label>
                  <select
                    required
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                  >
                    <option value="Placed">Permanent Job</option>
                    <option value="Apprenticeship">Apprenticeship</option>
                    <option value="In-Training">In-Training</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Placement Date *</label>
                <input
                  type="date"
                  required
                  value={placementDate}
                  onChange={(e) => setPlacementDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider hover:scale-[1.02] active:scale-95 duration-150 shadow-md shadow-blue-500/10"
                >
                  {loading ? 'Registering...' : 'Register Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

