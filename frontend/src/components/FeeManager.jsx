import React, { useState } from 'react'

export default function FeeManager({ fees, students, onSaveFees }) {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [paidAmount, setPaidAmount] = useState('')
  const [totalAmount, setTotalAmount] = useState('12000') // Standard ITI annual fee
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  // Calculate stats
  const totalCollected = fees.reduce((sum, item) => sum + parseFloat(item.paid_amount), 0)
  const totalTarget = fees.reduce((sum, item) => sum + parseFloat(item.total_amount), 0)
  const totalOutstanding = totalTarget - totalCollected

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudentId || !paidAmount) return;

    setLoading(true)
    const success = await onSaveFees({
      student_id: selectedStudentId,
      total_amount: parseFloat(totalAmount),
      paid_amount: parseFloat(paidAmount)
    })

    if (success) {
      setSelectedStudentId('')
      setPaidAmount('')
    }
    setLoading(false)
  }

  // Filter students who don't have fee records or need updates
  const filteredFees = fees.filter(item => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter
    const matchesSearch = 
      item.student?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student?.roll_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student?.trade?.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  return (
    <div className="space-y-6">
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Fee Target</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">₹{totalTarget.toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Expected annual collection</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Collected</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">₹{totalCollected.toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Fees recorded in accounts</span>
        </div>
        <div className="bg-rose-50/35 border border-rose-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Outstanding Balance</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">₹{totalOutstanding.toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Remaining balance to collect</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Fees Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Fees Register</h3>
                <p className="text-[10px] text-slate-400">Manage student annual tuition accounts</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search student or roll..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-48 text-slate-700 transition"
                />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition"
                >
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3">Roll No</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Trade</th>
                    <th className="py-2.5 px-3">Annual Fee</th>
                    <th className="py-2.5 px-3">Paid Amount</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredFees.length > 0 ? (
                    filteredFees.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-500">{item.student?.roll_no}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{item.student?.name}</td>
                        <td className="py-2.5 px-3 text-[10px] uppercase font-bold text-slate-500">{item.student?.trade?.code}</td>
                        <td className="py-2.5 px-3">₹{parseFloat(item.total_amount).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 px-3">₹{parseFloat(item.paid_amount).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] ${
                            item.status === 'Paid'
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                              : item.status === 'Partial'
                              ? 'bg-amber-50 border-amber-100 text-amber-700'
                              : 'bg-rose-50 border-rose-100 text-rose-700'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400 font-medium">No fee accounts found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Record Fee Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Collect Student Fee</h3>
            <p className="text-[10px] text-slate-400">Post or update a fee payment transaction</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Student</label>
              <select
                required
                value={selectedStudentId}
                onChange={(e) => {
                  setSelectedStudentId(e.target.value)
                  // Populate default total fee if exists
                  const existingFee = fees.find(f => f.student_id === parseInt(e.target.value))
                  if (existingFee) {
                    setPaidAmount(existingFee.paid_amount)
                    setTotalAmount(existingFee.total_amount)
                  } else {
                    setPaidAmount('')
                    setTotalAmount('12000')
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
              >
                <option value="">-- Choose Student --</option>
                {students.map(std => (
                  <option key={std.id} value={std.id}>
                    {std.roll_no} - {std.name} ({std.trade?.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course Annual Fee</label>
                <input
                  type="number"
                  required
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Total Fee"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Paid Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Paid Amount"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loading ? 'Recording...' : 'Update Fee Account'}
            </button>
          </form>
        </div>

      </div>

    </div>
  )
}
