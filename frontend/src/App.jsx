import React, { useState, useEffect } from 'react'
import DashboardOverview from './components/DashboardOverview'
import StudentManager from './components/StudentManager'
import TradeManager from './components/TradeManager'
import AttendanceManager from './components/AttendanceManager'
import MarksManager from './components/MarksManager'
import FeeManager from './components/FeeManager'
import PlacementManager from './components/PlacementManager'
import InventoryManager from './components/InventoryManager'
import ScheduleManager from './components/ScheduleManager'
import LibraryManager from './components/LibraryManager'
import PayrollManager from './components/PayrollManager'
import AdmissionManager from './components/AdmissionManager'
import NoticeBoardManager from './components/NoticeBoardManager'
import CertificateManager from './components/CertificateManager'
import logoImg from './assets/logo.jpeg'

const API_BASE_URL = 'http://127.0.0.1:8000'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

  // Connection diagnostic state
  const [connectionStatus, setConnectionStatus] = useState({
    loading: true,
    connected: false,
    dbConnected: false,
    laravelVersion: '',
    phpVersion: ''
  })

  // Global Data State
  const [stats, setStats] = useState(null)
  const [recentStudents, setRecentStudents] = useState([])
  const [students, setStudents] = useState([])
  const [trades, setTrades] = useState([])
  const [instructors, setInstructors] = useState([])
  const [studentsMarks, setStudentsMarks] = useState([])
  const [fees, setFees] = useState([])
  const [placements, setPlacements] = useState([])
  const [inventories, setInventories] = useState([])
  const [schedules, setSchedules] = useState([])
  const [libraryBooks, setLibraryBooks] = useState([])
  const [payrolls, setPayrolls] = useState([])
  const [admissions, setAdmissions] = useState([])
  const [notices, setNotices] = useState([])
  const [certificates, setCertificates] = useState([])

  // Global UI Alert states
  const [alertError, setAlertError] = useState('')
  const [alertSuccess, setAlertSuccess] = useState('')

  // Verify connection to Laravel API
  const checkConnection = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/status`)
      const data = await res.json()
      if (data.status === 'success') {
        setConnectionStatus({
          loading: false,
          connected: true,
          dbConnected: data.database === 'Connected',
          laravelVersion: data.laravel_version,
          phpVersion: data.php_version
        })
        return true;
      }
      throw new Error('Invalid connection state')
    } catch (err) {
      setConnectionStatus({
        loading: false,
        connected: false,
        dbConnected: false,
        laravelVersion: '',
        phpVersion: ''
      })
      return false;
    }
  }

  // Load all core data from APIs
  const loadCoreData = async () => {
    const isConnected = await checkConnection()
    if (!isConnected) return

    try {
      // Fetch Dashboard statistics
      const statsRes = await fetch(`${API_BASE_URL}/api/iti/stats`)
      const statsData = await statsRes.json()
      if (statsData.success) {
        setStats(statsData.stats)
        setRecentStudents(statsData.recent_students)
      }

      // Fetch Trades
      const tradesRes = await fetch(`${API_BASE_URL}/api/iti/trades`)
      const tradesData = await tradesRes.json()
      if (tradesData.success) {
        setTrades(tradesData.trades)
      }

      // Fetch Students
      const studentsRes = await fetch(`${API_BASE_URL}/api/iti/students`)
      const studentsData = await studentsRes.json()
      if (studentsData.success) {
        setStudents(studentsData.students)
      }

      // Fetch Instructors
      const instRes = await fetch(`${API_BASE_URL}/api/iti/instructors`)
      const instData = await instRes.json()
      if (instData.success) {
        setInstructors(instData.instructors)
      }

      // Fetch Marks
      const marksRes = await fetch(`${API_BASE_URL}/api/iti/marks`)
      const marksData = await marksRes.json()
      if (marksData.success) {
        setStudentsMarks(marksData.students_marks)
      }

      // Fetch Fees
      const feesRes = await fetch(`${API_BASE_URL}/api/iti/fees`)
      const feesData = await feesRes.json()
      if (feesData.success) {
        setFees(feesData.fees)
      }

      // Fetch Placements
      const plcRes = await fetch(`${API_BASE_URL}/api/iti/placements`)
      const plcData = await plcRes.json()
      if (plcData.success) {
        setPlacements(plcData.placements)
      }

      // Fetch Inventories
      const invRes = await fetch(`${API_BASE_URL}/api/iti/inventories`)
      const invData = await invRes.json()
      if (invData.success) {
        setInventories(invData.inventories)
      }

      // Fetch Schedules
      const schedRes = await fetch(`${API_BASE_URL}/api/iti/schedules`)
      const schedData = await schedRes.json()
      if (schedData.success) {
        setSchedules(schedData.schedules)
      }

      // Fetch Library Books
      const libRes = await fetch(`${API_BASE_URL}/api/iti/library`)
      const libData = await libRes.json()
      if (libData.success) {
        setLibraryBooks(libData.books)
      }

      // Fetch Payrolls
      const payRes = await fetch(`${API_BASE_URL}/api/iti/payrolls`)
      const payData = await payRes.json()
      if (payData.success) {
        setPayrolls(payData.payrolls)
      }

      // Fetch Admissions
      const admRes = await fetch(`${API_BASE_URL}/api/iti/admissions`)
      const admData = await admRes.json()
      if (admData.success) {
        setAdmissions(admData.admissions)
      }

      // Fetch Notices
      const notRes = await fetch(`${API_BASE_URL}/api/iti/notices`)
      const notData = await notRes.json()
      if (notData.success) {
        setNotices(notData.notices)
      }

      // Fetch Certificates
      const certRes = await fetch(`${API_BASE_URL}/api/iti/certificates`)
      const certData = await certRes.json()
      if (certData.success) {
        setCertificates(certData.certificates)
      }
    } catch (err) {
      setAlertError('Failed to refresh data from server.')
    }
  }

  useEffect(() => {
    loadCoreData()
  }, [])

  // Global search shortcut listener (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        document.getElementById('global-search-input')?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])


  // Action: Add Student (Admission)
  const handleAddStudent = async (studentPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Student enrolled successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Trade Course
  const handleAddTrade = async (tradePayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/trades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tradePayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('New Trade course registered!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Instructor
  const handleAddInstructor = async (instructorPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/instructors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instructorPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Instructor registered successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Record Student marks
  const handleSaveMarks = async (marksPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/marks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(marksPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Grades registry updated!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Save Fee Account
  const handleSaveFees = async (feePayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/fees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feePayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Fee account updated successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Store Placement Offer
  const handleAddPlacement = async (placementPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/placements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(placementPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Placement offer registered successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Inventory Item
  const handleAddInventory = async (inventoryPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/inventories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inventoryPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Inventory tool registered successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Schedule Entry
  const handleAddSchedule = async (schedulePayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedulePayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Schedule entry created successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Library Book
  const handleAddLibraryBook = async (bookPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/library`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Book registered in library successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Payroll Slip
  const handleAddPayroll = async (payrollPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/payrolls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payrollPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Payroll recorded successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Admission Enquiry
  const handleAddAdmission = async (admissionPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/admissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(admissionPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Admission applicant registered successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Notice circular
  const handleAddNotice = async (noticePayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/notices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noticePayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Notice posted to board successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  // Action: Add Certificate Request
  const handleAddCertificate = async (certPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/certificates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(certPayload)
      })
      const data = await res.json()
      if (data.success) {
        setAlertSuccess('Certificate request saved successfully!')
        loadCoreData()
        setTimeout(() => setAlertSuccess(''), 3000)
        return true
      }
      return false
    } catch (err) {
      console.error(err)
      return false
    }
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardOverview
            stats={stats}
            recentStudents={recentStudents}
            trades={trades}
            onTabChange={setActiveTab}
          />
        )
      case 'students':
        return (
          <StudentManager
            students={students}
            trades={trades}
            onAddStudent={handleAddStudent}
          />
        )
      case 'trades':
        return (
          <TradeManager
            trades={trades}
            instructors={instructors}
            onAddTrade={handleAddTrade}
            onAddInstructor={handleAddInstructor}
          />
        )
      case 'attendance':
        return (
          <AttendanceManager
            trades={trades}
          />
        )
      case 'marks':
        return (
          <MarksManager
            studentsMarks={studentsMarks}
            onSaveMarks={handleSaveMarks}
          />
        )
      case 'fees':
        return (
          <FeeManager
            fees={fees}
            students={students}
            onSaveFees={handleSaveFees}
          />
        )
      case 'placements':
        return (
          <PlacementManager
            placements={placements}
            students={students}
            onAddPlacement={handleAddPlacement}
          />
        )
      case 'inventory':
        return (
          <InventoryManager
            inventories={inventories}
            trades={trades}
            onAddInventory={handleAddInventory}
          />
        )
      case 'schedule':
        return (
          <ScheduleManager
            schedules={schedules}
            trades={trades}
            instructors={instructors}
            onAddSchedule={handleAddSchedule}
          />
        )
      case 'library':
        return (
          <LibraryManager
            libraryBooks={libraryBooks}
            onAddLibraryBook={handleAddLibraryBook}
          />
        )
      case 'payroll':
        return (
          <PayrollManager
            payrolls={payrolls}
            onAddPayroll={handleAddPayroll}
          />
        )
      case 'admissions':
        return (
          <AdmissionManager
            admissions={admissions}
            onAddAdmission={handleAddAdmission}
          />
        )
      case 'notices':
        return (
          <NoticeBoardManager
            notices={notices}
            onAddNotice={handleAddNotice}
          />
        )
      case 'certificates':
        return (
          <CertificateManager
            certificates={certificates}
            onAddCertificate={handleAddCertificate}
          />
        )
      default:
        return <div>Tab not found</div>
    }
  }

  return (
    <div className="h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased relative selection:bg-blue-600 selection:text-white overflow-hidden">

      {/* Top Banner Alert System */}
      {alertSuccess && (
        <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs px-6 py-2.5 text-center font-bold sticky top-0 z-50 animate-slideDown">
          🚀 SUCCESS: {alertSuccess}
        </div>
      )}
      {alertError && (
        <div className="bg-rose-50 border-b border-rose-200 text-rose-800 text-xs px-6 py-2.5 text-center font-bold sticky top-0 z-50 animate-slideDown">
          ⚠️ ERROR: {alertError}
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">

        {/* Sidebar Panel - Collapsible */}
        <aside className={`bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 lg:h-full transition-all duration-300 ease-in-out ${sidebarCollapsed ? 'w-[64px]' : 'w-full lg:w-60'}`}>
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            {/* Brand Header */}
            <div className={`h-16 flex items-center border-b border-slate-200 shrink-0 transition-all duration-300 ${sidebarCollapsed ? 'justify-center' : 'justify-start px-5'}`}>
              <img 
                src={logoImg} 
                alt="ITI Logo" 
                className={`${sidebarCollapsed ? 'w-10 h-10 p-1' : 'h-10 w-auto'} object-contain transition-all duration-300 shrink-0`} 
              />
            </div>

            {/* Sidebar Navigation - Scrollable Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <nav className="p-3.5 space-y-2">
                {[
                  {
                    id: 'dashboard', label: 'College Overview', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
                      </svg>
                    )
                  },
                  {
                    id: 'students', label: 'Student Directory', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    )
                  },
                  {
                    id: 'trades', label: 'Trades & Faculty', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    )
                  },
                  {
                    id: 'attendance', label: 'Daily Attendance', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 00-2 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    )
                  },
                  {
                    id: 'marks', label: 'Marks Gradebook', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )
                  },
                  {
                    id: 'fees', label: 'Fee Accounts', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )
                  },
                  {
                    id: 'placements', label: 'Placement Cell', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    )
                  },
                  {
                    id: 'inventory', label: 'Tool Room Stock', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                      </svg>
                    )
                  },
                  {
                    id: 'schedule', label: 'Timetable & Exams', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    )
                  },
                  {
                    id: 'library', label: 'Library Books', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    )
                  },
                  {
                    id: 'payroll', label: 'Staff Payroll', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    )
                  },
                  {
                    id: 'admissions', label: 'Admissions Lead', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                    )
                  },
                  {
                    id: 'notices', label: 'Notice Board', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                      </svg>
                    )
                  },
                  {
                    id: 'certificates', label: 'Documents Desk', icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )
                  }
                ].map((tab) => {
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      title={sidebarCollapsed ? tab.label : ''}
                      className={`w-full group flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all duration-200 rounded-[3px] border-l-[3px] ${
                        sidebarCollapsed ? 'justify-center px-0 py-3 border-l-transparent' : 'px-3 py-2.5 text-left'
                      } ${isActive
                          ? 'border-l-red-500 bg-blue-50/60 text-blue-700 font-extrabold'
                          : 'border-l-transparent text-slate-500 hover:border-l-red-500 hover:bg-slate-100/70 hover:text-slate-800'
                        }`}
                    >
                      <span className={`shrink-0 transition-colors duration-200 ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                        }`}>
                        {tab.icon}
                      </span>
                      {!sidebarCollapsed && <span className="whitespace-nowrap leading-none">{tab.label}</span>}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Sidebar Logout Button - Red (Fixed at bottom) */}
          <div className="p-3 border-t border-slate-100 bg-slate-50/30 shrink-0">
            <button
              onClick={() => {
                setAlertSuccess('Logging out... Redirecting to login portal.');
                setTimeout(() => setAlertSuccess(''), 3000);
              }}
              title={sidebarCollapsed ? 'Logout' : ''}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-red-500 hover:bg-red-600 border border-red-500 hover:border-red-600 text-white transition-all duration-200 rounded-[3px] cursor-pointer uppercase tracking-wider shadow-sm shadow-red-500/30"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {!sidebarCollapsed && <span className="whitespace-nowrap">Logout System</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Pane */}
        <div className="flex-grow flex flex-col min-w-0 bg-white overflow-hidden h-full">

          {/* Header */}
          <header className="h-16 border-b border-slate-200 bg-white px-5 flex items-center justify-between shrink-0 shadow-sm/5 z-30">
            <div className="flex items-center gap-3">
              {/* Hamburger Menu Toggle */}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                className="flex flex-col justify-center items-center w-9 h-9 rounded-full hover:bg-slate-100 transition-all duration-200 cursor-pointer gap-[5px] shrink-0 group"
              >
                <span className={`block h-[2px] bg-slate-500 group-hover:bg-slate-700 transition-all duration-300 ${sidebarCollapsed ? 'w-5' : 'w-5'}`}></span>
                <span className={`block h-[2px] bg-slate-500 group-hover:bg-slate-700 transition-all duration-300 ${sidebarCollapsed ? 'w-3' : 'w-5'}`}></span>
                <span className={`block h-[2px] bg-slate-500 group-hover:bg-slate-700 transition-all duration-300 ${sidebarCollapsed ? 'w-4' : 'w-5'}`}></span>
              </button>
              <span className="text-sm text-slate-500 font-medium">
                Welcome, <span className="font-extrabold text-slate-800">Admin ITI</span>
              </span>
            </div>

            {/* Middle: Global Search Bar */}
            <div className="hidden lg:flex items-center relative group w-80">
              <svg className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none group-focus-within:text-blue-500 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="global-search-input"
                type="text"
                placeholder="Search students, roll numbers, courses..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="w-full bg-slate-50/70 hover:bg-slate-100/90 focus:bg-white border border-slate-200/80 focus:border-blue-500 rounded-full pl-10 pr-10 py-2 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200 shadow-xs"
              />
              <div className="absolute right-3 flex items-center pointer-events-none">
                <kbd className="h-4.5 min-w-[18px] inline-flex items-center justify-center text-[9px] font-bold font-mono text-slate-400 bg-white border border-slate-200 rounded px-1 shadow-2xs">K</kbd>
              </div>
            </div>

            {/* Right side: Tools, Notification, Profile */}
            <div className="flex items-center gap-4">

              {/* Notification Button */}
              <div className="relative">
                <button
                  onClick={() => {
                    setIsNotificationOpen(!isNotificationOpen);
                    setIsProfileOpen(false);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 transition cursor-pointer relative"
                >
                  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                </button>

                {isNotificationOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotificationOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-[10px] shadow-lg py-2 z-50 animate-fadeIn text-xs">
                      <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                        <span className="font-bold text-slate-800 uppercase tracking-wider">Notifications</span>
                        <span className="text-[10px] font-bold text-blue-600 cursor-pointer hover:text-blue-500" onClick={() => {
                          setAlertSuccess('All notifications marked read.');
                          setIsNotificationOpen(false);
                          setTimeout(() => setAlertSuccess(''), 3000);
                        }}>Mark all read</span>
                      </div>

                      <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                        <div className="p-3 hover:bg-slate-50 cursor-pointer transition">
                          <span className="block font-bold text-slate-700">New Admission Enrolled</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">Student Pooja Kumari enrolled in COPA.</span>
                        </div>
                        <div className="p-3 hover:bg-slate-50 cursor-pointer transition">
                          <span className="block font-bold text-slate-700">Attendance Missing</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">Attendance sheet has not been marked for Electrician Trade today.</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setIsProfileOpen(!isProfileOpen);
                    setIsNotificationOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-3 py-1.5 hover:bg-slate-50 rounded-full transition cursor-pointer select-none bg-transparent"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold flex items-center justify-center text-xs shadow-sm shadow-blue-500/20 tracking-wider">
                    AI
                  </div>
                  <div className="text-left hidden sm:block">
                    <span className="block text-xs font-bold text-slate-800 leading-none mb-0.5">Admin ITI</span>
                    <span className="block text-[9px] text-slate-400 font-bold leading-none">Super Administrator</span>
                  </div>
                  <svg className="w-3.5 h-3.5 text-slate-400 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-[10px] shadow-lg py-1.5 z-50 animate-fadeIn">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <span className="block text-xs font-bold text-slate-800">Admin User</span>
                        <span className="block text-[10px] text-slate-400">admin@iti-college.edu</span>
                      </div>

                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          setAlertSuccess('Viewing My Profile Details...');
                          setTimeout(() => setAlertSuccess(''), 3000);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition flex items-center gap-2 cursor-pointer font-semibold"
                      >
                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        My Profile
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          setAlertSuccess('Logging out... Redirecting to login page.');
                          setTimeout(() => setAlertSuccess(''), 3000);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition flex items-center gap-2 cursor-pointer border-t border-slate-100 font-bold"
                      >
                        <svg className="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Tab Content Canvas */}
          <div className="flex-grow p-5 overflow-y-auto">
            {!connectionStatus.connected ? (
              <div className="max-w-md mx-auto my-16 bg-white border border-slate-200 p-8 text-center space-y-6 rounded-[10px] shadow-sm">
                <div className="w-12 h-12 rounded-[10px] bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center font-bold text-lg mx-auto animate-bounce">
                  ⚠️
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Backend Connection Offline</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    The ITI Software is decoupled and relies on a PHP Laravel backend API running on <code className="text-slate-700 bg-slate-100 px-1 py-0.5 rounded">http://127.0.0.1:8000</code>.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 text-left font-mono text-[11px] text-slate-500 rounded-[10px]">
                  <span className="text-slate-400"># Start your backend API server:</span>
                  <br />
                  <span className="text-blue-600">cd</span> backend
                  <br />
                  <span className="text-violet-600">php</span> artisan serve
                </div>
                <button
                  onClick={loadCoreData}
                  className="px-6 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] cursor-pointer uppercase tracking-wider"
                >
                  Retry Connection
                </button>
              </div>
            ) : (
              renderActiveTab()
            )}
          </div>

        </div>

      </div>

      {/* Footer */}
      <footer className="h-10 bg-[#f8fafc] border-t border-slate-200/80 px-8 flex items-center justify-between text-[10px] text-slate-400 shrink-0">
        <span>&copy; 2026 ITI College. All rights reserved.</span>
        <span>Institutional Management Suite v1.0</span>
      </footer>

    </div>
  )
}

export default App
