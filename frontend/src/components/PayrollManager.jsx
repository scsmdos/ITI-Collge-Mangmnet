import React, { useState } from 'react'

export default function PayrollManager({ payrolls, onAddPayroll }) {
  const [staffName, setStaffName] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [designation, setDesignation] = useState('')
  const [department, setDepartment] = useState('')
  const [basicSalary, setBasicSalary] = useState('25000')
  const [da, setDa] = useState('3750') // Dearness Allowance (15% default)
  const [hra, setHra] = useState('5000') // House Rent Allowance (20% default)
  const [ta, setTa] = useState('1500') // Travel Allowance
  const [pfDeduction, setPfDeduction] = useState('2500') // Provident Fund (10% default)
  const [otherDeduction, setOtherDeduction] = useState('0')
  const [monthYear, setMonthYear] = useState('June 2026')
  const [paymentStatus, setPaymentStatus] = useState('Pending')
  const [paymentMode, setPaymentMode] = useState('Bank Transfer')
  const [paymentDate, setPaymentDate] = useState('')
  const [remarks, setRemarks] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  // Calculations for dynamic net salary in form
  const nBasic = parseFloat(basicSalary || 0)
  const nDa = parseFloat(da || 0)
  const nHra = parseFloat(hra || 0)
  const nTa = parseFloat(ta || 0)
  const nPf = parseFloat(pfDeduction || 0)
  const nOther = parseFloat(otherDeduction || 0)
  const calculatedNetSalary = nBasic + nDa + nHra + nTa - nPf - nOther

  // Total Summary Stats
  const totalPayroll = payrolls.reduce((sum, item) => sum + parseFloat(item.net_salary || 0), 0)
  const totalPaid = payrolls.filter(item => item.payment_status === 'Paid').reduce((sum, item) => sum + parseFloat(item.net_salary || 0), 0)
  const totalPending = payrolls.filter(item => item.payment_status === 'Pending').reduce((sum, item) => sum + parseFloat(item.net_salary || 0), 0)

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!staffName || !employeeId || !designation || !department) return

    setLoading(true)
    const success = await onAddPayroll({
      staff_name: staffName,
      employee_id: employeeId,
      designation,
      department,
      basic_salary: nBasic,
      da: nDa,
      hra: nHra,
      ta: nTa,
      pf_deduction: nPf,
      other_deduction: nOther,
      net_salary: calculatedNetSalary,
      month_year: monthYear,
      payment_status: paymentStatus,
      payment_date: paymentStatus === 'Paid' ? (paymentDate || new Date().toISOString().split('T')[0]) : null,
      payment_mode: paymentStatus === 'Paid' ? paymentMode : null,
      remarks: remarks || null
    })

    if (success) {
      setStaffName('')
      setEmployeeId('')
      setDesignation('')
      setDepartment('')
      setBasicSalary('25000')
      setDa('3750')
      setHra('5000')
      setTa('1500')
      setPfDeduction('2500')
      setOtherDeduction('0')
      setMonthYear('June 2026')
      setPaymentStatus('Pending')
      setPaymentDate('')
      setRemarks('')
    }
    setLoading(false)
  }

  const filteredPayrolls = payrolls.filter(item => {
    const matchesStatus = statusFilter === 'All' || item.payment_status === statusFilter
    const matchesSearch = 
      item.staff_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.employee_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.department.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Total Staff Payroll Cost</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">₹{totalPayroll.toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Sum of all generated salaries</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Total Paid Salary</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">₹{totalPaid.toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Transferred and cleared amount</span>
        </div>
        <div className="bg-amber-50/35 border border-amber-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Pending Payroll Clearance</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">₹{totalPending.toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Salaries on hold / pending approval</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payrolls Register Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Staff Payroll Ledger</h3>
                <p className="text-[10px] text-slate-400 whitespace-nowrap">Monthly salary slips registry, allowances and deductions tracker</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search staff, ID, department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-48 text-slate-700 transition"
                />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition whitespace-nowrap"
                >
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">Emp ID / Name</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Role & Dept</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Basic Salary</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Allowances / Ded.</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Net Salary</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Month</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayrolls.length > 0 ? (
                    filteredPayrolls.map((item) => {
                      const totalAllowances = parseFloat(item.da || 0) + parseFloat(item.hra || 0) + parseFloat(item.ta || 0)
                      const totalDeductions = parseFloat(item.pf_deduction || 0) + parseFloat(item.other_deduction || 0)
                      return (
                        <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-mono text-[10px] font-bold text-slate-400">{item.employee_id}</div>
                            <div className="font-semibold text-slate-800">{item.staff_name}</div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-medium text-slate-700">{item.designation}</div>
                            <div className="text-[10px] text-slate-400 uppercase font-bold">{item.department}</div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">₹{parseFloat(item.basic_salary).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap text-[10px]">
                            <div className="text-emerald-600 font-medium">+{totalAllowances.toLocaleString('en-IN')}</div>
                            <div className="text-rose-600 font-medium">-{totalDeductions.toLocaleString('en-IN')}</div>
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-800 whitespace-nowrap">₹{parseFloat(item.net_salary).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-500 whitespace-nowrap">{item.month_year}</td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="flex flex-col items-end">
                              <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] whitespace-nowrap ${
                                item.payment_status === 'Paid'
                                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                                  : 'bg-amber-50 border-amber-100 text-amber-700'
                              }`}>
                                {item.payment_status}
                              </span>
                              {item.payment_status === 'Paid' && (
                                <span className="text-[8px] text-slate-400 mt-0.5 whitespace-nowrap">{item.payment_mode} ({item.payment_date})</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400 font-medium whitespace-nowrap">No payroll records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Generate Payslip Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Record Staff Payslip</h3>
            <p className="text-[10px] text-slate-400 whitespace-nowrap">Post a new payroll sheet for staff or instructors</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Staff Full Name</label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. Sunil Kumar"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Employee ID</label>
                <input
                  type="text"
                  required
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. EMP006"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Designation</label>
                <input
                  type="text"
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. Instructor"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Department</label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. Fitter Trade"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block mb-2 whitespace-nowrap">Salary Structure & Allowances</span>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Basic Salary (₹)</label>
                  <input
                    type="number"
                    required
                    value={basicSalary}
                    onChange={(e) => setBasicSalary(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">DA Allowance (₹)</label>
                  <input
                    type="number"
                    value={da}
                    onChange={(e) => setDa(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">HRA Allowance (₹)</label>
                  <input
                    type="number"
                    value={hra}
                    onChange={(e) => setHra(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">TA Allowance (₹)</label>
                  <input
                    type="number"
                    value={ta}
                    onChange={(e) => setTa(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block mb-2 whitespace-nowrap">Deductions</span>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">PF Deduction (₹)</label>
                  <input
                    type="number"
                    value={pfDeduction}
                    onChange={(e) => setPfDeduction(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Other Deduction (₹)</label>
                  <input
                    type="number"
                    value={otherDeduction}
                    onChange={(e) => setOtherDeduction(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-[6px] border border-slate-200">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider whitespace-nowrap">Net Salary (Calculated):</span>
                <span className="text-base font-black text-blue-700 whitespace-nowrap">₹{calculatedNetSalary.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Salary Month/Year</label>
                <input
                  type="text"
                  required
                  value={monthYear}
                  onChange={(e) => setMonthYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. June 2026"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>

            {paymentStatus === 'Paid' && (
              <div className="grid grid-cols-2 gap-4 border-l-2 border-emerald-500 pl-3 py-1 bg-emerald-50/20 rounded-[4px] animate-fade-in">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Payment Date</label>
                  <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Remarks / Notes</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="Optional notes"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Recording...' : 'Post Payslip'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
