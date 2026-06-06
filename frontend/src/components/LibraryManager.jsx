import React, { useState } from 'react'

export default function LibraryManager({ libraryBooks, onAddLibraryBook }) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [subject, setSubject] = useState('')
  const [isbn, setIsbn] = useState('')
  const [rackNo, setRackNo] = useState('')
  const [totalCopies, setTotalCopies] = useState('5')
  const [status, setStatus] = useState('Available')
  const [tradeSubject, setTradeSubject] = useState('Common')
  const [issuedToStudent, setIssuedToStudent] = useState('')
  const [issuedToRoll, setIssuedToRoll] = useState('')
  const [issueDate, setIssueDate] = useState('')
  const [returnDueDate, setReturnDueDate] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  // Calculations
  const totalBooksCount = libraryBooks.reduce((sum, book) => sum + parseInt(book.total_copies || 0), 0)
  const totalIssuedCount = libraryBooks.filter(book => book.status === 'Issued').length
  const totalAvailableCount = libraryBooks.reduce((sum, book) => sum + parseInt(book.available_copies || 0), 0)

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!title || !author || !subject) return

    setLoading(true)
    const success = await onAddLibraryBook({
      title,
      author,
      subject,
      isbn: isbn || null,
      rack_no: rackNo || null,
      total_copies: parseInt(totalCopies),
      available_copies: status === 'Issued' ? parseInt(totalCopies) - 1 : parseInt(totalCopies),
      issued_to_student: status === 'Issued' ? issuedToStudent : null,
      issued_to_roll: status === 'Issued' ? issuedToRoll : null,
      issue_date: status === 'Issued' ? issueDate : null,
      return_due_date: status === 'Issued' ? returnDueDate : null,
      status,
      trade_subject: tradeSubject
    })

    if (success) {
      setTitle('')
      setAuthor('')
      setSubject('')
      setIsbn('')
      setRackNo('')
      setTotalCopies('5')
      setStatus('Available')
      setTradeSubject('Common')
      setIssuedToStudent('')
      setIssuedToRoll('')
      setIssueDate('')
      setReturnDueDate('')
    }
    setLoading(false)
  }

  const filteredBooks = libraryBooks.filter(book => {
    const matchesStatus = statusFilter === 'All' || book.status === statusFilter
    const matchesSearch = 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.issued_to_student && book.issued_to_student.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesStatus && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Total Books in Library</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalBooksCount}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Sum of all copies registered</span>
        </div>
        <div className="bg-amber-50/35 border border-amber-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Active Issued Books</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalIssuedCount}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Currently borrowed by students</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block whitespace-nowrap">Available Books</span>
          <span className="text-2xl font-black text-slate-800 block mt-1 whitespace-nowrap">{totalAvailableCount}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">Ready for issue on racks</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Books Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Library Books Register</h3>
                <p className="text-[10px] text-slate-400 whitespace-nowrap">Track books inventory, rack locations and student issuance</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search book, author, student..."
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
                  <option value="Available">Available</option>
                  <option value="Issued">Issued</option>
                  <option value="Lost">Lost</option>
                  <option value="Damaged">Damaged</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">Book Title</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Author</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Trade / Subject</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Rack No</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Available / Total</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Issued To</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBooks.length > 0 ? (
                    filteredBooks.map((book) => (
                      <tr key={book.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                        <td className="py-2.5 px-3 font-semibold text-slate-800 whitespace-nowrap">{book.title}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{book.author}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap"><span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-[4px]">{book.trade_subject}</span></td>
                        <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">{book.rack_no || '-'}</td>
                        <td className="py-2.5 px-3 font-semibold whitespace-nowrap">{book.available_copies} / {book.total_copies}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {book.status === 'Issued' ? (
                            <div className="text-[10px]">
                              <div className="font-bold text-slate-700 whitespace-nowrap">{book.issued_to_student}</div>
                              <div className="text-slate-400 font-mono whitespace-nowrap">{book.issued_to_roll} (Due: {book.return_due_date})</div>
                            </div>
                          ) : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] whitespace-nowrap ${
                            book.status === 'Available'
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                              : book.status === 'Issued'
                              ? 'bg-amber-50 border-amber-100 text-amber-700'
                              : 'bg-rose-50 border-rose-100 text-rose-700'
                          }`}>
                            {book.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400 font-medium whitespace-nowrap">No books registered in this filter.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Add Book Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">Register New Book</h3>
            <p className="text-[10px] text-slate-400 whitespace-nowrap">Add a new title or update copies in the library inventory</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Book Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="Basic Electrical, Fitter Guide, etc."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Author</label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Author Name"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Subject / Category</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Subject name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">ISBN Number</label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="Optional ISBN"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Rack/Shelf Location</label>
                <input
                  type="text"
                  value={rackNo}
                  onChange={(e) => setRackNo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. R-02-B"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Total Copies</label>
                <input
                  type="number"
                  required
                  value={totalCopies}
                  onChange={(e) => setTotalCopies(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Trade Specific</label>
                <select
                  value={tradeSubject}
                  onChange={(e) => setTradeSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                >
                  <option value="Common">Common/All Trades</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Fitter">Fitter</option>
                  <option value="COPA">COPA</option>
                  <option value="Welder">Welder</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Initial Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition animate-fade-in"
              >
                <option value="Available">Available (In Stock)</option>
                <option value="Issued">Issued (Assign to Student)</option>
                <option value="Lost">Lost</option>
                <option value="Damaged">Damaged</option>
              </select>
            </div>

            {status === 'Issued' && (
              <div className="space-y-4 border-l-2 border-amber-500 pl-3 py-1 bg-amber-50/20 rounded-[4px] animate-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Student Name</label>
                    <input
                      type="text"
                      required
                      value={issuedToStudent}
                      onChange={(e) => setIssuedToStudent(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                      placeholder="Student Name"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Roll Number</label>
                    <input
                      type="text"
                      required
                      value={issuedToRoll}
                      onChange={(e) => setIssuedToRoll(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                      placeholder="e.g. ITI24E01"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Issue Date</label>
                    <input
                      type="date"
                      required
                      value={issueDate}
                      onChange={(e) => setIssueDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 whitespace-nowrap">Return Due Date</label>
                    <input
                      type="date"
                      required
                      value={returnDueDate}
                      onChange={(e) => setReturnDueDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Registering...' : 'Register Book'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
