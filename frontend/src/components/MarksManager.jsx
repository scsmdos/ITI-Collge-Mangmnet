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

export default function MarksManager({ studentsMarks, onSaveMarks }) {
  const [selectedStudent, setSelectedStudent] = useState(null)
  
  // Grade Input States
  const [theoryMarks, setTheoryMarks] = useState('')
  const [theoryMax, setTheoryMax] = useState('100')
  
  const [practicalMarks, setPracticalMarks] = useState('')
  const [practicalMax, setPracticalMax] = useState('250')
  
  const [workshopMarks, setWorkshopMarks] = useState('')
  const [workshopMax, setWorkshopMax] = useState('100')

  // Search, Filter and Sort States
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTradeFilter, setSelectedTradeFilter] = useState('All')
  const [selectedPerformanceFilter, setSelectedPerformanceFilter] = useState('All')
  const [sortBy, setSortBy] = useState('name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Calculations Helper
  const getAverageVal = (marks) => {
    if (!marks || marks.length === 0) return 0
    let obtainedTotal = 0
    let maxTotal = 0
    marks.forEach(m => {
      obtainedTotal += m.marks_obtained
      maxTotal += m.max_marks
    })
    if (maxTotal === 0) return 0
    return (obtainedTotal / maxTotal) * 100
  }

  // Class Statistics Calculations
  const studentsWithAverages = (studentsMarks || []).map(student => {
    const avg = getAverageVal(student.marks)
    return { ...student, averageVal: avg }
  })

  const studentsWithGrades = studentsWithAverages.filter(s => s.marks && s.marks.length > 0)
  const totalGraded = studentsWithGrades.length

  const classAverage = totalGraded > 0 
    ? (studentsWithGrades.reduce((sum, s) => sum + s.averageVal, 0) / totalGraded).toFixed(1)
    : '0.0'

  const passRate = totalGraded > 0
    ? ((studentsWithGrades.filter(s => s.averageVal >= 50.0).length / totalGraded) * 100).toFixed(0)
    : '0'

  const needsAttention = studentsWithGrades.filter(s => s.averageVal < 50.0).length

  let topPerformer = null
  if (totalGraded > 0) {
    topPerformer = studentsWithGrades.reduce((top, s) => s.averageVal > (top?.averageVal || 0) ? s : top, null)
  }

  // Get Unique Trades list for filtering
  const uniqueTrades = Array.from(
    new Set(studentsMarks.map(s => s.trade?.name).filter(Boolean))
  )

  // Live calculation of average during editing
  const getLiveAverage = () => {
    const tObt = parseInt(theoryMarks) || 0
    const tMax = parseInt(theoryMax) || 100
    const pObt = parseInt(practicalMarks) || 0
    const pMax = parseInt(practicalMax) || 250
    const wObt = parseInt(workshopMarks) || 0
    const wMax = parseInt(workshopMax) || 100

    const totalObt = tObt + pObt + wObt
    const totalMax = tMax + pMax + wMax

    if (totalMax === 0) return 0
    return ((totalObt / totalMax) * 100).toFixed(1)
  }

  const handleEditClick = (student) => {
    setSelectedStudent(student)
    setErrorMessage('')
    setSuccessMessage('')
    
    // Map existing marks to inputs
    const theory = student.marks.find(m => m.subject === 'Trade Theory')
    const practical = student.marks.find(m => m.subject === 'Trade Practical')
    const workshop = student.marks.find(m => m.subject === 'Workshop Calculation')

    setTheoryMarks(theory ? theory.marks_obtained.toString() : '0')
    setTheoryMax(theory ? theory.max_marks.toString() : '100')

    setPracticalMarks(practical ? practical.marks_obtained.toString() : '0')
    setPracticalMax(practical ? practical.max_marks.toString() : '250')

    setWorkshopMarks(workshop ? workshop.marks_obtained.toString() : '0')
    setWorkshopMax(workshop ? workshop.max_marks.toString() : '100')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudent) return

    const tMarks = parseInt(theoryMarks) || 0
    const tMax = parseInt(theoryMax) || 100
    const pMarks = parseInt(practicalMarks) || 0
    const pMax = parseInt(practicalMax) || 250
    const wMarks = parseInt(workshopMarks) || 0
    const wMax = parseInt(workshopMax) || 100

    if (tMarks > tMax) {
      setErrorMessage(`Trade Theory marks (${tMarks}) cannot exceed Maximum marks (${tMax}).`)
      return
    }
    if (pMarks > pMax) {
      setErrorMessage(`Trade Practical marks (${pMarks}) cannot exceed Maximum marks (${pMax}).`)
      return
    }
    if (wMarks > wMax) {
      setErrorMessage(`Workshop Calculation marks (${wMarks}) cannot exceed Maximum marks (${wMax}).`)
      return
    }

    setErrorMessage('')
    setSuccessMessage('')
    setIsSaving(true)

    const payload = {
      student_id: selectedStudent.id,
      marks: [
        { subject: 'Trade Theory', marks_obtained: tMarks, max_marks: tMax },
        { subject: 'Trade Practical', marks_obtained: pMarks, max_marks: pMax },
        { subject: 'Workshop Calculation', marks_obtained: wMarks, max_marks: wMax }
      ]
    }

    try {
      const success = await onSaveMarks(payload)
      if (success) {
        setSuccessMessage('Grades updated successfully!')
        setTimeout(() => {
          setSelectedStudent(null)
          setSuccessMessage('')
        }, 1500)
      } else {
        setErrorMessage('Failed to update student grades.')
      }
    } catch (err) {
      setErrorMessage('Error communicating with backend.')
    } finally {
      setIsSaving(false)
    }
  }

  // Filter Logic
  const filteredStudents = studentsWithAverages.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.roll_no.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesTrade = selectedTradeFilter === 'All' || 
                         student.trade?.name === selectedTradeFilter
                         
    let matchesPerformance = true
    if (selectedPerformanceFilter === 'Excellent') {
      matchesPerformance = student.averageVal >= 80.0
    } else if (selectedPerformanceFilter === 'Good') {
      matchesPerformance = student.averageVal >= 60.0 && student.averageVal < 80.0
    } else if (selectedPerformanceFilter === 'Average') {
      matchesPerformance = student.averageVal >= 50.0 && student.averageVal < 60.0
    } else if (selectedPerformanceFilter === 'Needs Attention') {
      matchesPerformance = student.averageVal < 50.0 && student.marks && student.marks.length > 0
    } else if (selectedPerformanceFilter === 'Unassigned') {
      matchesPerformance = !student.marks || student.marks.length === 0
    }

    return matchesSearch && matchesTrade && matchesPerformance
  })

  // Sort Logic
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    let valA, valB
    if (sortBy === 'name') {
      valA = a.name.toLowerCase()
      valB = b.name.toLowerCase()
    } else if (sortBy === 'roll_no') {
      valA = a.roll_no.toLowerCase()
      valB = b.roll_no.toLowerCase()
    } else if (sortBy === 'average') {
      valA = a.averageVal
      valB = b.averageVal
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDirection('asc')
    }
  }

  // Pagination State for Students
  const [currentPage, setCurrentPage] = useState(1)
  const studentsPerPage = 10

  // Reset page to 1 when filters or sort change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedTradeFilter, selectedPerformanceFilter, sortBy, sortDirection])

  // Pagination Calculations
  const totalStudentsItems = sortedStudents.length
  const totalPages = Math.ceil(totalStudentsItems / studentsPerPage)
  const startIndex = (currentPage - 1) * studentsPerPage
  const endIndex = Math.min(startIndex + studentsPerPage, totalStudentsItems)
  const paginatedStudents = sortedStudents.slice(startIndex, startIndex + studentsPerPage)

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Premium Stats Board with matching curves (rounded-[12px]) and vibrant course-themed gradients */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 select-none">
        
        {/* Class Average - Blue Course Gradient */}
        <div className="bg-gradient-to-br from-blue-50/70 via-white to-blue-50/30 border border-blue-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-blue-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-blue-100 text-blue-700 border border-blue-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Class Average</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{classAverage}%</span>
            </div>
          </div>
        </div>

        {/* Pass Rate - Emerald Green Course Gradient */}
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Pass Rate (≥50%)</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{passRate}%</span>
            </div>
          </div>
        </div>

        {/* Top Performer - Purple Course Gradient */}
        <div className="bg-gradient-to-br from-purple-50/70 via-white to-purple-50/30 border border-purple-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-purple-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-purple-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-purple-100 text-purple-700 border border-purple-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 009 11.571V11a4 4 0 00-8 0v.571c0 1.925.354 3.772.992 5.479m7.3 2.451a11.979 11.979 0 01-2.23-2.456m8-11a3 3 0 11-6 0 3 3 0 016 0zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Top Performer</span>
              <span className="text-xs font-black text-purple-900 truncate block uppercase tracking-wide mt-0.5 leading-tight">{topPerformer ? topPerformer.name : 'N/A'}</span>
              {topPerformer && <span className="text-[9px] text-purple-650 font-semibold font-mono block mt-0.5">{topPerformer.averageVal.toFixed(1)}% Avg</span>}
            </div>
          </div>
        </div>

        {/* Needs Support - Rose/Red Course Gradient */}
        <div className="bg-gradient-to-br from-rose-50/70 via-white to-rose-50/30 border border-rose-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-rose-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-rose-100 text-rose-700 border border-rose-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Needs Attention</span>
              <span className="text-2xl font-bold text-rose-900 font-mono leading-tight mt-0.5 block">{needsAttention}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Grade Book Directory & Controls with matching curves */}
      <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm overflow-hidden">
        
        {/* Header and Controls */}
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-2">
              <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Student Gradebook Registry</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Record and track academic score performance cards across trades.</p>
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
              Showing {sortedStudents.length} of {studentsMarks.length} Students
            </div>
          </div>

          {/* Filtering Controls Row */}
          <div className={`${showMobileFilters ? 'grid' : 'hidden'} sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 animate-fade-in`}>
            
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name or roll no..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2.5 pl-9 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[8px] transition duration-150"
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Trade Filter */}
            <div>
              <select
                value={selectedTradeFilter}
                onChange={(e) => setSelectedTradeFilter(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
              >
                <option value="All">All Trades</option>
                {uniqueTrades.map((tradeName, idx) => (
                  <option key={idx} value={tradeName}>{tradeName}</option>
                ))}
              </select>
            </div>

            {/* Performance Filter */}
            <div>
              <select
                value={selectedPerformanceFilter}
                onChange={(e) => setSelectedPerformanceFilter(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
              >
                <option value="All">All Performance Levels</option>
                <option value="Excellent">Excellent (≥ 80%)</option>
                <option value="Good">Good (60% - 79%)</option>
                <option value="Average">Average (50% - 59%)</option>
                <option value="Needs Attention">Needs Attention (&lt; 50%)</option>
                <option value="Unassigned">Not Graded Yet</option>
              </select>
            </div>

            {/* Sorting Select */}
            <div className="flex space-x-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
              >
                <option value="name">Sort by Name</option>
                <option value="roll_no">Sort by Roll No</option>
                <option value="average">Sort by Avg Score</option>
              </select>
              <button
                onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                className="px-3 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-[8px] cursor-pointer transition duration-150"
                title="Toggle Sort Direction"
              >
                {sortDirection === 'asc' ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                  </svg>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                <th className="py-2.5 px-6 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('roll_no')}>
                  <div className="flex items-center space-x-1">
                    <span>Roll No</span>
                    {sortBy === 'roll_no' && (sortDirection === 'asc' ? '▲' : '▼')}
                  </div>
                </th>
                <th className="py-2.5 px-6 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('name')}>
                  <div className="flex items-center space-x-1">
                    <span>Student Name</span>
                    {sortBy === 'name' && (sortDirection === 'asc' ? '▲' : '▼')}
                  </div>
                </th>
                <th className="py-2.5 px-6 font-black">Trade Course</th>
                <th className="py-2.5 px-6 font-black text-slate-500">Trade Theory</th>
                <th className="py-2.5 px-6 font-black text-slate-500">Trade Practical</th>
                <th className="py-2.5 px-6 font-black text-slate-500">Workshop Calc</th>
                <th className="py-2.5 px-6 text-center cursor-pointer hover:text-slate-900 font-black" onClick={() => toggleSort('average')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>Avg Score</span>
                    {sortBy === 'average' && (sortDirection === 'asc' ? '▲' : '▼')}
                  </div>
                </th>
                <th className="py-2.5 px-6 text-right font-black">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((student) => {
                  const theory = student.marks.find(m => m.subject === 'Trade Theory')
                  const practical = student.marks.find(m => m.subject === 'Trade Practical')
                  const workshop = student.marks.find(m => m.subject === 'Workshop Calculation')
                  
                  const scoreAvg = student.averageVal
                  const isGraded = student.marks && student.marks.length > 0

                  // Styling based on score average
                  let scoreBadgeClass = 'bg-slate-50 text-slate-400 border-slate-100'
                  if (isGraded) {
                    if (scoreAvg >= 80.0) {
                      scoreBadgeClass = 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                    } else if (scoreAvg >= 60.0) {
                      scoreBadgeClass = 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    } else if (scoreAvg >= 50.0) {
                      scoreBadgeClass = 'bg-amber-50 border-amber-200 text-amber-800'
                    } else {
                      scoreBadgeClass = 'bg-rose-50 border-rose-200 text-rose-700 font-bold'
                    }
                  }

                  return (
                    <tr key={student.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                      
                      {/* Roll No */}
                      <td className="py-1.5 px-6 font-mono font-bold text-slate-500 tracking-tight">{student.roll_no}</td>
                      
                      {/* Student Name */}
                      <td className="py-1.5 px-6">
                        <div className="flex items-center space-x-3">
                          {student.profile_photo ? (
                            <img src={student.profile_photo} alt={student.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 group-hover:scale-105 transition-transform" />
                          ) : (
                            <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-250 ${getAvatarBg(student.name)}`}>
                              {getInitials(student.name)}
                            </div>
                          )}
                          <div>
                            <span className="font-bold text-slate-800 group-hover:text-blue-755 block truncate max-w-[180px]">{student.name}</span>
                            <span className="text-[9px] text-slate-400 font-mono">ID: #{student.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Trade Course */}
                      <td className="py-1.5 px-6">
                        <span className="inline-block bg-slate-50 border border-slate-200 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                          {student.trade?.code || 'N/A'}
                        </span>
                      </td>
                      
                      {/* Trade Theory */}
                      <td className="py-1.5 px-6 font-mono text-[11px]">
                        {theory ? (
                          <div className="flex items-center space-x-1">
                            <span className="font-bold text-slate-700">{theory.marks_obtained}</span>
                            <span className="text-slate-300">/</span>
                            <span className="text-slate-400">{theory.max_marks}</span>
                          </div>
                        ) : (
                          <span className="text-slate-350 font-bold">--</span>
                        )}
                      </td>

                      {/* Trade Practical */}
                      <td className="py-1.5 px-6 font-mono text-[11px]">
                        {practical ? (
                          <div className="flex items-center space-x-1">
                            <span className="font-bold text-slate-700">{practical.marks_obtained}</span>
                            <span className="text-slate-300">/</span>
                            <span className="text-slate-400">{practical.max_marks}</span>
                          </div>
                        ) : (
                          <span className="text-slate-350 font-bold">--</span>
                        )}
                      </td>

                      {/* Workshop Calc */}
                      <td className="py-1.5 px-6 font-mono text-[11px]">
                        {workshop ? (
                          <div className="flex items-center space-x-1">
                            <span className="font-bold text-slate-700">{workshop.marks_obtained}</span>
                            <span className="text-slate-300">/</span>
                            <span className="text-slate-400">{workshop.max_marks}</span>
                          </div>
                        ) : (
                          <span className="text-slate-350 font-bold">--</span>
                        )}
                      </td>
                      
                      {/* Avg Score */}
                      <td className="py-1.5 px-6 text-center">
                        <span className={`inline-block px-2.5 py-0.75 text-[10px] font-mono border rounded-[10px] min-w-[68px] text-center ${scoreBadgeClass}`}>
                          {isGraded ? `${scoreAvg.toFixed(1)}%` : 'No Data'}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-1.5 px-6 text-right">
                        <button
                          onClick={() => handleEditClick(student)}
                          className="px-3 py-1.5 border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-[10px] font-bold uppercase tracking-wider text-slate-650 hover:text-blue-700 rounded-[6px] bg-white cursor-pointer shadow-3xs transition hover:scale-105 active:scale-95"
                        >
                          Modify Grades
                        </button>
                      </td>

                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs font-bold text-slate-400">No students found matching filters.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalStudentsItems > 0 && (
          <div className="bg-slate-50 px-6 py-2 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none animate-fade-in">
            <span className="text-xs text-slate-555 font-bold">
              Showing <span className="font-extrabold text-slate-800">{startIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endIndex}</span> of <span className="font-extrabold text-slate-800">{totalStudentsItems}</span> students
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

      {/* Editing Grades Modal / Backdrop with matching curves */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-2xl w-full p-6 relative overflow-hidden animate-zoom-in my-auto max-h-[85vh] flex flex-col overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3.5 border-b border-slate-100 mb-6 shrink-0">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Editing Grades Registry</span>
                <span className="text-sm font-black text-slate-800 uppercase tracking-wide mt-0.5 block">{selectedStudent.name}</span>
                <span className="text-[10px] text-slate-405 font-mono block mt-1">Roll Number: {selectedStudent.roll_no} | Trade: {selectedStudent.trade?.name || 'N/A'}</span>
              </div>
              <button 
                onClick={() => setSelectedStudent(null)} 
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
                title="Close"
              >
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="space-y-6 flex-1">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                
                {/* Trade Theory */}
                <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-[10px] space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 bg-blue-50 text-blue-600 border border-blue-200/50 rounded-[6px]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <span className="text-xs font-black text-slate-700 uppercase tracking-wide">Trade Theory</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Obtained</label>
                      <input
                        type="number"
                        value={theoryMarks}
                        onChange={(e) => setTheoryMarks(e.target.value)}
                        min="0"
                        className="w-full bg-white border border-slate-200 text-xs px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 rounded-[8px] font-mono font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Max Marks</label>
                      <input
                        type="number"
                        value={theoryMax}
                        onChange={(e) => setTheoryMax(e.target.value)}
                        min="1"
                        className="w-full bg-white border border-slate-200 text-xs px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 rounded-[8px] font-mono font-bold"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Trade Practical */}
                <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-[10px] space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 bg-purple-50 text-purple-600 border border-purple-200/50 rounded-[6px]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <span className="text-xs font-black text-slate-700 uppercase tracking-wide">Trade Practical</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Obtained</label>
                      <input
                        type="number"
                        value={practicalMarks}
                        onChange={(e) => setPracticalMarks(e.target.value)}
                        min="0"
                        className="w-full bg-white border border-slate-200 text-xs px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 rounded-[8px] font-mono font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Max Marks</label>
                      <input
                        type="number"
                        value={practicalMax}
                        onChange={(e) => setPracticalMax(e.target.value)}
                        min="1"
                        className="w-full bg-white border border-slate-200 text-xs px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 rounded-[8px] font-mono font-bold"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Workshop Calculation */}
                <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-[10px] space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 bg-amber-50 text-amber-600 border border-amber-200/50 rounded-[6px]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 7h-3a2 2 0 00-2 2v9a2 2 0 002 2h9a2 2 0 002-2v-3m-9.793-1.793a1 1 0 010-1.414l7-7a1 1 0 011.414 1.414l-7 7a1 1 0 01-1.414 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 17h.01" />
                      </svg>
                    </div>
                    <span className="text-xs font-black text-slate-700 uppercase tracking-wide">Workshop Calc</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Obtained</label>
                      <input
                        type="number"
                        value={workshopMarks}
                        onChange={(e) => setWorkshopMarks(e.target.value)}
                        min="0"
                        className="w-full bg-white border border-slate-200 text-xs px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 rounded-[8px] font-mono font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Max Marks</label>
                      <input
                        type="number"
                        value={workshopMax}
                        onChange={(e) => setWorkshopMax(e.target.value)}
                        min="1"
                        className="w-full bg-white border border-slate-200 text-xs px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 rounded-[8px] font-mono font-bold"
                        required
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Live Preview Average Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-[10px] p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wide block">Projected Grade Preview</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Live average updates automatically based on inputs above.</p>
                </div>
                <div className="flex items-center space-x-3 select-none">
                  <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">Projected Average:</span>
                  <span className={`px-2.5 py-0.75 text-[10px] font-mono font-bold border rounded-[10px] ${
                    parseFloat(getLiveAverage()) >= 80.0
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : parseFloat(getLiveAverage()) >= 50.0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse'
                  }`}>
                    {getLiveAverage()}%
                  </span>
                </div>
              </div>

              {/* Status and Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-slate-100 shrink-0">
                <div className="min-h-[16px]">
                  {errorMessage && <p className="text-rose-600 text-xs font-semibold font-mono">⚠️ {errorMessage}</p>}
                  {successMessage && <p className="text-emerald-600 text-xs font-semibold font-mono">🚀 {successMessage}</p>}
                </div>
                <div className="flex items-center space-x-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(null)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-550 hover:text-slate-700 text-xs font-bold uppercase tracking-wider rounded-[8px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 text-xs font-black uppercase tracking-wider rounded-[8px] cursor-pointer shadow-md shadow-blue-500/10 hover:scale-[1.02] active:scale-95 transition-all duration-150"
                  >
                    {isSaving ? 'Saving...' : 'Save Performance Report'}
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

