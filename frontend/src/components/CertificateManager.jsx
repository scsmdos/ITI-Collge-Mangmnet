import React, { useState } from 'react'

export default function CertificateManager({ certificates, onAddCertificate }) {
  const [studentName, setStudentName] = useState('')
  const [rollNo, setRollNo] = useState('')
  const [trade, setTrade] = useState('Electrician')
  const [batchYear, setBatchYear] = useState('2024-2026')
  const [fatherName, setFatherName] = useState('')
  const [certificateType, setCertificateType] = useState('Bonafide Certificate')
  const [purpose, setPurpose] = useState('')
  const [status, setStatus] = useState('Requested')
  const [requestedDate, setRequestedDate] = useState(new Date().toISOString().split('T')[0])
  const [issuedDate, setIssuedDate] = useState('')
  const [issuedBy, setIssuedBy] = useState('Principal Office')
  const [certificateNo, setCertificateNo] = useState('')
  const [feeCharged, setFeeCharged] = useState('50')
  const [remarks, setRemarks] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  // Calculations
  const totalRequested = certificates.length
  const totalPending = certificates.filter(item => ['Requested', 'Under Process'].includes(item.status)).length
  const totalIssued = certificates.filter(item => item.status === 'Issued').length

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!studentName || !rollNo || !certificateType) return

    setLoading(true)
    const success = await onAddCertificate({
      student_name: studentName,
      roll_no: rollNo,
      trade,
      batch_year: batchYear,
      father_name: fatherName || null,
      certificate_type: certificateType,
      purpose: purpose || null,
      status,
      requested_date: requestedDate,
      issued_date: status === 'Issued' ? (issuedDate || new Date().toISOString().split('T')[0]) : null,
      issued_by: status === 'Issued' ? issuedBy : null,
      certificate_no: ['Ready', 'Issued'].includes(status) ? (certificateNo || `ITI/CERT/${Date.now().toString().slice(-6)}`) : null,
      fee_charged: parseFloat(feeCharged || 0),
      remarks: remarks || null
    })

    if (success) {
      setStudentName('')
      setRollNo('')
      setTrade('Electrician')
      setBatchYear('2024-2026')
      setFatherName('')
      setCertificateType('Bonafide Certificate')
      setPurpose('')
      setStatus('Requested')
      setRequestedDate(new Date().toISOString().split('T')[0])
      setIssuedDate('')
      setCertificateNo('')
      setFeeCharged('50')
      setRemarks('')
    }
    setLoading(false)
  }

  const filteredCertificates = certificates.filter(item => {
    const matchesType = typeFilter === 'All' || item.certificate_type === typeFilter
    const matchesSearch = 
      item.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.roll_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.trade.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.certificate_no && item.certificate_no.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesType && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Total Certificate Requests</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalRequested}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Sum of all document petitions</span>
        </div>
        <div className="bg-amber-50/35 border border-amber-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Pending/In-Process requests</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalPending}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Documents currently under preparation</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Issued Certificates</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalIssued}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Documents signed and handed over</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Certificates Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Official Document Registry</h3>
                <p className="text-[10px] text-slate-400 whitespace-nowrap">Generate Bonafide, Character, and Transfer certificates; track NCVT marksheets</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search student, roll, cert no..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-48 text-slate-700 transition"
                />
                <select 
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition whitespace-nowrap"
                >
                  <option value="All">All Types</option>
                  <option value="Bonafide Certificate">Bonafide Certificate</option>
                  <option value="Character Certificate">Character Certificate</option>
                  <option value="TC (Transfer Certificate)">TC (Transfer Cert)</option>
                  <option value="Marksheet Copy">Marksheet Copy</option>
                  <option value="NCVT Certificate">NCVT Certificate</option>
                  <option value="SCVT Certificate">SCVT Certificate</option>
                  <option value="Course Completion Certificate">Course Completion</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">Student Roll & Name</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Trade & Batch</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Certificate Type & Purpose</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Fee Charged</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Dates Tracking</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCertificates.length > 0 ? (
                    filteredCertificates.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-mono text-[10px] font-bold text-slate-400">{item.roll_no}</div>
                          <div className="font-semibold text-slate-800">{item.student_name}</div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-medium text-slate-700">{item.trade}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{item.batch_year}</div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{item.certificate_type}</div>
                          <div className="text-[10px] text-slate-400 max-w-[180px] line-clamp-1">{item.purpose || 'General Purpose'}</div>
                          {item.certificate_no && (
                            <div className="text-[9px] font-bold font-mono text-blue-600 mt-0.5">Cert No: {item.certificate_no}</div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-semibold whitespace-nowrap">₹{parseFloat(item.fee_charged).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="text-[10px]">
                            <div>Req: <span className="font-bold text-slate-600">{item.requested_date}</span></div>
                            {item.issued_date && (
                              <div className="text-slate-400 font-medium">Issued: {item.issued_date} (By {item.issued_by})</div>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] whitespace-nowrap ${
                            item.status === 'Issued'
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                              : item.status === 'Ready'
                              ? 'bg-amber-50 border-amber-100 text-amber-700'
                              : item.status === 'Under Process'
                              ? 'bg-blue-50 border-blue-100 text-blue-700'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400 font-medium whitespace-nowrap">No certificate requests found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Request Certificate Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Process Document Request</h3>
            <p className="text-[10px] text-slate-400 whitespace-nowrap">Post a new request or update ready certificates details</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Student's name"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Roll Number</label>
                <input
                  type="text"
                  required
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. ITI24E01"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Trade Branch</label>
                <select
                  value={trade}
                  onChange={(e) => setTrade(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Electrician">Electrician</option>
                  <option value="Fitter">Fitter</option>
                  <option value="COPA">COPA</option>
                  <option value="Welder">Welder</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Batch Year</label>
                <input
                  type="text"
                  required
                  value={batchYear}
                  onChange={(e) => setBatchYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Father Name</label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Father's name"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Certificate Type</label>
                <select
                  value={certificateType}
                  onChange={(e) => setCertificateType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Bonafide Certificate">Bonafide Certificate</option>
                  <option value="Character Certificate">Character Certificate</option>
                  <option value="TC (Transfer Certificate)">TC (Transfer Certificate)</option>
                  <option value="Marksheet Copy">Marksheet Copy</option>
                  <option value="NCVT Certificate">NCVT Certificate</option>
                  <option value="SCVT Certificate">SCVT Certificate</option>
                  <option value="Course Completion Certificate">Course Completion Certificate</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Purpose of Request</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. Scholarship"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Fee Charged (₹)</label>
                <input
                  type="number"
                  required
                  value={feeCharged}
                  onChange={(e) => setFeeCharged(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Requested Date</label>
                <input
                  type="date"
                  required
                  value={requestedDate}
                  onChange={(e) => setRequestedDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Workflow Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Requested">Requested</option>
                  <option value="Under Process">Under Process</option>
                  <option value="Ready">Ready (Prepared)</option>
                  <option value="Issued">Issued (Handed Over)</option>
                </select>
              </div>
            </div>

            {['Ready', 'Issued'].includes(status) && (
              <div className="space-y-4 border-l-2 border-amber-500 pl-3 py-1 bg-amber-50/20 rounded-[4px] animate-fade-in">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Certificate Serial Number</label>
                  <input
                    type="text"
                    required
                    value={certificateNo}
                    onChange={(e) => setCertificateNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                    placeholder="e.g. ITI/2026/BON/042"
                  />
                </div>
                {status === 'Issued' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Issued By Signature</label>
                      <input
                        type="text"
                        required
                        value={issuedBy}
                        onChange={(e) => setIssuedBy(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Handover Date</label>
                      <input
                        type="date"
                        required
                        value={issuedDate}
                        onChange={(e) => setIssuedDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Remarks / Notes</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="Optional Remarks"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Processing...' : 'Save Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
