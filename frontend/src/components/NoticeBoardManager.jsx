import React, { useState } from 'react'

export default function NoticeBoardManager({ notices, onAddNotice }) {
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

  const todayStr = new Date().toISOString().split('T')[0]

  // Calculations
  const activeNotices = notices.filter(item => {
    if (!item.is_active) return false
    if (item.valid_till && item.valid_till < todayStr) return false
    return true
  }).length

  const upcomingEvents = notices.filter(item => {
    return item.category === 'Event' && item.event_date && item.event_date >= todayStr
  }).length

  const urgentCirculars = notices.filter(item => {
    return ['Urgent', 'Important'].includes(item.priority)
  }).length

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

    if (success) {
      setTitle('')
      setContent('')
      setCategory('General')
      setPriority('Normal')
      setAudience('All')
      setPostedBy('Principal Office')
      setValidTill('')
      setEventDate('')
      setEventVenue('')
    }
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

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Active Board Notices</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{activeNotices}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Currently live circulars</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Upcoming Events / Meets</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{upcomingEvents}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Activities scheduled on campus</span>
        </div>
        <div className="bg-rose-50/35 border border-rose-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Urgent Announcements</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{urgentCirculars}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">High-priority student or staff alerts</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notices Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Notice & Circular Register</h3>
                <p className="text-[10px] text-slate-400 whitespace-nowrap">Manage official notifications, events and meeting alerts</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search notices, poster..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-48 text-slate-700 transition"
                />
                <select 
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition whitespace-nowrap"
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

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">Title & Category</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Content Summary</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Audience</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Priority</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Expiry/Event</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Posted By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredNotices.length > 0 ? (
                    filteredNotices.map((item) => {
                      const isExpired = item.valid_till && item.valid_till < todayStr
                      return (
                        <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-800 whitespace-nowrap">{item.title}</div>
                            <span className="inline-block bg-slate-100 text-slate-600 text-[8px] font-extrabold uppercase px-1.5 py-0.2 rounded-[4px] mt-0.5 whitespace-nowrap">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 min-w-[200px] max-w-[280px]">
                            <p className="line-clamp-2 text-slate-500 whitespace-normal leading-relaxed">{item.content}</p>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="font-medium text-slate-700 bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.2 rounded-[4px] text-[9px] whitespace-nowrap">
                              {item.audience}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`inline-block px-1.5 py-0.2 rounded-[4px] text-[9px] font-bold border whitespace-nowrap ${
                              item.priority === 'Urgent'
                                ? 'bg-rose-50 border-rose-100 text-rose-700 font-extrabold'
                                : item.priority === 'Important'
                                ? 'bg-amber-50 border-amber-100 text-amber-700'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {item.category === 'Event' || item.category === 'Meeting' ? (
                              <div className="text-[10px]">
                                <div className="font-bold text-slate-700 whitespace-nowrap">Date: {item.event_date || '-'}</div>
                                <div className="text-slate-400 whitespace-nowrap">At: {item.event_venue || '-'}</div>
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-500 whitespace-nowrap">
                                Valid Till: <span className={isExpired ? 'text-rose-500 font-bold' : ''}>{item.valid_till || 'Indefinite'}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right font-medium text-slate-800 whitespace-nowrap">
                            {item.posted_by}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400 font-medium whitespace-nowrap">No circulars posted yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Post Notice Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Post New Circular / Event</h3>
            <p className="text-[10px] text-slate-400 whitespace-nowrap">Add notices to students or staff dashboard circulars</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Notice Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="Notice headline title"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Notice Body Content</label>
              <textarea
                required
                rows="4"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition resize-none leading-relaxed"
                placeholder="Write full notice details here..."
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="General">General</option>
                  <option value="Exam">Exam Schedule</option>
                  <option value="Holiday">Holiday circular</option>
                  <option value="Event">Event</option>
                  <option value="Meeting">Staff Meeting</option>
                  <option value="Circular">Circular Info</option>
                  <option value="Urgent">Urgent Circular</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Target Audience</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="All">All Members</option>
                  <option value="Students">Students Only</option>
                  <option value="Staff">Instructors / Staff</option>
                  <option value="Parents">Parents</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Posted Author</label>
                <input
                  type="text"
                  required
                  value={postedBy}
                  onChange={(e) => setPostedBy(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
            </div>

            {(category === 'Event' || category === 'Meeting') ? (
              <div className="space-y-4 border-l-2 border-emerald-500 pl-3 py-1 bg-emerald-50/20 rounded-[4px] animate-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Event Date</label>
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Event Venue</label>
                    <input
                      type="text"
                      required
                      value={eventVenue}
                      onChange={(e) => setEventVenue(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                      placeholder="e.g. IT Lab, Ground"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Expiration Date (Valid Till)</label>
                <input
                  type="date"
                  value={validTill}
                  onChange={(e) => setValidTill(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Posting...' : 'Post Notice'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
