import React, { useState } from 'react'

export default function ScheduleManager({ schedules, trades, instructors, onAddSchedule }) {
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
  const [loading, setLoading] = useState(false)

  const daysList = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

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
      setSelectedTradeId('')
      setSelectedInstructorId('')
      setSubjectName('')
      setDayOfWeek('Monday')
      setStartTime('')
      setEndTime('')
      setRoomNo('')
      setSessionType('Class')
    }
    setLoading(false)
  }

  // Filter schedules list
  const filteredSchedules = schedules.filter(item => {
    const matchesTrade = tradeFilter === 'All' || item.trade_id === parseInt(tradeFilter)
    const matchesDay = dayFilter === 'All' || item.day_of_week === dayFilter
    return matchesTrade && matchesDay
  })

  return (
    <div className="space-y-6">
      
      {/* Timetable Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-[10px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Academic Timetable & Class Schedules</h3>
          <p className="text-[10px] text-slate-400">View and schedule theory, practical sessions and exams</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select 
            value={tradeFilter}
            onChange={(e) => setTradeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition"
          >
            <option value="All">All Trades</option>
            {trades.map(trade => (
              <option key={trade.id} value={trade.id}>{trade.name} ({trade.code})</option>
            ))}
          </select>
          <select 
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition"
          >
            <option value="All">All Days (Mon - Sat)</option>
            {daysList.map(day => (
              <option key={day} value={day}>{day}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timetable List */}
        <div className="lg:col-span-2 space-y-4">
          {filteredSchedules.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSchedules.map((item) => (
                <div key={item.id} className="bg-white border border-slate-200 rounded-[10px] p-4 shadow-xs hover:border-blue-200 transition relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`inline-block px-2 py-0.5 text-[8px] font-black border uppercase tracking-wider rounded-[10px] mb-2 ${
                        item.type === 'Practical'
                          ? 'bg-violet-50 border-violet-100 text-violet-700'
                          : item.type === 'Exam'
                          ? 'bg-rose-50 border-rose-100 text-rose-700'
                          : 'bg-blue-50 border-blue-100 text-blue-700'
                      }`}>
                        {item.type}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 leading-snug">{item.subject_name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                        {item.trade?.code} &bull; {item.room_no}
                      </p>
                    </div>
                    <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50/70 border border-blue-100/60 px-2 py-0.5 rounded-[10px]">
                      {item.day_of_week}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-semibold text-slate-700">{item.start_time} - {item.end_time}</span>
                    </div>
                    <span className="font-medium text-slate-400 italic">By {item.instructor?.name}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-[10px] p-12 text-center text-slate-400 font-medium shadow-xs">
              No schedules registered for the selected filters.
            </div>
          )}
        </div>

        {/* Schedule Entry Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Schedule Class / Exam</h3>
            <p className="text-[10px] text-slate-400">Add a classroom slot or practical session</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Trade/Course</label>
              <select
                required
                value={selectedTradeId}
                onChange={(e) => setSelectedTradeId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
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
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Instructor</label>
              <select
                required
                value={selectedInstructorId}
                onChange={(e) => setSelectedInstructorId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
              >
                <option value="">-- Choose Staff --</option>
                {instructors.map(inst => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name} ({inst.trade?.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Subject Name</label>
              <input
                type="text"
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="e.g. Workshop Calculation & Science"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Day of Week</label>
                <select
                  required
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  {daysList.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Session Type</label>
                <select
                  required
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Class">Classroom Lecture</option>
                  <option value="Practical">Workshop Practical</option>
                  <option value="Exam">Assessment / Exam</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start Time</label>
                <input
                  type="text"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. 09:00 AM"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End Time</label>
                <input
                  type="text"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. 11:00 AM"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Room / Workshop Location</label>
              <input
                type="text"
                required
                value={roomNo}
                onChange={(e) => setRoomNo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="e.g. Lab 2 or Electrician Workshop"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Entry'}
            </button>
          </form>
        </div>

      </div>

    </div>
  )
}
