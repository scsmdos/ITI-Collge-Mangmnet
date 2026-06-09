import React, { useState, useEffect } from 'react'

export default function ScheduleManager({ schedules, trades, instructors, onAddSchedule, onDeleteSchedule }) {
  const [showFormModal, setShowFormModal] = useState(false)
  const [selectedTradeId, setSelectedTradeId] = useState('')
  const [selectedInstructorId, setSelectedInstructorId] = useState('')
  const [subjectName, setSubjectName] = useState('')
  const [dayOfWeek, setDayOfWeek] = useState('Monday')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [roomNo, setRoomNo] = useState('')
  const [sessionType, setSessionType] = useState('Class')
  
  const [tradeFilter, setTradeFilter] = useState('All')
  const [dayFilter, setDayFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  const daysList = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const handleCloseModal = () => {
    setSelectedTradeId('')
    setSelectedInstructorId('')
    setSubjectName('')
    setDayOfWeek('Monday')
    setStartTime('')
    setEndTime('')
    setRoomNo('')
    setSessionType('Class')
    setShowFormModal(false)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!selectedTradeId || !selectedInstructorId || !subjectName || !startTime || !endTime || !roomNo) return;

    setLoading(true)
    const success = await onAddSchedule({
      trade_id: selectedTradeId,
      instructor_id: selectedInstructorId,
      subject_name: subjectName,
      day_of_week: dayOfWeek,
      start_time: startTime,
      end_time: endTime,
      room_no: roomNo,
      type: sessionType
    })

    if (success) {
      handleCloseModal()
    }
    setLoading(false)
  }

  // Filter schedules list
  const filteredSchedules = schedules.filter(item => {
    const matchesTrade = tradeFilter === 'All' || item.trade_id === parseInt(tradeFilter)
    const matchesDay = dayFilter === 'All' || item.day_of_week === dayFilter
    const matchesSearch = !searchQuery || 
      item.subject_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.instructor?.name && item.instructor.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.trade?.name && item.trade.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.room_no && item.room_no.toLowerCase().includes(searchQuery.toLowerCase()))
      
    return matchesTrade && matchesDay && matchesSearch
  })

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Unified Top Action Bar with Register Button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        <div className="flex flex-col">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Academic Timetable & Schedules</h3>
          <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Manage trade lectures, workshop practical sessions, and exam timetables</p>
        </div>
        <button
          onClick={() => setShowFormModal(true)}
          className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-blue-700 hover:text-indigo-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider w-full sm:w-auto justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
        >
          Schedule Class / Exam
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-205 rounded-[12px] p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row gap-4">
          
          {/* Search box */}
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Search schedule by subject, instructor name, room location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2.5 pl-9 text-slate-855 focus:outline-none focus:border-blue-500/50 rounded-[8px] transition duration-150"
            />
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Trade Filter */}
          <div className="w-full lg:w-56">
            <select 
              value={tradeFilter}
              onChange={(e) => setTradeFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-xs px-3.5 py-2.5 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
            >
              <option value="All">All Trades</option>
              {trades.map(trade => (
                <option key={trade.id} value={trade.id}>{trade.code} - {trade.name}</option>
              ))}
            </select>
          </div>

          {/* Day Filter */}
          <div className="w-full lg:w-56">
            <select 
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-xs px-3.5 py-2.5 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
            >
              <option value="All">All Days (Mon - Sat)</option>
              {daysList.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Timetable List Grid */}
      <div>
        {filteredSchedules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSchedules.map((item) => {
              const isPractical = item.type === 'Practical'
              const isExam = item.type === 'Exam'
              
              return (
                <div 
                  key={item.id} 
                  className={`bg-gradient-to-br from-white via-white to-slate-50/20 border rounded-[12px] p-5 shadow-2xs hover:shadow-md group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden ${
                    isPractical 
                      ? 'border-violet-200 hover:border-violet-400' 
                      : isExam 
                      ? 'border-rose-200 hover:border-rose-400' 
                      : 'border-blue-200 hover:border-blue-400'
                  }`}
                >
                  {/* Top line indicator */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                    isPractical ? 'bg-violet-500' : isExam ? 'bg-rose-500' : 'bg-blue-500'
                  }`} />
                  
                  <div className="flex justify-between items-start mt-1.5">
                    <div>
                      <span className={`inline-block px-2.5 py-0.5 text-[8px] font-black border uppercase tracking-wider rounded-[10px] mb-2.5 ${
                        isPractical
                          ? 'bg-violet-50 border-violet-100 text-violet-700'
                          : isExam
                          ? 'bg-rose-50 border-rose-100 text-rose-700'
                          : 'bg-blue-50 border-blue-100 text-blue-700'
                      }`}>
                        {item.type === 'Class' ? 'Classroom Lecture' : item.type === 'Practical' ? 'Workshop Practical' : 'Exam Schedule'}
                      </span>
                      <h4 className="text-xs font-black text-slate-800 group-hover:text-blue-900 transition-colors leading-snug line-clamp-2 select-text">{item.subject_name}</h4>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.75 rounded-[8px] shrink-0 font-mono select-none">
                        {item.day_of_week}
                      </span>
                      <button 
                        onClick={() => { if (window.confirm('Are you sure you want to delete this schedule?')) onDeleteSchedule(item.id) }}
                        className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-1 rounded-full transition-colors cursor-pointer"
                        title="Delete Schedule"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 items-center select-none">
                    <span className="inline-block bg-slate-50 border border-slate-200 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                      {item.trade?.code || 'GEN'}
                    </span>
                    <span className="inline-block bg-slate-50 border border-slate-200 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                      📍 {item.room_no}
                    </span>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-500 select-none">
                    <div className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-extrabold text-slate-700 font-mono">{item.start_time} - {item.end_time}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center font-black text-[9px] text-slate-600 border border-slate-200 uppercase shrink-0">
                        {item.instructor?.name ? item.instructor.name.charAt(0) : 'I'}
                      </div>
                      <span className="font-bold text-slate-500 block truncate max-w-[90px]" title={item.instructor?.name}>
                        {item.instructor?.name}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-[12px] p-16 text-center text-slate-400 font-medium shadow-xs">
            <div className="flex flex-col items-center justify-center space-y-2">
              <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-bold text-slate-400">No schedules registered for the selected filters.</span>
            </div>
          </div>
        )}
      </div>

      {/* Register Class / Exam Modal Dialog */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-md w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Schedule Class / Exam</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Add a new lecture, practical, or examination slot</p>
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

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade/Course *</label>
                <select
                  required
                  value={selectedTradeId}
                  onChange={(e) => setSelectedTradeId(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                >
                  <option value="">-- Select Trade --</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id}>
                      {trade.name} ({trade.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Instructor / Staff *</label>
                <select
                  required
                  value={selectedInstructorId}
                  onChange={(e) => setSelectedInstructorId(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                >
                  <option value="">-- Choose Staff --</option>
                  {instructors.map(inst => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name} ({inst.trade?.code || 'GEN'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="e.g. Workshop Calculation & Science"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Day of Week *</label>
                  <select
                    required
                    value={dayOfWeek}
                    onChange={(e) => setDayOfWeek(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                  >
                    {daysList.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Session Type *</label>
                  <select
                    required
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                  >
                    <option value="Class">Classroom Lecture</option>
                    <option value="Practical">Workshop Practical</option>
                    <option value="Exam">Assessment / Exam</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Start Time *</label>
                  <input
                    type="text"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. 09:00 AM"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">End Time *</label>
                  <input
                    type="text"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. 11:00 AM"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Room / Location *</label>
                <input
                  type="text"
                  required
                  value={roomNo}
                  onChange={(e) => setRoomNo(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="e.g. Lab 2 or Electrician Workshop"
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
                  {loading ? 'Scheduling...' : 'Schedule Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
