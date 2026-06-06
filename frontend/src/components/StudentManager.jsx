import React, { useState } from 'react'

export default function StudentManager({ students, trades, onAddStudent }) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [tradeFilter, setTradeFilter] = useState('All')
  
  // Form State
  const [rollNo, setRollNo] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [tradeId, setTradeId] = useState('')
  const [batchYear, setBatchYear] = useState('2024-2026')
  const [status, setStatus] = useState('Active')
  
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rollNo || !name || !tradeId || !batchYear) {
      setFormError('Please fill out all required fields.')
      return
    }

    setFormError('')
    setFormSuccess('')
    setIsSubmitting(true)

    try {
      const success = await onAddStudent({
        roll_no: rollNo,
        name,
        email: email || null,
        phone: phone || null,
        trade_id: parseInt(tradeId),
        batch_year: batchYear,
        status
      })

      if (success) {
        setFormSuccess('Student admitted successfully!')
        // Reset Form
        setRollNo('')
        setName('')
        setEmail('')
        setPhone('')
        setTradeId('')
        // Hide form after delay
        setTimeout(() => {
          setShowAddForm(false)
          setFormSuccess('')
        }, 1500)
      } else {
        setFormError('Failed to enroll student. Roll number may already exist.')
      }
    } catch (err) {
      setFormError('Error submitting admission form.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.roll_no.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTrade = tradeFilter === 'All' || student.trade_id.toString() === tradeFilter
    return matchesSearch && matchesTrade
  })

  return (
    <div className="space-y-6">
      
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-blue-50 border border-blue-100 p-4 rounded-[5px] shadow-sm">
        <div className="flex flex-wrap gap-4 items-center w-full sm:w-auto">
          {/* Search bar */}
          <div className="relative flex-grow sm:flex-grow-0">
            <input
              type="text"
              placeholder="Search Roll No or Student Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-4 py-2.5 w-full sm:w-[280px] focus:outline-none text-slate-800 rounded-[5px]"
            />
          </div>
 
          {/* Trade Filter */}
          <div>
            <select
              value={tradeFilter}
              onChange={(e) => setTradeFilter(e.target.value)}
              className="bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3 py-2.5 focus:outline-none text-slate-600 rounded-[5px] cursor-pointer"
            >
              <option value="All">All Trades</option>
              {trades.map(trade => (
                <option key={trade.id} value={trade.id.toString()}>{trade.name} ({trade.code})</option>
              ))}
            </select>
          </div>
        </div>
 
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[5px] flex items-center gap-2 cursor-pointer uppercase tracking-wider w-full sm:w-auto justify-center shadow-sm shadow-blue-500/10"
        >
          {showAddForm ? 'Close Admission Panel' : 'New Admission'}
        </button>
      </div>

      {/* Admission Form Drawer */}
      {showAddForm && (
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-[10px] shadow-sm animate-fadeIn">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200">ITI Student Admission Form</h3>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Roll Number *</label>
              <input
                type="text"
                placeholder="e.g. ITI24E04"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name *</label>
              <input
                type="text"
                placeholder="Student full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Select Trade *</label>
              <select
                value={tradeId}
                onChange={(e) => setTradeId(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-600 rounded-[10px] cursor-pointer"
              >
                <option value="">Choose Trade Course...</option>
                {trades.map(trade => (
                  <option key={trade.id} value={trade.id}>{trade.name} ({trade.code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Contact Number</label>
              <input
                type="text"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Batch Year *</label>
              <input
                type="text"
                placeholder="e.g. 2024-2026"
                value={batchYear}
                onChange={(e) => setBatchYear(e.target.value)}
                required
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Enrollment Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-600 rounded-[10px] cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Dropout">Dropout</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-end justify-end gap-4">
              {formError && <p className="text-rose-600 text-xs font-semibold self-center mr-auto">{formError}</p>}
              {formSuccess && <p className="text-emerald-600 text-xs font-semibold self-center mr-auto">{formSuccess}</p>}
              
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-[10px] cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Enrolling...' : 'Submit Admission'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Directory Table */}
      <div className="bg-white border border-slate-200 p-6 rounded-[10px] shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6 pb-2 border-b border-slate-200">Student Directory Listing</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Trade Code</th>
                <th className="py-3 px-4">Trade Course</th>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{student.roll_no}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{student.name}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 font-mono font-semibold text-[10px] text-blue-600 rounded-[10px]">
                        {student.trade?.code || 'GEN'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{student.trade?.name || 'General Course'}</td>
                    <td className="py-3.5 px-4 text-slate-500">{student.batch_year}</td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      <div>{student.email || 'N/A'}</div>
                      <div className="text-[10px] text-slate-400">{student.phone || 'N/A'}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className={`inline-block px-2 py-0.5 text-[10px] font-bold border rounded-[10px] ${
                        student.status === 'Active' 
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                          : student.status === 'Completed'
                          ? 'bg-blue-50 border-blue-100 text-blue-700'
                          : 'bg-rose-50 border-rose-100 text-rose-700'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400 font-medium">No students match your query.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
