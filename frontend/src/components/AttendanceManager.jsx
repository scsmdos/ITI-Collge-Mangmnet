import React, { useState, useEffect } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

// Utility: get initials from student name
const getInitials = (name) => {
  const cleaned = name.replace(/^(Shri|Smt\.|Prof\.|Dr\.)\s+/i, '')
  return cleaned ? cleaned.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'IN'
}

// Utility: get initials bg class
const getAvatarBg = (name) => {
  const colors = [
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-violet-100 text-violet-700 border-violet-200',
    'bg-amber-100 text-amber-850 border-amber-200',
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

export default function AttendanceManager({ trades = [], apiFetch }) {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState('daily')

  // Daily States
  const [selectedTrade, setSelectedTrade] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [rollSheet, setRollSheet] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Daily Filter & Search
  const [dailySearchQuery, setDailySearchQuery] = useState('')
  const [dailyStatusFilter, setDailyStatusFilter] = useState('All') // 'All', 'Present', 'Absent', 'Leave', 'Unmarked'

  // Daily Selection States (Bulk Actions)
  const [selectedStudentIds, setSelectedStudentIds] = useState([])

  // Monthly Report States
  const [monthlyTrade, setMonthlyTrade] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear())
  const [monthlyReport, setMonthlyReport] = useState([])
  const [isMonthlyLoading, setIsMonthlyLoading] = useState(false)
  const [monthlyError, setMonthlyError] = useState('')
  const [monthlySearchQuery, setMonthlySearchQuery] = useState('')
  const [monthlySubTab, setMonthlySubTab] = useState('calendar') // 'calendar' or 'summary'

  // Detailed Modal State
  const [selectedStudentReport, setSelectedStudentReport] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [modalMonth, setModalMonth] = useState(() => new Date().getMonth() + 1)
  const [modalYear, setModalYear] = useState(() => new Date().getFullYear())
  const [modalStudentId, setModalStudentId] = useState(null)
  const [modalTradeId, setModalTradeId] = useState(null)

  // Daily & Monthly Pagination States
  const [currentDailyPage, setCurrentDailyPage] = useState(1)
  const dailyItemsPerPage = 10
  const [currentMonthlyPage, setCurrentMonthlyPage] = useState(1)
  const monthlyItemsPerPage = 15

  // Auto-select first trade when trades are loaded
  useEffect(() => {
    if (trades && trades.length > 0) {
      if (!selectedTrade) setSelectedTrade(trades[0].id.toString())
      if (!monthlyTrade) setMonthlyTrade(trades[0].id.toString())
    }
  }, [trades])

  // Fetch student roll sheet (Daily)
  const fetchRollSheet = async () => {
    if (!selectedTrade || !selectedDate) return
    setIsLoading(true)
    setSaveSuccess('')
    setSaveError('')
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/iti/attendance?trade_id=${selectedTrade}&date=${selectedDate}`)
      const data = await res.json()
      if (data.success) {
        setRollSheet(data.sheet || [])
      } else {
        throw new Error(data.error || 'Failed to fetch roll sheet')
      }
    } catch (err) {
      setSaveError(err.message || 'Error fetching attendance sheet.')
      setRollSheet([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRollSheet()
    setSelectedStudentIds([]) // Reset checkboxes when trade or date changes
    setCurrentDailyPage(1)
  }, [selectedTrade, selectedDate])

  useEffect(() => {
    setCurrentDailyPage(1)
  }, [dailySearchQuery, dailyStatusFilter])

  // Fetch Monthly Report
  const fetchMonthlyReport = async () => {
    if (!monthlyTrade || !selectedMonth || !selectedYear) return
    setIsMonthlyLoading(true)
    setMonthlyError('')
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/iti/attendance/monthly?trade_id=${monthlyTrade}&month=${selectedMonth}&year=${selectedYear}`)
      const data = await res.json()
      if (data.success) {
        setMonthlyReport(data.report || [])
      } else {
        throw new Error(data.error || 'Failed to fetch monthly report')
      }
    } catch (err) {
      setMonthlyError(err.message || 'Error fetching monthly report.')
      setMonthlyReport([])
    } finally {
      setIsMonthlyLoading(false)
    }
  }

  useEffect(() => {
    fetchMonthlyReport()
  }, [monthlyTrade, selectedMonth, selectedYear])

  useEffect(() => {
    setCurrentMonthlyPage(1)
  }, [monthlyTrade, selectedMonth, selectedYear, monthlySearchQuery])

  // Handle Radio Button Click
  const handleStatusChange = (studentId, status) => {
    setRollSheet(prev => 
      prev.map(row => row.student_id === studentId ? { ...row, status } : row)
    )
  }

  // Handle Remarks Change
  const handleRemarksChange = (studentId, remarks) => {
    setRollSheet(prev =>
      prev.map(row => row.student_id === studentId ? { ...row, remarks } : row)
    )
  }

  // Handle Mark All
  const handleMarkAll = (status) => {
    setRollSheet(prev => prev.map(row => ({ ...row, status })))
  }

  // Handle Save Attendance
  const handleSaveAttendance = async () => {
    const hasUnmarked = rollSheet.some(row => row.status === 'Unmarked' || !row.status)
    if (hasUnmarked) {
      setSaveError('Please mark attendance for all students before saving.')
      return
    }

    setSaveError('')
    setSaveSuccess('')
    setIsSaving(true)

    const records = rollSheet.map(row => ({
      student_id: row.student_id,
      status: row.status,
      remarks: row.remarks || null
    }))

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/iti/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: selectedDate,
          records
        })
      })

      const data = await res.json()
      if (data.success) {
        setSaveSuccess('Daily attendance register saved successfully!')
        fetchRollSheet()
      } else {
        throw new Error(data.error || 'Failed to save attendance.')
      }
    } catch (err) {
      setSaveError(err.message || 'Error saving attendance sheet.')
    } finally {
      setIsSaving(false)
    }
  }

  // Bulk Marker Actions
  const handleBulkMark = (status) => {
    if (selectedStudentIds.length === 0) return
    setRollSheet(prev =>
      prev.map(row =>
        selectedStudentIds.includes(row.student_id) ? { ...row, status } : row
      )
    )
    setSelectedStudentIds([]) // Reset selections after applying action
  }

  // Toggle selection for a single student
  const handleToggleSelect = (studentId) => {
    setSelectedStudentIds(prev => 
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  // Toggle select all visible students
  const handleToggleSelectAll = (visibleStudents) => {
    const visibleIds = visibleStudents.map(s => s.student_id)
    const allSelected = visibleIds.every(id => selectedStudentIds.includes(id))

    if (allSelected) {
      setSelectedStudentIds(prev => prev.filter(id => !visibleIds.includes(id)))
    } else {
      setSelectedStudentIds(prev => [...new Set([...prev, ...visibleIds])])
    }
  }

  // Daily Statistics Calculations
  const totalDailyStudents = rollSheet.length
  const dailyPresentCount = rollSheet.filter(s => s.status === 'Present').length
  const dailyAbsentCount = rollSheet.filter(s => s.status === 'Absent').length
  const dailyLeaveCount = rollSheet.filter(s => s.status === 'Leave').length

  const presentPercentage = totalDailyStudents > 0 ? Math.round((dailyPresentCount / totalDailyStudents) * 100) : 0
  const absentPercentage = totalDailyStudents > 0 ? Math.round((dailyAbsentCount / totalDailyStudents) * 100) : 0
  const leavePercentage = totalDailyStudents > 0 ? Math.round((dailyLeaveCount / totalDailyStudents) * 100) : 0

  // Filter daily roll sheet based on query and status filter
  const filteredRollSheet = rollSheet.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(dailySearchQuery.toLowerCase()) || 
                          student.roll_no.toLowerCase().includes(dailySearchQuery.toLowerCase())
    
    if (dailyStatusFilter === 'All') return matchesSearch
    return matchesSearch && student.status === dailyStatusFilter
  })

  // Daily Pagination Calculations
  const totalDailyItems = filteredRollSheet.length
  const totalDailyPages = Math.ceil(totalDailyItems / dailyItemsPerPage)
  const startDailyIndex = (currentDailyPage - 1) * dailyItemsPerPage
  const endDailyIndex = Math.min(startDailyIndex + dailyItemsPerPage, totalDailyItems)
  const paginatedRollSheet = filteredRollSheet.slice(startDailyIndex, startDailyIndex + dailyItemsPerPage)

  // Monthly statistics calculations
  const totalMonthlyStudents = monthlyReport.length
  const avgAttendance = totalMonthlyStudents > 0 
    ? Math.round(monthlyReport.reduce((acc, curr) => acc + parseFloat(curr.attendance_percentage), 0) / totalMonthlyStudents) 
    : 0
  const maxWorkingDays = monthlyReport.length > 0 ? Math.max(...monthlyReport.map(r => r.total_days)) : 0
  const warningCount = monthlyReport.filter(r => parseFloat(r.attendance_percentage) < 75.0).length

  // Filter monthly report list based on search query
  const filteredMonthlyReport = monthlyReport.filter(student => 
    student.name.toLowerCase().includes(monthlySearchQuery.toLowerCase()) ||
    student.roll_no.toLowerCase().includes(monthlySearchQuery.toLowerCase())
  )

  // Monthly Pagination Calculations
  const totalMonthlyItems = filteredMonthlyReport.length
  const totalMonthlyPages = Math.ceil(totalMonthlyItems / monthlyItemsPerPage)
  const startMonthlyIndex = (currentMonthlyPage - 1) * monthlyItemsPerPage
  const endMonthlyIndex = Math.min(startMonthlyIndex + monthlyItemsPerPage, totalMonthlyItems)
  const paginatedMonthlyReport = filteredMonthlyReport.slice(startMonthlyIndex, startMonthlyIndex + monthlyItemsPerPage)

  // Month days array helper
  const getDaysInMonth = (month, year) => new Date(year, month, 0).getDate()
  const daysInMonthCount = getDaysInMonth(selectedMonth, selectedYear)
  const dayNumbers = Array.from({ length: daysInMonthCount }, (_, i) => i + 1)
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  const selectedMonthName = monthNames[selectedMonth - 1]

  // Export CSV functions
  const downloadCSV = (headers, rows, filename) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportSummaryCSV = () => {
    const headers = ['Roll No', 'Student Name', 'Present Days', 'Absent Days', 'Leave Days', 'Total Logged Days', 'Attendance Rate (%)']
    const rows = filteredMonthlyReport.map(s => [
      s.roll_no,
      s.name,
      s.present,
      s.absent,
      s.leave,
      s.total_days,
      s.attendance_percentage
    ])
    downloadCSV(headers, rows, `ITI_Attendance_Summary_${selectedMonthName}_${selectedYear}.csv`)
  }

  const exportGridCSV = () => {
    const headers = ['Roll No', 'Student Name', ...dayNumbers.map(d => `Day ${d}`), 'Present Count', 'Absent Count', 'Leave Count', 'Percentage']
    const rows = filteredMonthlyReport.map(s => {
      const dailyStatuses = dayNumbers.map(d => {
        const dObj = s.daily_statuses[d]
        return dObj ? dObj.status[0] : '-' // P, A, L or -
      })
      return [
        s.roll_no,
        s.name,
        ...dailyStatuses,
        s.present,
        s.absent,
        s.leave,
        `${s.attendance_percentage}%`
      ]
    })
    downloadCSV(headers, rows, `ITI_Attendance_Grid_${selectedMonthName}_${selectedYear}.csv`)
  }

  const fetchModalAttendance = async (studentId, month, year, tradeId, studentBasicDetails) => {
    // Show loading indicator
    setSelectedStudentReport({
      student_id: studentId,
      name: studentBasicDetails.name,
      roll_no: studentBasicDetails.roll_no,
      profile_photo: studentBasicDetails.profile_photo,
      attendance_percentage: studentBasicDetails.attendance_percentage || studentBasicDetails.historic_attendance_rate || '0',
      present: studentBasicDetails.present || 0,
      absent: studentBasicDetails.absent || 0,
      leave: studentBasicDetails.leave || 0,
      daily_statuses: studentBasicDetails.daily_statuses || {},
      loading: true
    })
    setModalMonth(month)
    setModalYear(year)
    setModalStudentId(studentId)
    setModalTradeId(tradeId)
    setShowDetailsModal(true)

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/iti/attendance/monthly?trade_id=${tradeId}&month=${month}&year=${year}`)
      const data = await res.json()
      if (data.success) {
        const studentRecord = (data.report || []).find(r => r.student_id === studentId)
        if (studentRecord) {
          setSelectedStudentReport({ ...studentRecord, loading: false })
        } else {
          // fallback
          setSelectedStudentReport({
            student_id: studentId,
            name: studentBasicDetails.name,
            roll_no: studentBasicDetails.roll_no,
            profile_photo: studentBasicDetails.profile_photo,
            attendance_percentage: '0.0',
            present: 0,
            absent: 0,
            leave: 0,
            daily_statuses: {},
            loading: false
          })
        }
      }
    } catch (err) {
      console.error('Error fetching modal monthly logs:', err)
      setSelectedStudentReport({
        student_id: studentId,
        name: studentBasicDetails.name,
        roll_no: studentBasicDetails.roll_no,
        profile_photo: studentBasicDetails.profile_photo,
        attendance_percentage: studentBasicDetails.attendance_percentage || studentBasicDetails.historic_attendance_rate || '0.0',
        present: studentBasicDetails.present || 0,
        absent: studentBasicDetails.absent || 0,
        leave: studentBasicDetails.leave || 0,
        daily_statuses: studentBasicDetails.daily_statuses || {},
        error: 'Failed to load logs.',
        loading: false
      })
    }
  }

  const handleOpenDetailsModal = (student) => {
    fetchModalAttendance(student.student_id, selectedMonth, selectedYear, monthlyTrade, student)
  }

  const handleOpenStudentQuickModal = (student) => {
    const dateObj = new Date(selectedDate)
    const month = dateObj.getMonth() + 1
    const year = dateObj.getFullYear()
    fetchModalAttendance(student.student_id, month, year, selectedTrade, student)
  }

  return (
    <div className="space-y-6">

      {/* 1. Header Banner ("top pati") incorporating all filter selection inputs in 1 row */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4.5 rounded-[10px] shadow-md select-none flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        
        <div className="flex justify-between items-center w-full xl:w-auto xl:hidden">
          <div className="flex flex-col">
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Attendance Register</h2>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex xl:hidden items-center gap-2">
            <button 
              onClick={() => setShowMobileActions(!showMobileActions)}
              className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </button>
          </div>
        </div>

        <div className={`${showMobileActions ? 'flex' : 'hidden'} xl:flex flex-col xl:flex-row justify-between gap-4 w-full animate-fade-in`}>
          {/* Left Side: Filter Controls */}
          <div className="flex flex-wrap xl:flex-nowrap overflow-x-auto no-scrollbar items-center gap-3 w-full xl:w-auto justify-start">
          {activeTab === 'daily' ? (
            <>
              {/* Daily Trade Class Filter */}
              <select
                value={selectedTrade}
                onChange={(e) => setSelectedTrade(e.target.value)}
                className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs px-2 py-1.5 focus:outline-none text-white rounded-[6px] cursor-pointer shadow-2xs font-bold transition-all w-[120px] sm:w-[155px]"
              >
                <option value="" className="text-slate-800">Choose Trade...</option>
                {trades.map(trade => (
                  <option key={trade.id} value={trade.id} className="text-slate-800">{trade.name} ({trade.code})</option>
                ))}
              </select>

              {/* Daily Date Filter */}
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs px-2 py-1.5 focus:outline-none text-white rounded-[6px] shadow-2xs font-bold transition-all w-[120px]"
              />

              {selectedTrade && rollSheet.length > 0 && (
                <>
                  {/* Search Student Input with inside icon */}
                  <div className="relative">
                    <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-200 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      placeholder="Search student..."
                      value={dailySearchQuery}
                      onChange={(e) => setDailySearchQuery(e.target.value)}
                      className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs pl-8 pr-2.5 py-1.5 focus:outline-none text-white rounded-[6px] shadow-2xs font-bold transition-all w-[100px] sm:w-[130px] placeholder-blue-200"
                    />
                  </div>

                  {/* Status Filter Selector */}
                  <select
                    value={dailyStatusFilter}
                    onChange={(e) => setDailyStatusFilter(e.target.value)}
                    className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs px-2 py-1.5 focus:outline-none text-white rounded-[6px] cursor-pointer shadow-2xs font-bold transition-all w-[90px] sm:w-[110px]"
                  >
                    <option value="All" className="text-slate-800">All States</option>
                    <option value="Present" className="text-slate-800">Present</option>
                    <option value="Absent" className="text-slate-800">Absent</option>
                    <option value="Leave" className="text-slate-800">Leave</option>
                    <option value="Unmarked" className="text-slate-800">Unmarked</option>
                  </select>

                  {/* Fast Bulk Action Buttons */}
                  <div className="flex items-center gap-1 bg-white/10 border border-white/20 p-0.5 rounded-[7px] shrink-0">
                    <button
                      onClick={() => handleMarkAll('Present')}
                      className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-[9px] font-black uppercase tracking-wider cursor-pointer rounded-[5px] transition duration-150 flex items-center gap-1 active:scale-95"
                      title="Mark All Present"
                    >
                      <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>ALL P</span>
                    </button>
                    <button
                      onClick={() => handleMarkAll('Absent')}
                      className="px-2 py-1 bg-rose-500 hover:bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider cursor-pointer rounded-[5px] transition duration-150 flex items-center gap-1 active:scale-95"
                      title="Mark All Absent"
                    >
                      <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span>ALL A</span>
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              {/* Monthly Trade Class Filter */}
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-blue-100 uppercase tracking-wider whitespace-nowrap">Trade:</span>
                <select
                  value={monthlyTrade}
                  onChange={(e) => setMonthlyTrade(e.target.value)}
                  className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs px-2.5 py-2 focus:outline-none text-white rounded-[6px] cursor-pointer shadow-2xs font-bold transition-all w-[150px] sm:w-[180px]"
                >
                  <option value="" className="text-slate-800">Choose Trade...</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id} className="text-slate-800">{trade.name} ({trade.code})</option>
                  ))}
                </select>
              </div>

              {/* Monthly Month Filter */}
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-blue-100 uppercase tracking-wider whitespace-nowrap">Month:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs px-2.5 py-2 focus:outline-none text-white rounded-[6px] cursor-pointer shadow-2xs font-bold transition-all w-[100px]"
                >
                  <option value="1" className="text-slate-800">January</option>
                  <option value="2" className="text-slate-800">February</option>
                  <option value="3" className="text-slate-800">March</option>
                  <option value="4" className="text-slate-800">April</option>
                  <option value="5" className="text-slate-800">May</option>
                  <option value="6" className="text-slate-800">June</option>
                  <option value="7" className="text-slate-800">July</option>
                  <option value="8" className="text-slate-800">August</option>
                  <option value="9" className="text-slate-800">September</option>
                  <option value="10" className="text-slate-800">October</option>
                  <option value="11" className="text-slate-800">November</option>
                  <option value="12" className="text-slate-800">December</option>
                </select>
              </div>

              {/* Monthly Year Filter */}
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-blue-100 uppercase tracking-wider whitespace-nowrap">Year:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="bg-white/10 hover:bg-white/15 border border-white/20 focus:border-white/50 text-xs px-2.5 py-2 focus:outline-none text-white rounded-[6px] cursor-pointer shadow-2xs font-bold font-mono transition-all w-[80px]"
                >
                  <option value="2024" className="text-slate-800">2024</option>
                  <option value="2025" className="text-slate-800">2025</option>
                  <option value="2026" className="text-slate-800">2026</option>
                  <option value="2027" className="text-slate-800">2027</option>
                  <option value="2028" className="text-slate-800">2028</option>
                </select>
              </div>
            </>
          )}
        </div>

        {/* Right Side: Tab Switcher (Styled as large premium white buttons) */}
        <div className="flex gap-3 w-full sm:w-auto shrink-0 justify-end">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-5 py-2.5 text-xs font-black rounded-[6px] uppercase tracking-wider cursor-pointer shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap ${
              activeTab === 'daily'
                ? 'bg-white text-blue-700 hover:bg-slate-100'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
            }`}
          >
            Daily Register
          </button>
          <button
            onClick={() => setActiveTab('monthly')}
            className={`px-5 py-2.5 text-xs font-black rounded-[6px] uppercase tracking-wider cursor-pointer shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap ${
              activeTab === 'monthly'
                ? 'bg-white text-blue-700 hover:bg-slate-100'
                : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
            }`}
          >
            Monthly Reports
          </button>
        </div>

        </div>

      </div>

      {/* ======================= TAB 1: DAILY REGISTER ======================= */}
      {activeTab === 'daily' && (
        <div className="space-y-6 animate-fade-in">



          {/* Stats Bar (Live update) */}
          {selectedTrade && rollSheet.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
              {/* Total Strength */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4.5 rounded-[10px] shadow-md shadow-blue-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-blue-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-blue-100 uppercase tracking-wider block">Total Strength</span>
                  <svg className="w-4 h-4 text-blue-200 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <span className="text-xl font-black text-white block mt-1">{totalDailyStudents} Students</span>
              </div>

              {/* Present Count */}
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-4.5 rounded-[10px] shadow-md shadow-emerald-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-emerald-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-emerald-100 uppercase tracking-wider block">Present Count</span>
                  <svg className="w-4 h-4 text-emerald-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-xl font-black text-white">{dailyPresentCount}</span>
                  <span className="text-[10px] font-black font-mono bg-white/20 border border-white/30 px-1.5 py-0.5 rounded-[4px] text-white">{presentPercentage}%</span>
                </div>
              </div>

              {/* Absent Count */}
              <div className="bg-gradient-to-br from-rose-500 to-red-600 text-white p-4.5 rounded-[10px] shadow-md shadow-rose-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-rose-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-rose-100 uppercase tracking-wider block">Absent Count</span>
                  <svg className="w-4 h-4 text-rose-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-xl font-black text-white">{dailyAbsentCount}</span>
                  <span className="text-[10px] font-black font-mono bg-white/20 border border-white/30 px-1.5 py-0.5 rounded-[4px] text-white">{absentPercentage}%</span>
                </div>
              </div>

              {/* Approved Leave */}
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white p-4.5 rounded-[10px] shadow-md shadow-amber-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-amber-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-amber-100 uppercase tracking-wider block">Approved Leave</span>
                  <svg className="w-4 h-4 text-amber-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-xl font-black text-white">{dailyLeaveCount}</span>
                  <span className="text-[10px] font-black font-mono bg-white/20 border border-white/30 px-1.5 py-0.5 rounded-[4px] text-white">{leavePercentage}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Roll Sheet Register Card */}
          <div className="space-y-4">
            
            {/* Table Title Block Outside Card */}
            <div className="flex items-center gap-2">
              <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Daily Student Attendance Register {selectedDate ? `- ${selectedDate}` : ''}
              </span>
            </div>

            {/* Table Card Body */}
            <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm overflow-hidden">
              {!selectedTrade ? (
                <div className="py-16 text-center text-slate-400 font-medium select-none">
                  Please select an ITI Trade Course from the filters panel to load the student roll register.
                </div>
              ) : isLoading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider">Loading student profiles...</span>
                </div>
              ) : rollSheet.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-[10px] font-medium m-6">
                  No active students enrolled in this trade course to mark attendance.
                </div>
              ) : filteredRollSheet.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-medium m-6">
                  No student profiles matches your search query or status filters.
                </div>
              ) : (
                <div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-black text-[10px] tracking-wider select-none">
                          <th className="py-2.5 px-4 w-10 text-center align-middle">
                            <input
                              type="checkbox"
                              checked={paginatedRollSheet.length > 0 && paginatedRollSheet.every(r => selectedStudentIds.includes(r.student_id))}
                              onChange={() => handleToggleSelectAll(paginatedRollSheet)}
                              className="cursor-pointer rounded border-slate-350 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                            />
                          </th>
                          <th className="py-2.5 px-4 font-black w-24 align-middle">Roll No</th>
                          <th className="py-2.5 px-4 font-black align-middle">Student Details</th>
                          <th className="py-2.5 px-4 font-black align-middle whitespace-nowrap">Contact Info</th>
                          <th className="py-2.5 px-4 text-center font-black w-48 align-middle">Attendance State</th>
                          <th className="py-2.5 px-4 font-black w-60 align-middle">Remarks / Notes</th>
                          <th className="py-2.5 px-4 text-center font-black w-32 align-middle whitespace-nowrap">Overall History</th>
                          <th className="py-2.5 px-4 text-center font-black w-20 align-middle">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paginatedRollSheet.map((student) => (
                          <tr key={student.student_id} className="hover:bg-indigo-50/20 group transition duration-150 text-slate-655">
                            <td className="py-2 px-4 text-center align-middle">
                              <input
                                type="checkbox"
                                checked={selectedStudentIds.includes(student.student_id)}
                                onChange={() => handleToggleSelect(student.student_id)}
                                className="cursor-pointer rounded border-slate-350 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                              />
                            </td>
                            <td className="py-2 px-4 font-mono font-black text-[11px] text-slate-500 whitespace-nowrap align-middle">
                              <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-[4px] font-bold text-slate-600">
                                {student.roll_no}
                              </span>
                            </td>
                            <td className="py-2 px-4 whitespace-nowrap align-middle">
                              <div className="flex items-center gap-2.5">
                                {student.profile_photo ? (
                                  <img
                                    src={student.profile_photo.startsWith('/') ? `${API_BASE_URL}${student.profile_photo}` : student.profile_photo}
                                    alt={student.name}
                                    className="w-8 h-8 rounded-full border border-slate-200/60 object-cover shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-150"
                                  />
                                ) : (
                                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:scale-105 transition-transform ${getAvatarBg(student.name)}`}>
                                    {getInitials(student.name)}
                                  </div>
                                )}
                                <span className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors">{student.name}</span>
                              </div>
                            </td>
                            <td className="py-2 px-4 whitespace-nowrap align-middle">
                              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
                                <span className="font-bold text-slate-600">{student.phone || 'N/A'}</span>
                                {student.email && (
                                  <>
                                    <span className="text-slate-350 select-none">|</span>
                                    <span className="text-[10px] text-slate-400 font-semibold">{student.email}</span>
                                  </>
                                )}
                              </div>
                            </td>
                            <td className="py-2 px-4 align-middle text-center">
                              <div className="inline-flex items-center gap-2">
                                {/* Present */}
                                <label className={`flex items-center justify-center px-2.5 py-1 border font-black cursor-pointer transition-all select-none rounded-[5px] text-[9px] tracking-wide w-[64px] ${
                                  student.status === 'Present'
                                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/20'
                                    : 'bg-white border-slate-200 hover:border-slate-350 text-slate-400 hover:text-slate-600'
                                }`}>
                                  <input
                                    type="radio"
                                    name={`attendance-${student.student_id}`}
                                    checked={student.status === 'Present'}
                                    onChange={() => handleStatusChange(student.student_id, 'Present')}
                                    className="hidden"
                                  />
                                  PRESENT
                                </label>

                                {/* Absent */}
                                <label className={`flex items-center justify-center px-2.5 py-1 border font-black cursor-pointer transition-all select-none rounded-[5px] text-[9px] tracking-wide w-[64px] ${
                                  student.status === 'Absent'
                                    ? 'bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-500/20'
                                    : 'bg-white border-slate-200 hover:border-slate-350 text-slate-400 hover:text-slate-600'
                                }`}>
                                  <input
                                    type="radio"
                                    name={`attendance-${student.student_id}`}
                                    checked={student.status === 'Absent'}
                                    onChange={() => handleStatusChange(student.student_id, 'Absent')}
                                    className="hidden"
                                  />
                                  ABSENT
                                </label>

                                {/* Leave */}
                                <label className={`flex items-center justify-center px-2.5 py-1 border font-black cursor-pointer transition-all select-none rounded-[5px] text-[9px] tracking-wide w-[64px] ${
                                  student.status === 'Leave'
                                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20'
                                    : 'bg-white border-slate-200 hover:border-slate-350 text-slate-400 hover:text-slate-600'
                                }`}>
                                  <input
                                    type="radio"
                                    name={`attendance-${student.student_id}`}
                                    checked={student.status === 'Leave'}
                                    onChange={() => handleStatusChange(student.student_id, 'Leave')}
                                    className="hidden"
                                  />
                                  LEAVE
                                </label>
                              </div>
                            </td>
                            <td className="py-2 px-4 align-middle">
                              {student.status === 'Absent' || student.status === 'Leave' ? (
                                <div className="w-full max-w-[220px] animate-fade-in">
                                  <input
                                    type="text"
                                    placeholder="Absence reason/notes..."
                                    value={student.remarks || ''}
                                    onChange={(e) => handleRemarksChange(student.student_id, e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500/50 text-[10px] px-2 py-1.5 focus:outline-none text-slate-700 rounded-[6px] shadow-3xs font-medium"
                                  />
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-350 italic select-none">No remarks required</span>
                              )}
                            </td>
                            <td className="py-2 px-4 text-center align-middle whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 border font-mono font-black text-[10px] rounded-[10px] shadow-3xs whitespace-nowrap ${
                                student.historic_attendance_rate >= 75.0
                                  ? 'bg-emerald-50 border-emerald-200/60 text-emerald-700'
                                  : 'bg-rose-50 border-rose-200/60 text-rose-700 animate-pulse'
                              }`}>
                                {student.historic_attendance_rate}% {student.historic_attendance_rate < 75.0 && '⚠️'}
                              </span>
                            </td>
                            <td className="py-2 px-4 text-center align-middle">
                              <button
                                type="button"
                                onClick={() => handleOpenStudentQuickModal(student)}
                                className="w-7 h-7 rounded-[5px] border border-indigo-200 bg-indigo-50 text-indigo-605 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-3xs"
                                title="Quick View Monthly Attendance Calendar"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Footer Controls */}
                  <div className="bg-slate-50 px-4.5 py-3 border-t border-slate-200 flex flex-col lg:flex-row justify-between items-center gap-4 select-none">
                    {/* Left: Messages & Count Info */}
                    <div className="flex flex-col gap-1 items-center lg:items-start w-full lg:w-auto">
                      <div className="min-h-[16px]">
                        {saveError && <p className="text-rose-600 text-xs font-semibold">{saveError}</p>}
                        {saveSuccess && <p className="text-emerald-600 text-xs font-semibold">{saveSuccess}</p>}
                      </div>
                      {totalDailyItems > 0 && (
                        <span className="text-[11px] text-slate-555 font-bold mt-0.5">
                          Showing <span className="font-extrabold text-slate-800">{startDailyIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endDailyIndex}</span> of <span className="font-extrabold text-slate-800">{totalDailyItems}</span> students
                        </span>
                      )}
                    </div>

                    {/* Center: Pagination controls */}
                    {totalDailyPages > 1 && (
                      <div className="flex gap-1.5 items-center justify-center">
                        {/* Prev Button */}
                        <button
                          onClick={() => setCurrentDailyPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentDailyPage === 1}
                          className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                          title="Previous Page"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>

                        {/* Page Numbers */}
                        {Array.from({ length: totalDailyPages }, (_, i) => i + 1).map(page => {
                          const isActive = currentDailyPage === page
                          return (
                            <button
                              key={page}
                              onClick={() => setCurrentDailyPage(page)}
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
                          onClick={() => setCurrentDailyPage(prev => Math.min(prev + 1, totalDailyPages))}
                          disabled={currentDailyPage === totalDailyPages}
                          className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                          title="Next Page"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>
                    )}

                    {/* Right: Save Daily Attendance Button */}
                    <button
                      onClick={handleSaveAttendance}
                      disabled={isSaving}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 text-xs font-black uppercase tracking-wider rounded-[6px] w-full lg:w-auto cursor-pointer transition-all shadow-md shadow-blue-600/10 hover:scale-[1.02] active:scale-95 text-center"
                    >
                      {isSaving ? 'Saving Register...' : 'Save Daily Attendance'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Bulk Actions Banner */}
          {selectedStudentIds.length > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/90 backdrop-blur-md px-6 py-3.5 rounded-[12px] shadow-2xl border border-slate-700/50 flex items-center gap-5 text-white animate-slide-up select-none">
              <span className="text-xs font-black uppercase tracking-wider text-slate-350">
                Selected <span className="text-blue-400 font-mono font-bold text-sm">{selectedStudentIds.length}</span> Students
              </span>
              <div className="w-[1px] h-5 bg-slate-700" />
              <div className="flex gap-2.5">
                <button
                  onClick={() => handleBulkMark('Present')}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider rounded-[6px] shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  Present
                </button>
                <button
                  onClick={() => handleBulkMark('Absent')}
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider rounded-[6px] shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  Absent
                </button>
                <button
                  onClick={() => handleBulkMark('Leave')}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-black uppercase tracking-wider rounded-[6px] shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  Leave
                </button>
              </div>
              <div className="w-[1px] h-5 bg-slate-700" />
              <button
                onClick={() => setSelectedStudentIds([])}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 text-[10px] font-black uppercase tracking-wider rounded-[6px] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                Deselect
              </button>
            </div>
          )}

        </div>
      )}

      {/* ======================= TAB 2: MONTHLY REPORT ======================= */}
      {activeTab === 'monthly' && (
        <div className="space-y-6 animate-fade-in">

          {/* Monthly sub-tabs and CSV exports action panel */}
          {monthlyTrade && monthlyReport.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200 p-4.5 rounded-[10px] shadow-2xs">

              {/* Display Sub-tabs */}
              <div className="bg-slate-100 border border-slate-200/60 p-0.75 rounded-[8px] flex gap-1 w-full sm:w-auto select-none">
                <button
                  onClick={() => setMonthlySubTab('calendar')}
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-[6px] transition-all duration-150 cursor-pointer ${
                    monthlySubTab === 'calendar'
                      ? 'bg-white text-slate-800 shadow-3xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-800 font-bold'
                  }`}
                >
                  Calendar Grid View
                </button>
                <button
                  onClick={() => setMonthlySubTab('summary')}
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-[6px] transition-all duration-150 cursor-pointer ${
                    monthlySubTab === 'summary'
                      ? 'bg-white text-slate-800 shadow-3xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-800 font-bold'
                  }`}
                >
                  Summary Table
                </button>
              </div>

              {/* CSV Export & Search fields */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center w-full sm:w-auto justify-end">
                <input
                  type="text"
                  placeholder="Search name or roll no..."
                  value={monthlySearchQuery}
                  onChange={(e) => setMonthlySearchQuery(e.target.value)}
                  className="bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-1.5 focus:outline-none text-slate-800 rounded-[6px] w-full sm:w-[180px] shadow-2xs font-bold"
                />

                <button
                  onClick={monthlySubTab === 'calendar' ? exportGridCSV : exportSummaryCSV}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-wider rounded-[6px] flex items-center gap-2 cursor-pointer shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export CSV
                </button>
              </div>

            </div>
          )}

          {/* Stats Bar */}
          {monthlyTrade && monthlyReport.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
              {/* Total Students */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4.5 rounded-[10px] shadow-md shadow-blue-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-blue-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-blue-100 uppercase tracking-wider block">Total Students</span>
                  <svg className="w-4 h-4 text-blue-200 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <span className="text-xl font-black text-white block mt-1">{totalMonthlyStudents}</span>
              </div>

              {/* Avg Attendance Rate */}
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-4.5 rounded-[10px] shadow-md shadow-emerald-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-emerald-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-emerald-100 uppercase tracking-wider block">Avg Attendance Rate</span>
                  <svg className="w-4 h-4 text-emerald-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
                  </svg>
                </div>
                <span className="text-xl font-black text-white mt-1 block">{avgAttendance}%</span>
              </div>

              {/* Total Marked Days */}
              <div className="bg-gradient-to-br from-violet-600 to-purple-700 text-white p-4.5 rounded-[10px] shadow-md shadow-purple-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-purple-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-violet-100 uppercase tracking-wider block">Total Marked Days</span>
                  <svg className="w-4 h-4 text-violet-200 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-xl font-black text-white mt-1 block">{maxWorkingDays} Days</span>
              </div>

              {/* Critical / Warnings */}
              <div className="bg-gradient-to-br from-rose-500 to-red-600 text-white p-4.5 rounded-[10px] shadow-md shadow-rose-500/10 hover:scale-[1.02] hover:shadow-lg transition-all duration-150 border border-rose-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-rose-100 uppercase tracking-wider block">Critical / Warnings</span>
                  <svg className="w-4 h-4 text-rose-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <span className="text-xl font-black text-white mt-1 block">{warningCount} Students</span>
              </div>
            </div>
          )}

          {/* Report table/grid */}
          <div className="space-y-4">
            
            {/* Header Title Outside Card */}
            <div className="flex items-center gap-2">
              <span className="w-1 h-3.5 bg-indigo-600 rounded-full"></span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Monthly Attendance {monthlySubTab === 'calendar' ? 'Calendar Matrix Grid' : 'Summary Report'} ({selectedMonthName} {selectedYear})
              </span>
            </div>

            {/* Table Card Body */}
            <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm overflow-hidden">
              {!monthlyTrade ? (
                <div className="py-16 text-center text-slate-400 font-medium select-none">
                  Please select an ITI Trade Course and parameters from the header filters to load the monthly report.
                </div>
              ) : isMonthlyLoading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider">Calculating statistics...</span>
                </div>
              ) : monthlyReport.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-[10px] font-medium m-6">
                  No active students enrolled in this trade course, or no attendance records found for this period.
                </div>
              ) : filteredMonthlyReport.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-medium m-6">
                  No student profiles matches your search query.
                </div>
              ) : (
                <>
                  {/* Tab A: Detailed day-by-day Calendar Grid View (Premium Matrix) */}
                  {monthlySubTab === 'calendar' ? (
                    <div className="overflow-x-auto w-full select-none">
                      <table className="w-full text-left border-collapse text-xs table-fixed">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-black text-[9px] tracking-wider">
                            <th className="py-2.5 px-4 font-black w-24 shrink-0 whitespace-nowrap sticky left-0 bg-slate-100 z-10">Roll No</th>
                            <th className="py-2.5 px-4 font-black w-44 shrink-0 whitespace-nowrap sticky left-24 bg-slate-100 border-r border-slate-200 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.05)]">Student Name</th>
                            {dayNumbers.map(day => (
                              <th key={day} className="py-2.5 text-center font-mono font-bold w-9 min-w-[36px]">{day}</th>
                            ))}
                            <th className="py-2.5 px-3 text-center font-black w-12 text-[8px]">P</th>
                            <th className="py-2.5 px-3 text-center font-black w-12 text-[8px]">A</th>
                            <th className="py-2.5 px-3 text-center font-black w-12 text-[8px]">L</th>
                            <th className="py-2.5 px-4 text-right font-black w-20">Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedMonthlyReport.map((student) => {
                            const pct = parseFloat(student.attendance_percentage)
                            return (
                              <tr
                                key={student.student_id}
                                onClick={() => handleOpenDetailsModal(student)}
                                className="hover:bg-indigo-50/20 group transition duration-150 text-slate-655 cursor-pointer"
                              >
                                {/* Roll No Column (Sticky) */}
                                <td className="py-2 px-4 font-mono font-black text-[10px] text-slate-500 whitespace-nowrap sticky left-0 bg-white group-hover:bg-slate-50/10 z-10 align-middle">
                                  <span className="px-1.5 py-0.5 bg-slate-50 border border-slate-200 rounded-[4px] font-bold text-slate-600">
                                    {student.roll_no}
                                  </span>
                                </td>

                                {/* Student Details Column (Sticky) */}
                                <td className="py-2 px-4 whitespace-nowrap sticky left-24 bg-white group-hover:bg-slate-50/10 border-r border-slate-200 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.02)] pr-3 align-middle">
                                  <div className="flex items-center gap-2">
                                    {student.profile_photo ? (
                                      <img
                                        src={student.profile_photo.startsWith('/') ? `${API_BASE_URL}${student.profile_photo}` : student.profile_photo}
                                        alt={student.name}
                                        className="w-6 h-6 rounded-full border border-slate-200/60 object-cover shrink-0"
                                      />
                                    ) : (
                                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center font-bold text-[9px] shrink-0 ${getAvatarBg(student.name)}`}>
                                        {getInitials(student.name)}
                                      </div>
                                    )}
                                    <span className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors truncate max-w-[110px]" title={student.name}>{student.name}</span>
                                  </div>
                                </td>

                                {/* Daily matrix dots */}
                                {dayNumbers.map(day => {
                                  const statusObj = student.daily_statuses[day]
                                  const status = statusObj ? statusObj.status : null
                                  const remarks = statusObj && statusObj.remarks ? statusObj.remarks : ''

                                  let indicator = <span className="text-slate-300 font-bold font-mono">-</span>
                                  if (status === 'Present') {
                                    indicator = <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-sm" />
                                  } else if (status === 'Absent') {
                                    indicator = <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block shadow-sm" />
                                  } else if (status === 'Leave') {
                                    indicator = <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-sm" />
                                  }

                                  const tooltipText = `${selectedMonthName} ${day}: ${status || 'Unmarked'}${remarks ? ` (${remarks})` : ''}`

                                  return (
                                    <td key={day} className="py-2 text-center align-middle whitespace-nowrap">
                                      <div className="group/tooltip relative inline-flex items-center justify-center w-full h-full">
                                        {indicator}
                                        {/* CSS Custom Tooltip */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/tooltip:block z-30 bg-slate-800/95 backdrop-blur-xs text-white text-[9px] px-2.5 py-1 rounded shadow-lg whitespace-nowrap font-sans pointer-events-none select-none">
                                          {tooltipText}
                                        </div>
                                      </div>
                                    </td>
                                  )
                                })}

                                {/* Calculations columns */}
                                <td className="py-2 px-1 text-center font-mono font-bold text-emerald-600 whitespace-nowrap align-middle">
                                  {student.present}
                                </td>
                                <td className="py-2 px-1 text-center font-mono font-bold text-rose-600 whitespace-nowrap align-middle">
                                  {student.absent}
                                </td>
                                <td className="py-2 px-1 text-center font-mono font-bold text-amber-700 whitespace-nowrap align-middle">
                                  {student.leave}
                                </td>
                                <td className="py-2 px-4 text-right whitespace-nowrap align-middle">
                                  <span className={`inline-block px-2 py-0.5 border font-mono font-black text-[10px] rounded-[10px] tracking-wide shadow-3xs ${
                                    pct >= 75.0
                                      ? 'bg-emerald-50 border-emerald-200/60 text-emerald-700'
                                      : pct >= 60.0
                                        ? 'bg-amber-50 border-amber-200/60 text-amber-700'
                                        : 'bg-rose-50 border-rose-200/60 text-rose-700'
                                  }`}>
                                    {pct}%
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    // Tab B: Standard Summary Table View
                    <div className="overflow-x-auto w-full">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-black text-[10px] tracking-wider select-none">
                            <th className="py-3 px-4 font-black">Roll No</th>
                            <th className="py-3 px-4 font-black">Student Name</th>
                            <th className="py-3 px-4 text-center font-black">Present Days</th>
                            <th className="py-3 px-4 text-center font-black">Absent Days</th>
                            <th className="py-3 px-4 text-center font-black">Leave Days</th>
                            <th className="py-3 px-4 text-center font-black">Total Days</th>
                            <th className="py-3 px-4 text-right font-black">Attendance Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedMonthlyReport.map((row) => {
                            const pct = parseFloat(row.attendance_percentage)
                            let progressColor = 'bg-rose-500'
                            if (pct >= 75) {
                              progressColor = 'bg-emerald-500'
                            } else if (pct >= 50) {
                              progressColor = 'bg-amber-500'
                            }
                            return (
                              <tr
                                key={row.student_id}
                                onClick={() => handleOpenDetailsModal(row)}
                                className="hover:bg-indigo-50/20 group transition duration-150 text-slate-655 cursor-pointer"
                              >
                                <td className="py-2.5 px-4 font-mono font-black text-[11px] text-slate-500 whitespace-nowrap align-middle">
                                  <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-[4px] font-bold text-slate-600">
                                    {row.roll_no}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4 whitespace-nowrap align-middle">
                                  <div className="flex items-center gap-2.5">
                                    {row.profile_photo ? (
                                      <img
                                        src={row.profile_photo.startsWith('/') ? `${API_BASE_URL}${row.profile_photo}` : row.profile_photo}
                                        alt={row.name}
                                        className="w-8 h-8 rounded-full border border-slate-200/60 object-cover shrink-0"
                                      />
                                    ) : (
                                      <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner ${getAvatarBg(row.name)}`}>
                                        {getInitials(row.name)}
                                      </div>
                                    )}
                                    <span className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors">{row.name}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-4 text-center font-mono font-bold text-emerald-600 align-middle">{row.present}</td>
                                <td className="py-2.5 px-4 text-center font-mono font-bold text-rose-600 align-middle">{row.absent}</td>
                                <td className="py-2.5 px-4 text-center font-mono font-bold text-amber-700 align-middle">{row.leave}</td>
                                <td className="py-2.5 px-4 text-center font-mono font-bold text-slate-500 align-middle">{row.total_days}</td>
                                <td className="py-2.5 px-4 align-middle">
                                  <div className="flex items-center justify-end gap-3">
                                    <span className={`px-2 py-0.5 border font-mono font-black text-[10px] rounded-[10px] tracking-wide shadow-3xs ${
                                      pct >= 75.0
                                        ? 'bg-emerald-50 border-emerald-200/60 text-emerald-700'
                                        : pct >= 60.0
                                          ? 'bg-amber-50 border-amber-200/60 text-amber-700'
                                          : 'bg-rose-50 border-rose-200/60 text-rose-700'
                                    }`}>
                                      {pct}%
                                    </span>
                                    <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden hidden sm:block shrink-0">
                                      <div className={`h-full ${progressColor}`} style={{ width: `${pct}%` }}></div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Monthly Pagination Footer */}
                  {totalMonthlyPages > 1 && (
                    <div className="bg-slate-50 px-4.5 py-3 border-t border-slate-200 flex flex-row justify-between items-center gap-2 select-none animate-fade-in text-xs">
                      <span className="text-xs text-slate-555 font-bold">
                        Showing <span className="font-extrabold text-slate-800">{startMonthlyIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endMonthlyIndex}</span> of <span className="font-extrabold text-slate-800">{totalMonthlyItems}</span> students
                      </span>

                      <div className="flex gap-1.5 items-center">
                        {/* Prev Button */}
                        <button
                          onClick={() => setCurrentMonthlyPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentMonthlyPage === 1}
                          className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                          title="Previous Page"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>

                        {/* Page Numbers */}
                        {Array.from({ length: totalMonthlyPages }, (_, i) => i + 1).map(page => {
                          const isActive = currentMonthlyPage === page
                          return (
                            <button
                              key={page}
                              onClick={() => setCurrentMonthlyPage(page)}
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
                          onClick={() => setCurrentMonthlyPage(prev => Math.min(prev + 1, totalMonthlyPages))}
                          disabled={currentMonthlyPage === totalMonthlyPages}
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
                </>
              )}
            </div>
          </div>

        </div>
      )}
      {/* ======================= DETAILED MODAL POPUP ======================= */}
      {showDetailsModal && selectedStudentReport && (() => {
        const modalDaysInMonth = new Date(modalYear, modalMonth, 0).getDate()
        const modalDayNumbers = Array.from({ length: modalDaysInMonth }, (_, i) => i + 1)
        const modalMonthName = monthNames[modalMonth - 1]
        const firstDayOfWeek = new Date(modalYear, modalMonth - 1, 1).getDay()

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in select-none">
            <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-md md:max-w-lg w-full max-h-[90vh] p-4 relative animate-zoom-in flex flex-col overflow-hidden">
              
              {/* Header */}
              <div className="flex justify-between items-center mb-2.5 pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Attendance Log History</h3>
                  <p className="text-[9px] text-slate-400 mt-0.5">Full stats logs for the current reporting period</p>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setShowDetailsModal(false)
                    setSelectedStudentReport(null)
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
                  title="Close"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {selectedStudentReport.loading ? (
                <div className="flex-grow py-16 flex flex-col items-center justify-center gap-3 select-none">
                  <div className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                  <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider">Loading attendance logs...</span>
                </div>
              ) : (
                <>
                  {/* Profile & Stats Header Block (Side-by-side, no vertical stacking) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-2 rounded-[8px] border border-slate-200/80 mb-2.5">
                    {/* Profile details */}
                    <div className="flex items-center gap-2 min-w-0">
                      {selectedStudentReport.profile_photo ? (
                        <img
                          src={selectedStudentReport.profile_photo.startsWith('/') ? `${API_BASE_URL}${selectedStudentReport.profile_photo}` : selectedStudentReport.profile_photo}
                          alt={selectedStudentReport.name}
                          className="w-10 h-10 rounded-full border border-slate-200/60 object-cover shadow-inner shrink-0"
                        />
                      ) : (
                        <div className={`w-10 h-10 rounded-full border flex items-center justify-center font-black text-[11px] shrink-0 shadow-inner ${getAvatarBg(selectedStudentReport.name)}`}>
                          {getInitials(selectedStudentReport.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="block font-black text-[11px] text-slate-800 uppercase tracking-wider truncate">{selectedStudentReport.name}</span>
                        <div className="flex gap-1.5 items-center mt-0.5">
                          <span className="px-1.5 py-0.5 bg-white border border-slate-200 rounded-[3px] font-mono font-bold text-[8.5px] text-slate-500">
                            {selectedStudentReport.roll_no}
                          </span>
                          <span className={`px-1.5 py-0.5 border font-mono font-black text-[8.5px] rounded-[10px] tracking-wide ${
                            parseFloat(selectedStudentReport.attendance_percentage) >= 75.0
                              ? 'bg-emerald-50 border-emerald-200/60 text-emerald-700'
                              : 'bg-rose-50 border-rose-200/60 text-rose-700 animate-pulse'
                          }`}>
                            {selectedStudentReport.attendance_percentage}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Micro Stats counters (Solid colors matching calendar boxes) */}
                    <div className="grid grid-cols-3 gap-1 select-none sm:w-auto w-full shrink-0">
                      <div className="bg-emerald-500 border border-emerald-600 px-2 py-1 rounded-[6px] text-center min-w-[55px]">
                        <span className="text-[7px] font-black text-white uppercase tracking-wider block leading-none">Present</span>
                        <span className="text-[10px] font-mono font-black text-white block mt-0.5 leading-none">{selectedStudentReport.present}d</span>
                      </div>
                      <div className="bg-rose-500 border border-rose-600 px-2 py-1 rounded-[6px] text-center min-w-[55px]">
                        <span className="text-[7px] font-black text-white uppercase tracking-wider block leading-none">Absent</span>
                        <span className="text-[10px] font-mono font-black text-white block mt-0.5 leading-none">{selectedStudentReport.absent}d</span>
                      </div>
                      <div className="bg-amber-500 border border-amber-600 px-2 py-1 rounded-[6px] text-center min-w-[55px]">
                        <span className="text-[7px] font-black text-white uppercase tracking-wider block leading-none">Leave</span>
                        <span className="text-[10px] font-mono font-black text-white block mt-0.5 leading-none">{selectedStudentReport.leave}d</span>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Grid Section */}
                  <div className="border-t border-slate-100 pt-2">
                    <div className="flex items-center justify-between mb-2">
                      {/* Left/Right Month Selectors */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            let newMonth = modalMonth - 1
                            let newYear = modalYear
                            if (newMonth === 0) {
                              newMonth = 12
                              newYear = modalYear - 1
                            }
                            fetchModalAttendance(modalStudentId, newMonth, newYear, modalTradeId, selectedStudentReport)
                          }}
                          className="w-5.5 h-5.5 rounded-md border border-slate-200 hover:bg-slate-150 flex items-center justify-center cursor-pointer transition-all active:scale-95 text-slate-500 hover:text-slate-700"
                          title="Previous Month"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>
                        <span className="text-[9.5px] font-black text-slate-800 uppercase tracking-wider min-w-[85px] text-center select-none">
                          {modalMonthName} {modalYear}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            let newMonth = modalMonth + 1
                            let newYear = modalYear
                            if (newMonth === 13) {
                              newMonth = 1
                              newYear = modalYear + 1
                            }
                            fetchModalAttendance(modalStudentId, newMonth, newYear, modalTradeId, selectedStudentReport)
                          }}
                          className="w-5.5 h-5.5 rounded-md border border-slate-200 hover:bg-slate-150 flex items-center justify-center cursor-pointer transition-all active:scale-95 text-slate-500 hover:text-slate-700"
                          title="Next Month"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>

                      {/* Status Legend */}
                      <div className="flex items-center gap-2 text-[7px] font-black tracking-wide">
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-[2px] bg-emerald-500"></span>
                          <span className="text-slate-500">P</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-[2px] bg-rose-500"></span>
                          <span className="text-slate-500">A</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-[2px] bg-amber-500"></span>
                          <span className="text-slate-500">L</span>
                        </div>
                      </div>
                    </div>

                    {/* Weekday headers */}
                    <div className="grid grid-cols-7 gap-1 text-center mb-1">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, index) => (
                        <span key={index} className="text-[8px] font-black text-slate-400 uppercase tracking-wider select-none">
                          {d}
                        </span>
                      ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {/* Empty cells before the first day of the month */}
                      {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="h-[30px] bg-slate-50/50 rounded-[6px] border border-dashed border-slate-200"></div>
                      ))}

                      {/* Day cells */}
                      {modalDayNumbers.map(day => {
                        const dayLog = selectedStudentReport.daily_statuses[day]
                        
                        let cellClass = ""
                        let indicatorText = ""

                        if (dayLog) {
                          if (dayLog.status === 'Present') {
                            cellClass = "bg-emerald-500 border-emerald-600 text-white font-extrabold"
                            indicatorText = "P"
                          } else if (dayLog.status === 'Absent') {
                            cellClass = "bg-rose-500 border-rose-600 text-white font-extrabold"
                            indicatorText = "A"
                          } else if (dayLog.status === 'Leave') {
                            cellClass = "bg-amber-500 border-amber-600 text-white font-extrabold"
                            indicatorText = "L"
                          }
                        } else {
                          cellClass = "bg-slate-100 border-slate-200 text-slate-700"
                        }

                        return (
                          <div
                            key={day}
                            className={`h-[30px] rounded-[6px] border flex flex-col justify-between p-1 transition-all duration-155 relative group cursor-pointer ${cellClass}`}
                            title={dayLog ? `${modalMonthName} ${day}: ${dayLog.status}${dayLog.remarks ? ` (${dayLog.remarks})` : ''}` : `${modalMonthName} ${day}: Not Marked`}
                          >
                            <span className="text-[9px] font-mono leading-none">{day}</span>
                            
                            <div className="flex justify-between items-end">
                              {dayLog && dayLog.remarks ? (
                                <span className={`w-1 h-1 rounded-full shrink-0 ${dayLog.status ? 'bg-white/95' : 'bg-slate-400'}`} title={dayLog.remarks}></span>
                              ) : (
                                <span></span>
                              )}
                              {dayLog ? (
                                <span className="text-[9px] font-black leading-none">{indicatorText}</span>
                              ) : (
                                <span></span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Footer close button */}
              <div className="flex items-center justify-end pt-2.5 border-t border-slate-100 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDetailsModal(false)
                    setSelectedStudentReport(null)
                  }}
                  className="px-5 py-2 text-[10px] font-black bg-slate-900 hover:bg-slate-800 text-white rounded-[8px] cursor-pointer transition-all uppercase tracking-wider shadow-sm"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        )
      })()}

    </div>
  )
}

