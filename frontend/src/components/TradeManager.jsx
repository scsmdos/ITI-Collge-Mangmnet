import React, { useState } from 'react'

export default function TradeManager({ trades, instructors, onAddTrade, onAddInstructor }) {
  const [showTradeForm, setShowTradeForm] = useState(false)
  const [showInstructorForm, setShowInstructorForm] = useState(false)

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
      const success = await onAddInstructor({
        name: instName,
        email: instEmail || null,
        phone: instPhone || null,
        trade_id: parseInt(instTradeId)
      })

      if (success) {
        setInstSuccess('Instructor registered successfully!')
        setInstName('')
        setInstEmail('')
        setInstPhone('')
        setInstTradeId('')
        setTimeout(() => {
          setShowInstructorForm(false)
          setInstSuccess('')
        }, 1500)
      } else {
        setInstError('Failed to register instructor.')
      }
    } catch (err) {
      setInstError('Error registering instructor.')
    } finally {
      setIsInstSubmitting(false)
    }
  }

  return (
    <div className="space-y-10">
      
      {/* 1. Trades Section */}
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-slate-50 border border-slate-200 p-4 rounded-[10px] shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Academic Trades Catalog</h3>
            <p className="text-xs text-slate-400">Government approved technical courses and durations</p>
          </div>
          <button
            onClick={() => {
              setShowTradeForm(!showTradeForm)
              setShowInstructorForm(false)
            }}
            className="px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] cursor-pointer uppercase tracking-wider shadow-sm shadow-blue-500/10"
          >
            {showTradeForm ? 'Close Catalog Form' : 'Register New Trade'}
          </button>
        </div>

        {/* Trade Form */}
        {showTradeForm && (
          <form onSubmit={handleTradeSubmit} className="bg-slate-50 border border-slate-200 p-6 rounded-[10px] shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6 animate-fadeIn">
            <div className="md:col-span-4 pb-2 border-b border-slate-200 mb-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Add New ITI Trade</span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade Title *</label>
              <input
                type="text"
                placeholder="e.g. Wireman"
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade Code *</label>
              <input
                type="text"
                placeholder="e.g. WIRE"
                value={tradeCode}
                onChange={(e) => setTradeCode(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Duration *</label>
              <select
                value={durationYears}
                onChange={(e) => setDurationYears(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-600 rounded-[10px] cursor-pointer"
              >
                <option value="1">1 Year Course</option>
                <option value="2">2 Year Course</option>
                <option value="3">3 Year Course</option>
              </select>
            </div>

            <div className="flex items-end justify-end gap-4">
              <button
                type="submit"
                disabled={isTradeSubmitting}
                className="w-full px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] cursor-pointer disabled:opacity-50 uppercase tracking-wider"
              >
                {isTradeSubmitting ? 'Registering...' : 'Save Trade'}
              </button>
            </div>

            <div className="md:col-span-4">
              {tradeError && <p className="text-rose-600 text-xs font-semibold">{tradeError}</p>}
              {tradeSuccess && <p className="text-emerald-600 text-xs font-semibold">{tradeSuccess}</p>}
            </div>
          </form>
        )}

        {/* Trades Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trades.map((trade) => (
            <div key={trade.id} className="bg-white border border-slate-200 p-5 rounded-[10px] flex flex-col justify-between h-[140px] hover:border-slate-300 hover:shadow-sm transition duration-150">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="px-2.5 py-0.5 bg-slate-50 border border-slate-200 text-[10px] font-bold font-mono text-blue-600 rounded-[10px]">
                    {trade.code}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {trade.duration_years} Year{trade.duration_years > 1 ? 's' : ''} Course
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide line-clamp-2">{trade.name}</h4>
              </div>
              <div className="border-t border-slate-100 pt-3 mt-3 flex justify-between items-center text-[10px] text-slate-400">
                <span>Enrolled Students</span>
                <span className="font-bold text-slate-700">{trade.students_count ?? 0} Active</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Instructors Section */}
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-slate-50 border border-slate-200 p-4 rounded-[10px] shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Faculty & Instructors</h3>
            <p className="text-xs text-slate-400">Class instructors assigned to respective trade courses</p>
          </div>
          <button
            onClick={() => {
              setShowInstructorForm(!showInstructorForm)
              setShowTradeForm(false)
            }}
            className="px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] cursor-pointer uppercase tracking-wider shadow-sm shadow-blue-500/10"
          >
            {showInstructorForm ? 'Close Registration' : 'Add Instructor'}
          </button>
        </div>

        {/* Instructor Form */}
        {showInstructorForm && (
          <form onSubmit={handleInstSubmit} className="bg-slate-50 border border-slate-200 p-6 rounded-[10px] shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6 animate-fadeIn">
            <div className="md:col-span-4 pb-2 border-b border-slate-200 mb-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Register New Trade Instructor</span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name *</label>
              <input
                type="text"
                placeholder="Instructor Name"
                value={instName}
                onChange={(e) => setInstName(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                placeholder="name@iti.edu"
                value={instEmail}
                onChange={(e) => setInstEmail(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Phone Number</label>
              <input
                type="text"
                placeholder="Contact Number"
                value={instPhone}
                onChange={(e) => setInstPhone(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Assign Trade *</label>
              <select
                value={instTradeId}
                onChange={(e) => setInstTradeId(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-600 rounded-[10px] cursor-pointer"
              >
                <option value="">Select course...</option>
                {trades.map(trade => (
                  <option key={trade.id} value={trade.id}>{trade.name} ({trade.code})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex justify-end gap-4 mt-2">
              {instError && <p className="text-rose-600 text-xs font-semibold mr-auto self-center">{instError}</p>}
              {instSuccess && <p className="text-emerald-600 text-xs font-semibold mr-auto self-center">{instSuccess}</p>}
              
              <button
                type="submit"
                disabled={isInstSubmitting}
                className="px-6 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] cursor-pointer disabled:opacity-50 uppercase tracking-wider"
              >
                {isInstSubmitting ? 'Registering...' : 'Save Instructor'}
              </button>
            </div>
          </form>
        )}

        {/* Instructors Table */}
        <div className="bg-white border border-slate-200 p-6 rounded-[10px] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Instructor Name</th>
                  <th className="py-3 px-4">Email Contact</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4 text-right">Assigned Trade Course</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {instructors && instructors.length > 0 ? (
                  instructors.map((instructor) => (
                    <tr key={instructor.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{instructor.name}</td>
                      <td className="py-3.5 px-4 font-mono">{instructor.email || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{instructor.phone || 'N/A'}</td>
                      <td className="py-3.5 px-4 text-right text-slate-400 font-bold">
                        <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 font-mono text-[10px] text-blue-600 uppercase rounded-[10px]">
                          {instructor.trade?.name || 'General'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-400 font-medium">No instructors registered yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  )
}
