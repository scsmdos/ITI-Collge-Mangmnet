import React, { useState, useEffect } from 'react'

export default function PayrollManager({ payrolls, onAddPayroll, onDeletePayroll }) {
  const [showFormModal, setShowFormModal] = useState(false)
  const [staffName, setStaffName] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [designation, setDesignation] = useState('')
  const [department, setDepartment] = useState('')
  const [basicSalary, setBasicSalary] = useState('25000')
  const [da, setDa] = useState('3750')
  const [hra, setHra] = useState('5000')
  const [ta, setTa] = useState('1500')
  const [pfDeduction, setPfDeduction] = useState('2500')
  const [otherDeduction, setOtherDeduction] = useState('0')
  const [monthYear, setMonthYear] = useState('June 2026')
  const [paymentStatus, setPaymentStatus] = useState('Pending')
  const [paymentMode, setPaymentMode] = useState('Bank Transfer')
  const [paymentDate, setPaymentDate] = useState('')
  const [remarks, setRemarks] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  const [sortBy, setSortBy] = useState('employee_name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Net salary calc for form
  const nBasic = parseFloat(basicSalary || 0)
  const nDa = parseFloat(da || 0)
  const nHra = parseFloat(hra || 0)
  const nTa = parseFloat(ta || 0)
  const nPf = parseFloat(pfDeduction || 0)
  const nOther = parseFloat(otherDeduction || 0)
  const calculatedNetSalary = nBasic + nDa + nHra + nTa - nPf - nOther

  // Stats
  const totalPayroll = payrolls.reduce((sum, item) => sum + parseFloat(item.net_salary || 0), 0)
  const totalPaid = payrolls.filter(item => item.payment_status === 'Paid').reduce((sum, item) => sum + parseFloat(item.net_salary || 0), 0)
  const totalPending = payrolls.filter(item => item.payment_status === 'Pending').reduce((sum, item) => sum + parseFloat(item.net_salary || 0), 0)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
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
    setShowFormModal(false)
  }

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
    if (success) handleCloseModal()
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

  const sortedPayrolls = [...filteredPayrolls].sort((a, b) => {
    let valA, valB
    if (sortBy === 'staff_name') { valA = (a.staff_name || '').toLowerCase(); valB = (b.staff_name || '').toLowerCase() }
    else if (sortBy === 'employee_id') { valA = (a.employee_id || '').toLowerCase(); valB = (b.employee_id || '').toLowerCase() }
    else if (sortBy === 'net_salary') { valA = parseFloat(a.net_salary || 0); valB = parseFloat(b.net_salary || 0) }
    else if (sortBy === 'month_year') { valA = (a.month_year || '').toLowerCase(); valB = (b.month_year || '').toLowerCase() }
    else if (sortBy === 'payment_status') { valA = (a.payment_status || '').toLowerCase(); valB = (b.payment_status || '').toLowerCase() }
    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const totalItemsCount = sortedPayrolls.length
  const totalPages = Math.ceil(totalItemsCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItemsCount)
  const paginatedPayrolls = sortedPayrolls.slice(startIndex, startIndex + itemsPerPage)

  const toggleSort = (field) => {
    if (sortBy === field) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDirection('asc') }
  }

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-600 to-teal-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Staff Payroll & Salary Register</h3>
            <p className="text-[10px] text-emerald-100 font-bold opacity-85 mt-0.5">Track monthly salary slips, allowances, deductions, and payment clearance status</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowFormModal(true)}
              className="w-8 h-8 rounded-full bg-white text-emerald-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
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
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-emerald-700 hover:text-teal-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Post Payslip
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Payroll Cost</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">₹{totalPayroll.toLocaleString('en-IN')}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Sum of all generated salaries</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Paid Salary</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">₹{totalPaid.toLocaleString('en-IN')}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Transferred and cleared amount</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/70 via-white to-amber-50/30 border border-amber-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-amber-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-amber-100 text-amber-800 border border-amber-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Pending Clearance</span>
              <span className="text-2xl font-bold text-amber-900 font-mono leading-tight mt-0.5 block">₹{totalPending.toLocaleString('en-IN')}</span>
              <span className="text-[9px] text-amber-600/70 font-semibold block mt-1">Salaries on hold / pending approval</span>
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
                <span className="w-1 h-3.5 bg-emerald-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Staff Payroll Ledger</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Monthly salary slips registry, allowances and deductions tracker</p>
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
                  placeholder="Search staff name, employee ID, department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-855 focus:outline-none focus:border-emerald-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="w-full sm:w-40">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-emerald-500/50 rounded-[8px] cursor-pointer"
                >
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('employee_id')}>
                    <div className="flex items-center space-x-1"><span>Emp ID / Name</span>{sortBy === 'employee_id' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('staff_name')}>
                    <div className="flex items-center space-x-1"><span>Role & Dept</span>{sortBy === 'staff_name' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Basic Salary</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Allowances / Ded.</th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('net_salary')}>
                    <div className="flex items-center space-x-1"><span>Net Salary</span>{sortBy === 'net_salary' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('month_year')}>
                    <div className="flex items-center space-x-1"><span>Month</span>{sortBy === 'month_year' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900" onClick={() => toggleSort('payment_status')}>
                    <div className="flex items-center justify-end space-x-1"><span>Payment</span>{sortBy === 'payment_status' && (sortDirection === 'asc' ? '▲' : '▼')}</div>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedPayrolls.length > 0 ? (
                  paginatedPayrolls.map((item) => {
                    const totalAllowances = parseFloat(item.da || 0) + parseFloat(item.hra || 0) + parseFloat(item.ta || 0)
                    const totalDeductions = parseFloat(item.pf_deduction || 0) + parseFloat(item.other_deduction || 0)
                    return (
                      <tr key={item.id} className="hover:bg-emerald-50/20 group transition-colors duration-150 text-slate-655">
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <div className="font-mono text-[10px] font-bold text-slate-400">{item.employee_id}</div>
                          <div className="font-semibold text-slate-800">{item.staff_name}</div>
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          <div className="font-medium text-slate-700">{item.designation}</div>
                          <div className="text-[10px] text-slate-400 uppercase font-bold">{item.department}</div>
                        </td>
                        <td className="py-1.5 px-3 font-mono font-bold text-slate-700 whitespace-nowrap">₹{parseFloat(item.basic_salary).toLocaleString('en-IN')}</td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-[10px]">
                          <div className="text-emerald-600 font-medium">+{totalAllowances.toLocaleString('en-IN')}</div>
                          <div className="text-rose-600 font-medium">-{totalDeductions.toLocaleString('en-IN')}</div>
                        </td>
                        <td className="py-1.5 px-3 font-bold font-mono text-slate-800 whitespace-nowrap">₹{parseFloat(item.net_salary).toLocaleString('en-IN')}</td>
                        <td className="py-1.5 px-3 font-semibold text-slate-500 whitespace-nowrap">{item.month_year}</td>
                        <td className="py-1.5 px-3 text-right whitespace-nowrap">
                          <div className="flex flex-col items-end">
                            <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] whitespace-nowrap min-w-[68px] text-center ${
                              item.payment_status === 'Paid'
                                ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                                : 'bg-amber-50 border-amber-250 text-amber-805'
                            }`}>
                              {item.payment_status}
                            </span>
                            {item.payment_status === 'Paid' && (
                              <span className="text-[8px] text-slate-400 mt-0.5 whitespace-nowrap">{item.payment_mode} ({item.payment_date})</span>
                            )}
                          </div>
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          <button
                            onClick={() => { if(window.confirm('Are you sure you want to delete this payroll record?')) onDeletePayroll(item.id) }}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Record"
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
                    <td colSpan="8" className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No payroll records found.</span>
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
                    currentPage === page ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black shadow-sm' : 'border border-slate-200 bg-white text-slate-655 hover:bg-slate-50'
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
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-lg w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">

            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Post Staff Payslip</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Record a new monthly salary slip for staff or instructor</p>
              </div>
              <button type="button" onClick={handleCloseModal}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-650">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Staff Full Name *</label>
                  <input type="text" required value={staffName} onChange={(e) => setStaffName(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. Sunil Kumar" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Employee ID *</label>
                  <input type="text" required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. EMP006" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Designation *</label>
                  <input type="text" required value={designation} onChange={(e) => setDesignation(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. Instructor" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Department *</label>
                  <input type="text" required value={department} onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. Fitter Trade" />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block mb-2">Salary Structure & Allowances</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Basic Salary (₹) *</label>
                    <input type="number" required value={basicSalary} onChange={(e) => setBasicSalary(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">DA Allowance (₹)</label>
                    <input type="number" value={da} onChange={(e) => setDa(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">HRA (₹)</label>
                    <input type="number" value={hra} onChange={(e) => setHra(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">TA (₹)</label>
                    <input type="number" value={ta} onChange={(e) => setTa(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block mb-2">Deductions</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">PF Deduction (₹)</label>
                    <input type="number" value={pfDeduction} onChange={(e) => setPfDeduction(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Other Deduction (₹)</label>
                    <input type="number" value={otherDeduction} onChange={(e) => setOtherDeduction(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center bg-emerald-50/40 p-3 rounded-[8px] border border-emerald-100">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Net Salary (Calculated):</span>
                <span className="text-base font-black text-emerald-700 font-mono">₹{calculatedNetSalary.toLocaleString('en-IN')}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Salary Month/Year *</label>
                  <input type="text" required value={monthYear} onChange={(e) => setMonthYear(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. June 2026" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Payment Status *</label>
                  <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
              </div>

              {paymentStatus === 'Paid' && (
                <div className="grid grid-cols-2 gap-4 border-l-2 border-emerald-500 pl-3 py-1 bg-emerald-50/20 rounded-[4px] animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Payment Mode</label>
                    <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer">
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Payment Date</label>
                    <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px]" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Remarks / Notes</label>
                <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-emerald-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="Optional notes" />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal}
                  className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="px-5 py-2.5 text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all uppercase tracking-wider hover:scale-[1.02] active:scale-95 duration-150 shadow-md shadow-emerald-500/10">
                  {loading ? 'Recording...' : 'Post Payslip'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

