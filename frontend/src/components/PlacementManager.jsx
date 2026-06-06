import React, { useState } from 'react'

export default function PlacementManager({ placements, students, onAddPlacement }) {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobRole, setJobRole] = useState('')
  const [packageOrStipend, setPackageOrStipend] = useState('')
  const [status, setStatus] = useState('Placed') // Placed, Apprenticeship, In-Training
  const [placementDate, setPlacementDate] = useState(new Date().toISOString().split('T')[0])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  // Calculate statistics
  const totalRecruited = placements.length
  const totalJobs = placements.filter(p => p.status === 'Placed').length
  const totalApprenticeships = placements.filter(p => p.status === 'Apprenticeship').length

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudentId || !companyName || !jobRole || !packageOrStipend) return;

    setLoading(true)
    const success = await onAddPlacement({
      student_id: selectedStudentId,
      company_name: companyName,
      job_role: jobRole,
      package_or_stipend: packageOrStipend,
      status: status,
      placement_date: placementDate
    })

    if (success) {
      setSelectedStudentId('')
      setCompanyName('')
      setJobRole('')
      setPackageOrStipend('')
      setStatus('Placed')
      setPlacementDate(new Date().toISOString().split('T')[0])
    }
    setLoading(false)
  }

  // Filter placements list
  const filteredPlacements = placements.filter(p => {
    return (
      p.student?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.student?.roll_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.job_role.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })

  return (
    <div className="space-y-6">
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Recruited Students</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{totalRecruited}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Active recruitment records</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Full-time Job Placements</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{totalJobs}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-medium">Permanent employment offers</span>
        </div>
        <div className="bg-violet-50/35 border border-violet-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Industry Apprenticeships</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{totalApprenticeships}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Vocational training contracts</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Placements Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Placement & Apprenticeship Cell</h3>
                <p className="text-[10px] text-slate-400">Track company recruitment drives and student placements</p>
              </div>
              <input 
                type="text" 
                placeholder="Search company, student..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-56 text-slate-700 transition"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3">Roll No</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Trade</th>
                    <th className="py-2.5 px-3">Company Name</th>
                    <th className="py-2.5 px-3">Job Role</th>
                    <th className="py-2.5 px-3">Package/Stipend</th>
                    <th className="py-2.5 px-3 text-right">Offer Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPlacements.length > 0 ? (
                    filteredPlacements.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-500">{item.student?.roll_no}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{item.student?.name}</td>
                        <td className="py-2.5 px-3 text-[10px] uppercase font-bold text-slate-500">{item.student?.trade?.code}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{item.company_name}</td>
                        <td className="py-2.5 px-3 text-slate-500">{item.job_role}</td>
                        <td className="py-2.5 px-3 text-slate-800">{item.package_or_stipend}</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] ${
                            item.status === 'Placed'
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                              : item.status === 'Apprenticeship'
                              ? 'bg-violet-50 border-violet-100 text-violet-700'
                              : 'bg-amber-50 border-amber-100 text-amber-700'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400 font-medium">No placement records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Add Placement Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Register Recruitment Offer</h3>
            <p className="text-[10px] text-slate-400">Record a student placement or apprentice offer</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Student</label>
              <select
                required
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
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

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company Name</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="e.g. Maruti Suzuki India Ltd."
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Job Role / Designation</label>
              <input
                type="text"
                required
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="e.g. Apprentice Electrician"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Package/Stipend</label>
                <input
                  type="text"
                  required
                  value={packageOrStipend}
                  onChange={(e) => setPackageOrStipend(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. Rs. 16,500/m"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Offer Type</label>
                <select
                  required
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Placed">Permanent Job</option>
                  <option value="Apprenticeship">Apprenticeship</option>
                  <option value="In-Training">In-Training</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Placement Date</label>
              <input
                type="date"
                required
                value={placementDate}
                onChange={(e) => setPlacementDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Register Offer'}
            </button>
          </form>
        </div>

      </div>

    </div>
  )
}
