import React, { useState } from 'react'

const getInitials = (name) => {
  const cleaned = name.replace(/^(Shri|Smt\.|Prof\.|Dr\.)\s+/i, '')
  return cleaned ? cleaned.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'IN'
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

const getTradeBadgeStyle = (code) => {
  const codes = {
    'ELEC': 'bg-amber-50 text-amber-700 border-amber-200/60',
    'FITT': 'bg-blue-50 text-blue-700 border-blue-200/60',
    'COPA': 'bg-purple-50 text-purple-700 border-purple-200/60',
    'WELD': 'bg-rose-50 text-rose-700 border-rose-200/60'
  }
  return codes[code?.toUpperCase()] || 'bg-slate-50 text-slate-700 border-slate-200/60'
}

const getTradeCardStyles = (code) => {
  const normalized = code?.toUpperCase()
  if (normalized === 'ELEC') {
    return {
      card: 'bg-gradient-to-br from-amber-50/60 via-white to-amber-50/30 border-amber-200 hover:border-amber-400 hover:shadow-amber-100/50',
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      text: 'text-amber-900',
      count: 'bg-amber-100/50 text-amber-800 border-amber-200/50',
      accent: 'bg-amber-500'
    }
  }
  if (normalized === 'FITT') {
    return {
      card: 'bg-gradient-to-br from-blue-50/60 via-white to-blue-50/30 border-blue-200 hover:border-blue-400 hover:shadow-blue-100/50',
      badge: 'bg-blue-100 text-blue-800 border-blue-200',
      text: 'text-blue-900',
      count: 'bg-blue-100/50 text-blue-800 border-blue-200/50',
      accent: 'bg-blue-500'
    }
  }
  if (normalized === 'COPA') {
    return {
      card: 'bg-gradient-to-br from-purple-50/60 via-white to-purple-50/30 border-purple-200 hover:border-purple-400 hover:shadow-purple-100/50',
      badge: 'bg-purple-100 text-purple-800 border-purple-200',
      text: 'text-purple-900',
      count: 'bg-purple-100/50 text-purple-800 border-purple-200/50',
      accent: 'bg-purple-500'
    }
  }
  if (normalized === 'WELD') {
    return {
      card: 'bg-gradient-to-br from-rose-50/60 via-white to-rose-50/30 border-rose-200 hover:border-rose-400 hover:shadow-rose-100/50',
      badge: 'bg-rose-100 text-rose-800 border-rose-200',
      text: 'text-rose-900',
      count: 'bg-rose-100/50 text-rose-800 border-rose-200/50',
      accent: 'bg-rose-500'
    }
  }
  return {
    card: 'bg-gradient-to-br from-slate-50/60 via-white to-slate-50/30 border-slate-200 hover:border-slate-400 hover:shadow-slate-100/50',
    badge: 'bg-slate-100 text-slate-800 border-slate-200',
    text: 'text-slate-900',
    count: 'bg-slate-100/50 text-slate-800 border-slate-200/50',
    accent: 'bg-slate-500'
  }
}

export default function TradeManager({ trades, instructors, onAddTrade, onDeleteTrade, onAddInstructor, onUpdateInstructor, onDeleteInstructor }) {
  const [showTradeForm, setShowTradeForm] = useState(false)
  const [showInstructorForm, setShowInstructorForm] = useState(false)
  const [showMobileActions, setShowMobileActions] = useState(false)

  // Trade Form State
  const [tradeName, setTradeName] = useState('')
  const [tradeCode, setTradeCode] = useState('')
  const [durationYears, setDurationYears] = useState('2')
  const [tradeError, setTradeError] = useState('')
  const [tradeSuccess, setTradeSuccess] = useState('')
  const [isTradeSubmitting, setIsTradeSubmitting] = useState(false)

  // Instructor Form State
  const [instName, setInstName] = useState('')
  const [instEmail, setInstEmail] = useState('')
  const [instPhone, setInstPhone] = useState('')
  const [instTradeId, setInstTradeId] = useState('')
  const [instError, setInstError] = useState('')
  const [instSuccess, setInstSuccess] = useState('')
  const [isInstSubmitting, setIsInstSubmitting] = useState(false)

  // Edit/Delete Instructor States
  const [isInstEditMode, setIsInstEditMode] = useState(false)
  const [editingInstructor, setEditingInstructor] = useState(null)
  const [showInstDeleteConfirm, setShowInstDeleteConfirm] = useState(false)
  const [instructorToDelete, setInstructorToDelete] = useState(null)

  // Edit/Delete Trade States
  const [showTradeDeleteConfirm, setShowTradeDeleteConfirm] = useState(false)
  const [tradeToDelete, setTradeToDelete] = useState(null)

  // Pagination State for Instructors
  const [currentInstPage, setCurrentInstPage] = useState(1)
  const instItemsPerPage = 20

  const handleTradeSubmit = async (e) => {
    e.preventDefault()
    if (!tradeName || !tradeCode || !durationYears) {
      setTradeError('Please fill out all required fields.')
      return
    }

    setTradeError('')
    setTradeSuccess('')
    setIsTradeSubmitting(true)

    try {
      const success = await onAddTrade({
        name: tradeName,
        code: tradeCode.toUpperCase(),
        duration_years: parseInt(durationYears)
      })

      if (success) {
        setTradeSuccess('New Trade Course registered successfully!')
        setTradeName('')
        setTradeCode('')
        setTimeout(() => {
          setShowTradeForm(false)
          setTradeSuccess('')
        }, 1500)
      } else {
        setTradeError('Failed to register Trade. Code may already exist.')
      }
    } catch (err) {
      setTradeError('Error saving trade.')
    } finally {
      setIsTradeSubmitting(false)
    }
  }

  const handleInstSubmit = async (e) => {
    e.preventDefault()
    if (!instName || !instTradeId) {
      setInstError('Name and Trade Assignment are required.')
      return
    }

    setInstError('')
    setInstSuccess('')
    setIsInstSubmitting(true)

    try {
      const payload = {
        name: instName,
        email: instEmail || null,
        phone: instPhone || null,
        trade_id: parseInt(instTradeId)
      }

      let success = false
      if (isInstEditMode && editingInstructor) {
        success = await onUpdateInstructor(editingInstructor.id, payload)
      } else {
        success = await onAddInstructor(payload)
      }

      if (success) {
        setInstSuccess(isInstEditMode ? 'Instructor details updated successfully!' : 'Instructor registered successfully!')
        setInstName('')
        setInstEmail('')
        setInstPhone('')
        setInstTradeId('')
        setTimeout(() => {
          setShowInstructorForm(false)
          setInstSuccess('')
          setIsInstEditMode(false)
          setEditingInstructor(null)
        }, 1500)
      } else {
        setInstError(isInstEditMode ? 'Failed to update instructor.' : 'Failed to register instructor.')
      }
    } catch (err) {
      setInstError('Error saving instructor details.')
    } finally {
      setIsInstSubmitting(false)
    }
  }

  const handleOpenInstEditModal = (instructor) => {
    setIsInstEditMode(true)
    setEditingInstructor(instructor)
    setInstName(instructor.name)
    setInstEmail(instructor.email || '')
    setInstPhone(instructor.phone || '')
    setInstTradeId(instructor.trade_id.toString())
    setInstError('')
    setInstSuccess('')
    setShowInstructorForm(true)
  }

  const handleInstDeleteClick = (instructor) => {
    setInstructorToDelete(instructor)
    setShowInstDeleteConfirm(true)
  }

  const handleConfirmInstDelete = async () => {
    if (!instructorToDelete) return
    try {
      const success = await onDeleteInstructor(instructorToDelete.id)
      if (success) {
        setShowInstDeleteConfirm(false)
        setInstructorToDelete(null)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleTradeDeleteClick = (e, trade) => {
    e.stopPropagation()
    setTradeToDelete(trade)
    setShowTradeDeleteConfirm(true)
  }

  const handleConfirmTradeDelete = async () => {
    if (!tradeToDelete) return
    try {
      const success = await onDeleteTrade(tradeToDelete.id)
      if (success) {
        setShowTradeDeleteConfirm(false)
        setTradeToDelete(null)
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Instructor Pagination Calculations
  const totalInstItems = instructors ? instructors.length : 0
  const totalInstPages = Math.ceil(totalInstItems / instItemsPerPage)
  const startInstIndex = (currentInstPage - 1) * instItemsPerPage
  const endInstIndex = Math.min(startInstIndex + instItemsPerPage, totalInstItems)
  const paginatedInstructors = instructors ? instructors.slice(startInstIndex, startInstIndex + instItemsPerPage) : []

  return (
    <div className="space-y-8">
      
      {/* Unified Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Academic Trades & Faculty Catalog</h3>
            <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Government approved technical courses, durations, and assigned instructors</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowMobileActions(!showMobileActions)}
              className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
        </div>

        <div className={`${showMobileActions ? 'flex' : 'hidden'} md:flex flex-col md:flex-row gap-3 items-center w-full md:w-auto md:justify-end animate-fade-in`}>
          <button
            onClick={() => {
              setShowTradeForm(true)
              setShowInstructorForm(false)
            }}
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-blue-700 hover:text-indigo-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider w-full sm:w-auto justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Register New Trade
          </button>
          <button
            onClick={() => {
              setShowInstructorForm(true)
              setShowTradeForm(false)
            }}
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-blue-700 hover:text-indigo-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider w-full sm:w-auto justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Add Instructor
          </button>
        </div>
      </div>

      {/* 1. Trades Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Trades Registry</span>
        </div>

        {/* Trades Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trades.map((trade) => {
            const styles = getTradeCardStyles(trade.code)
            return (
              <div 
                key={trade.id} 
                className={`border p-5 rounded-[12px] flex flex-col justify-between h-[150px] shadow-2xs hover:shadow-md transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 ${styles.card}`}
              >
                {/* Accent Top Bar */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${styles.accent}`} />

                <div>
                  <div className="flex justify-between items-center mb-2.5 mt-1 select-none">
                    <span className={`px-2.5 py-0.5 border text-[10px] font-black font-mono rounded-[8px] uppercase tracking-wider ${styles.badge}`}>
                      {trade.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400">
                        {trade.duration_years} Year{trade.duration_years > 1 ? 's' : ''} Course
                      </span>
                      <button
                        onClick={(e) => handleTradeDeleteClick(e, trade)}
                        className="w-5 h-5 rounded flex items-center justify-center text-rose-300 hover:text-white hover:bg-rose-500 transition-colors"
                        title="Delete Trade"
                      >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide line-clamp-2 mt-1.5 pr-2 group-hover:text-blue-900 transition-colors">
                    {trade.name}
                  </h4>
                </div>
                <div className="border-t border-slate-100 pt-3 mt-3 flex justify-between items-center text-[10px] text-slate-405 font-bold">
                  <span>Enrolled Students</span>
                  <span className={`px-2 py-0.5 border text-[10px] font-black rounded-[6px] ${styles.count}`}>
                    {trade.students_count ?? 0} Active
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 2. Instructors Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-1 h-3.5 bg-indigo-600 rounded-full"></span>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Faculty & Instructors Directory</span>
        </div>

        {/* Instructors Table */}
        <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-black text-[10px] tracking-wider select-none">
                  <th className="py-2.5 px-4 font-black">Instructor Name</th>
                  <th className="py-2.5 px-4 font-black">Email Contact</th>
                  <th className="py-2.5 px-4 font-black">Phone Number</th>
                  <th className="py-2.5 px-4 font-black">Assigned Trade Course</th>
                  <th className="py-2.5 px-4 text-right font-black">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedInstructors && paginatedInstructors.length > 0 ? (
                  paginatedInstructors.map((instructor) => (
                    <tr key={instructor.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                      <td className="py-2 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {/* Avatar (Initial) */}
                          <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-250 ${getAvatarBg(instructor.name)}`}>
                            {getInitials(instructor.name)}
                          </div>
                          <div className="flex flex-col truncate">
                            <span className="font-bold text-slate-800 group-hover:text-blue-755 transition-colors truncate" title={instructor.name}>
                              {instructor.name}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                        <span className="flex items-center gap-1.5 text-[11px] text-slate-605 font-semibold">
                          <svg className="w-3.5 h-3.5 text-blue-500 transition-colors duration-200 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {instructor.email || 'N/A'}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                        <span className="flex items-center gap-1.5 text-[10px] text-slate-405 font-semibold">
                          <svg className="w-3.5 h-3.5 text-emerald-500 transition-colors duration-200 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 00.099.283l-1.35 1.35a10.02 10.02 0 004.9 4.9l1.35-1.35a1 1 0 00.283-.099l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {instructor.phone || 'N/A'}
                        </span>
                      </td>
                      <td className="py-2 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.75 border font-mono font-black text-[10px] rounded-[10px] tracking-wide shadow-3xs uppercase ${getTradeBadgeStyle(instructor.trade?.code)}`}>
                            {instructor.trade?.code || 'GEN'}
                          </span>
                          <span className="font-bold text-slate-755 truncate max-w-[180px]" title={instructor.trade?.name || 'General'}>
                            {instructor.trade?.name || 'General'}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-4 text-right whitespace-nowrap">
                        <div className="flex justify-end items-center gap-1.5">
                          {/* Edit Action */}
                          <button
                            onClick={() => handleOpenInstEditModal(instructor)}
                            className="w-7 h-7 rounded-[5px] border border-amber-200 bg-amber-50 text-amber-605 hover:bg-amber-500 hover:text-white hover:border-amber-500 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-3xs"
                            title="Edit Instructor details"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          
                          {/* Delete Action */}
                          <button
                            onClick={() => handleInstDeleteClick(instructor)}
                            className="w-7 h-7 rounded-[5px] border border-rose-200 bg-rose-50 text-rose-605 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-3xs"
                            title="Delete Instructor record"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400 font-medium">No instructors registered yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {totalInstItems > 0 && (
            <div className="bg-slate-50 px-4.5 py-2 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none animate-fade-in">
              <span className="text-xs text-slate-555 font-bold">
                Showing <span className="font-extrabold text-slate-800">{startInstIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endInstIndex}</span> of <span className="font-extrabold text-slate-800">{totalInstItems}</span> instructors
              </span>

              <div className="flex gap-1.5 items-center">
                {/* Prev Button */}
                <button
                  onClick={() => setCurrentInstPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentInstPage === 1}
                  className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                  title="Previous Page"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                {/* Page Numbers */}
                {Array.from({ length: totalInstPages }, (_, i) => i + 1).map(page => {
                  const isActive = currentInstPage === page
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentInstPage(page)}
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
                  onClick={() => setCurrentInstPage(prev => Math.min(prev + 1, totalInstPages))}
                  disabled={currentInstPage === totalInstPages}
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
      </div>

      {/* Trade Registration Modal */}
      {showTradeForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-md w-full max-h-[85vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Register New Trade</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Add a new ITI course to the academic catalog</p>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setShowTradeForm(false)
                  setTradeError('')
                  setTradeSuccess('')
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
                title="Close"
              >
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleTradeSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Electrician, Fitter, Copa"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade Code *</label>
                <input
                  type="text"
                  placeholder="e.g. ELEC, FITT, COPA"
                  value={tradeCode}
                  onChange={(e) => setTradeCode(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Course Duration *</label>
                <select
                  value={durationYears}
                  onChange={(e) => setDurationYears(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-650 rounded-[8px] cursor-pointer"
                >
                  <option value="1">1 Year Course</option>
                  <option value="2">2 Year Course</option>
                  <option value="3">3 Year Course</option>
                </select>
              </div>

              {/* Status messages */}
              {(tradeError || tradeSuccess) && (
                <div className="pt-1">
                  {tradeError && <p className="text-rose-600 text-xs font-semibold">{tradeError}</p>}
                  {tradeSuccess && <p className="text-emerald-600 text-xs font-semibold">{tradeSuccess}</p>}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowTradeForm(false)
                    setTradeError('')
                    setTradeSuccess('')
                  }}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isTradeSubmitting}
                  className="px-5 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider"
                >
                  {isTradeSubmitting ? 'Registering...' : 'Save Trade'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Instructor Registration Modal */}
      {showInstructorForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-md w-full max-h-[85vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">{isInstEditMode ? 'Edit Trade Instructor' : 'Add Trade Instructor'}</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">{isInstEditMode ? 'Modify registration and course details for this instructor' : 'Register a new faculty member and assign a course'}</p>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setShowInstructorForm(false)
                  setIsInstEditMode(false)
                  setEditingInstructor(null)
                  setInstError('')
                  setInstSuccess('')
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
                title="Close"
              >
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleInstSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Prof. Kumar Sharma"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. name@iti.edu"
                  value={instEmail}
                  onChange={(e) => setInstEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. 9876543210"
                  value={instPhone}
                  onChange={(e) => setInstPhone(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Assign Trade *</label>
                <select
                  value={instTradeId}
                  onChange={(e) => setInstTradeId(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-655 rounded-[8px] cursor-pointer"
                >
                  <option value="">Select course...</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id}>{trade.name} ({trade.code})</option>
                  ))}
                </select>
              </div>

              {/* Status messages */}
              {(instError || instSuccess) && (
                <div className="pt-1">
                  {instError && <p className="text-rose-600 text-xs font-semibold">{instError}</p>}
                  {instSuccess && <p className="text-emerald-600 text-xs font-semibold">{instSuccess}</p>}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowInstructorForm(false)
                    setIsInstEditMode(false)
                    setEditingInstructor(null)
                    setInstError('')
                    setInstSuccess('')
                  }}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isInstSubmitting}
                  className="px-5 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider"
                >
                  {isInstSubmitting ? (isInstEditMode ? 'Updating...' : 'Registering...') : (isInstEditMode ? 'Save Details' : 'Save Instructor')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Instructor Delete Confirmation Modal */}
      {showInstDeleteConfirm && instructorToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-sm w-full p-6 relative animate-zoom-in">
            <div className="flex items-center gap-3.5 mb-4 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
                <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Confirm Delete</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Are you sure you want to delete instructor <span className="font-extrabold text-slate-800">"{instructorToDelete.name}"</span>?
              <br />
              <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider block mt-1.5">⚠️ This will delete the instructor and any associated schedule entries. This action cannot be undone.</span>
            </p>

            <div className="flex gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => { setShowInstDeleteConfirm(false); setInstructorToDelete(null); }}
                className="py-2 px-4 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[6px] cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmInstDelete}
                className="py-2 px-4.5 text-xs font-black bg-rose-600 hover:bg-rose-500 text-white rounded-[6px] cursor-pointer transition shadow-sm"
              >
                Delete Instructor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trade Delete Confirmation Modal */}
      {showTradeDeleteConfirm && tradeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-sm w-full p-6 relative animate-zoom-in">
            <div className="flex items-center gap-3.5 mb-4 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
                <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Confirm Delete</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Are you sure you want to delete trade <span className="font-extrabold text-slate-800">"{tradeToDelete.name} ({tradeToDelete.code})"</span>?
              <br />
              <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider block mt-1.5">⚠️ This will delete the trade. It cannot be deleted if active students are enrolled. This action cannot be undone.</span>
            </p>

            <div className="flex gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => { setShowTradeDeleteConfirm(false); setTradeToDelete(null); }}
                className="py-2 px-4 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[6px] cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmTradeDelete}
                className="py-2 px-4.5 text-xs font-black bg-rose-600 hover:bg-rose-500 text-white rounded-[6px] cursor-pointer transition shadow-sm"
              >
                Delete Trade
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

