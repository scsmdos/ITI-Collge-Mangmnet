import React, { useState, useEffect } from 'react'

export default function NoticeBoardManager({ notices, onAddNotice, onDeleteNotice }) {
  const [showFormModal, setShowFormModal] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('General')
  const [priority, setPriority] = useState('Normal')
  const [audience, setAudience] = useState('All')
  const [postedBy, setPostedBy] = useState('Principal Office')
  const [validTill, setValidTill] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [eventVenue, setEventVenue] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  const [sortBy, setSortBy] = useState('created_at')
  const [sortDirection, setSortDirection] = useState('desc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const todayStr = new Date().toISOString().split('T')[0]

  // Stats
  const activeNotices = notices.filter(item => {
    if (!item.is_active) return false
    if (item.valid_till && item.valid_till < todayStr) return false
    return true
  }).length

  const upcomingEvents = notices.filter(item =>
    item.category === 'Event' && item.event_date && item.event_date >= todayStr
  ).length

  const urgentCirculars = notices.filter(item =>
    ['Urgent', 'Important'].includes(item.priority)
  ).length

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, categoryFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
    setTitle('')
    setContent('')
    setCategory('General')
    setPriority('Normal')
    setAudience('All')
    setPostedBy('Principal Office')
    setValidTill('')
    setEventDate('')
    setEventVenue('')
    setShowFormModal(false)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!title || !content || !postedBy) return
    setLoading(true)
    const success = await onAddNotice({
      title,
      content,
      category,
      priority,
      audience,
      posted_by: postedBy,
      valid_till: validTill || null,
      event_date: category === 'Event' || category === 'Meeting' ? (eventDate || null) : null,
      event_venue: category === 'Event' || category === 'Meeting' ? (eventVenue || null) : null,
      is_active: true
    })
    if (success) handleCloseModal()
    setLoading(false)
  }

  const filteredNotices = notices.filter(item => {
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.posted_by.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const sortedNotices = [...filteredNotices].sort((a, b) => {
    let valA, valB
    if (sortBy === 'title') { valA = (a.title || '').toLowerCase(); valB = (b.title || '').toLowerCase() }
    else if (sortBy === 'category') { valA = (a.category || '').toLowerCase(); valB = (b.category || '').toLowerCase() }
    else if (sortBy === 'priority') { valA = (a.priority || '').toLowerCase(); valB = (b.priority || '').toLowerCase() }
    else if (sortBy === 'audience') { valA = (a.audience || '').toLowerCase(); valB = (b.audience || '').toLowerCase() }
    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const totalItemsCount = sortedNotices.length
  const totalPages = Math.ceil(totalItemsCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItemsCount)
  const paginatedNotices = sortedNotices.slice(startIndex, startIndex + itemsPerPage)

  const toggleSort = (field) => {
    if (sortBy === field) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDirection('asc') }
  }

  const priorityBadge = (priority) => {
    if (priority === 'Urgent') return 'bg-rose-50 border-rose-200 text-rose-700'
    if (priority === 'Important') return 'bg-amber-50 border-amber-200 text-amber-700'
    return 'bg-slate-50 border-slate-200 text-slate-600'
  }

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-rose-600 to-pink-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Notice Board & Circular Register</h3>
            <p className="text-[10px] text-rose-100 font-bold opacity-85 mt-0.5">Post official circulars, event schedules, holiday notices, and urgent student or staff announcements</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowFormModal(true)}
              className="w-8 h-8 rounded-full bg-white text-rose-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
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
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-rose-700 hover:text-pink-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Post New Notice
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Active Board Notices</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{activeNotices}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Currently live circulars</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Upcoming Events</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{upcomingEvents}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Activities scheduled on campus</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-50/70 via-white to-rose-50/30 border border-rose-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-rose-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-rose-100 text-rose-700 border border-rose-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Urgent Announcements</span>
              <span className="text-2xl font-bold text-rose-900 font-mono leading-tight mt-0.5 block">{urgentCirculars}</span>
              <span className="text-[9px] text-rose-600/70 font-semibold block mt-1">High-priority student or staff alerts</span>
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
                <span className="w-1 h-3.5 bg-rose-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Notice & Circular Register</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Manage official notifications, events and meeting alerts for students and staff</p>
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
                  placeholder="Search notice title, content, posted by..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-855 focus:outline-none focus:border-rose-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="w-full sm:w-44">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-rose-500/50 rounded-[8px] cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  <option value="General">General</option>
                  <option value="Exam">Exam</option>
                  <option value="Holiday">Holiday</option>
                  <option value="Event">Event</option>
                  <option value="Meeting">Meeting</option>
                  <option value="Circular">Circular</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('title')}>
                    <div className="flex items-center space-x-1"><span>Title & Category</span>{sortBy === 'title' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Content Summary</th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('audience')}>
                    <div className="flex items-center space-x-1"><span>Audience</span>{sortBy === 'audience' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('priority')}>
                    <div className="flex items-center space-x-1"><span>Priority</span>{sortBy === 'priority' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Expiry / Event</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Posted By</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedNotices.length > 0 ? (
                  paginatedNotices.map((item) => {
                    const isExpired = item.valid_till && item.valid_till < todayStr
                    return (
                      <tr key={item.id} className="hover:bg-rose-50/20 group transition-colors duration-150 text-slate-655">
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <div className="font-bold text-slate-800">{item.title}</div>
                          <span className="inline-block bg-slate-100 text-slate-600 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-[4px] mt-0.5">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 min-w-[200px] max-w-[280px]">
                          <p className="line-clamp-2 text-slate-500 leading-relaxed">{item.content}</p>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <span className="bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.5 rounded-[4px] text-[9px] font-bold uppercase">
                            {item.audience}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <span className={`inline-block px-2.5 py-0.75 rounded-[10px] text-[10px] font-bold border whitespace-nowrap min-w-[72px] text-center ${priorityBadge(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          {item.category === 'Event' || item.category === 'Meeting' ? (
                            <div className="text-[10px]">
                              <div className="font-bold text-slate-700">Date: {item.event_date || '-'}</div>
                              <div className="text-slate-400">At: {item.event_venue || '-'}</div>
                            </div>
                          ) : (
                            <div className="text-[10px] text-slate-500">
                              Valid Till: <span className={isExpired ? 'text-rose-500 font-bold' : ''}>{item.valid_till || 'Indefinite'}</span>
                            </div>
                          )}
                        </td>
                        <td className="py-1.5 px-3 text-right font-medium text-slate-800 whitespace-nowrap">{item.posted_by}</td>
                        <td className="py-1.5 px-3 text-right">
                          <button
                            onClick={() => { if(window.confirm('Are you sure you want to delete this notice?')) onDeleteNotice(item.id) }}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Notice"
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
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No circulars posted yet.</span>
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
                    currentPage === page ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white font-black shadow-sm' : 'border border-slate-200 bg-white text-slate-655 hover:bg-slate-50'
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
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Post New Circular / Event</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Add notices to students or staff dashboard circulars</p>
              </div>
              <button type="button" onClick={handleCloseModal}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-650">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Notice Title *</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="Notice headline title" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Notice Body Content *</label>
                <textarea required rows="4" value={content} onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] resize-none leading-relaxed"
                  placeholder="Write full notice details here..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="General">General</option>
                    <option value="Exam">Exam Schedule</option>
                    <option value="Holiday">Holiday Circular</option>
                    <option value="Event">Event</option>
                    <option value="Meeting">Staff Meeting</option>
                    <option value="Circular">Circular Info</option>
                    <option value="Urgent">Urgent Circular</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Target Audience</label>
                  <select value={audience} onChange={(e) => setAudience(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="All">All Members</option>
                    <option value="Students">Students Only</option>
                    <option value="Staff">Instructors / Staff</option>
                    <option value="Parents">Parents</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Posted By *</label>
                  <input type="text" required value={postedBy} onChange={(e) => setPostedBy(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                </div>
              </div>

              {(category === 'Event' || category === 'Meeting') ? (
                <div className="space-y-4 border-l-2 border-emerald-500 pl-3 py-1 bg-emerald-50/20 rounded-[4px] animate-fade-in">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Event Date *</label>
                      <input type="date" required value={eventDate} onChange={(e) => setEventDate(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Event Venue *</label>
                      <input type="text" required value={eventVenue} onChange={(e) => setEventVenue(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                        placeholder="e.g. IT Lab, Ground" />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Valid Till (Expiry Date)</label>
                  <input type="date" value={validTill} onChange={(e) => setValidTill(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-rose-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]" />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="px-5 py-2.5 text-xs font-black bg-rose-600 hover:bg-rose-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider hover:scale-[1.02] active:scale-95 duration-150 shadow-md shadow-rose-500/10">
                  {loading ? 'Posting...' : 'Post Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

