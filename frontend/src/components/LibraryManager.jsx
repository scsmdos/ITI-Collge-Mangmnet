import React, { useState, useEffect } from 'react'

export default function LibraryManager({ libraryBooks, onAddLibraryBook, onDeleteLibraryBook }) {
  const [showFormModal, setShowFormModal] = useState(false)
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

  const [sortBy, setSortBy] = useState('title')
  const [sortDirection, setSortDirection] = useState('asc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Calculations
  const totalBooksCount = libraryBooks.reduce((sum, book) => sum + parseInt(book.total_copies || 0), 0)
  const totalIssuedCount = libraryBooks.filter(book => book.status === 'Issued').length
  const totalAvailableCount = libraryBooks.reduce((sum, book) => sum + parseInt(book.available_copies || 0), 0)

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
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
    setShowFormModal(false)
  }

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
      handleCloseModal()
    }
    setLoading(false)
  }

  // Filter books list
  const filteredBooks = libraryBooks.filter(book => {
    const matchesStatus = statusFilter === 'All' || book.status === statusFilter
    const matchesSearch = 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.issued_to_student && book.issued_to_student.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (book.issued_to_roll && book.issued_to_roll.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (book.trade_subject && book.trade_subject.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesStatus && matchesSearch
  })

  // Sort books list
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    let valA, valB
    
    if (sortBy === 'title') {
      valA = (a.title || '').toLowerCase()
      valB = (b.title || '').toLowerCase()
    } else if (sortBy === 'author') {
      valA = (a.author || '').toLowerCase()
      valB = (b.author || '').toLowerCase()
    } else if (sortBy === 'trade_subject') {
      valA = (a.trade_subject || '').toLowerCase()
      valB = (b.trade_subject || '').toLowerCase()
    } else if (sortBy === 'rack_no') {
      valA = (a.rack_no || '').toLowerCase()
      valB = (b.rack_no || '').toLowerCase()
    } else if (sortBy === 'available_total') {
      valA = parseInt(a.available_copies || 0)
      valB = parseInt(b.available_copies || 0)
    } else if (sortBy === 'issued_to') {
      valA = (a.issued_to_student || '').toLowerCase()
      valB = (b.issued_to_student || '').toLowerCase()
    } else if (sortBy === 'status') {
      valA = (a.status || '').toLowerCase()
      valB = (b.status || '').toLowerCase()
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  // Pagination Calculations
  const totalItemsCount = sortedBooks.length
  const totalPages = Math.ceil(totalItemsCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItemsCount)
  const paginatedBooks = sortedBooks.slice(startIndex, startIndex + itemsPerPage)

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDirection('asc')
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Unified Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          <div className="flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Library Books & Issuance Desk</h3>
            <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Track technical course books, shelf rack locations, student borrow logs, and return due dates</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowFormModal(true)}
              className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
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
            className="px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-blue-700 hover:text-indigo-800 rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            Register New Book
          </button>
        </div>
      </div>

      {/* Premium Colorful Stats Board with rounded-[12px] curves */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none">
        
        {/* Total Books */}
        <div className="bg-gradient-to-br from-blue-50/70 via-white to-blue-50/30 border border-blue-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-blue-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-blue-100 text-blue-700 border border-blue-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Books in Library</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{totalBooksCount}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Sum of All Copies Registered</span>
            </div>
          </div>
        </div>

        {/* Active Issued Books */}
        <div className="bg-gradient-to-br from-amber-50/70 via-white to-amber-50/30 border border-amber-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-amber-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-amber-100 text-amber-800 border border-amber-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Active Issued Books</span>
              <span className="text-2xl font-bold text-amber-900 font-mono leading-tight mt-0.5 block">{totalIssuedCount}</span>
              <span className="text-[9px] text-amber-600/70 font-semibold block mt-1">Currently Borrowed By Students</span>
            </div>
          </div>
        </div>

        {/* Available Books */}
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Available Books</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{totalAvailableCount}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Ready For Issue On Racks</span>
            </div>
          </div>
        </div>

      </div>

      {/* Full-width Books Table & Controls */}
      <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm flex flex-col justify-between overflow-hidden">
        
        <div>
          {/* Header and Filter Row */}
          <div className="p-5 border-b border-slate-100 space-y-4">
            <div className="flex justify-between items-center w-full md:w-auto">
              <div className="flex items-center gap-2">
                <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Library Register Registry</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Manage textbooks metadata, rack shelf positioning, and student borrowing logs</p>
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
                Showing {startIndex + 1}-{endIndex} of {totalItemsCount} Records
              </div>
            </div>

            {/* Controls */}
            <div className={`${showMobileFilters ? 'flex' : 'hidden'} sm:flex flex-col sm:flex-row gap-3 pt-1 animate-fade-in`}>
              
              {/* Search Input */}
              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Search book title, author, category, borrowing student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-855 focus:outline-none focus:border-blue-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Status Filter Dropdown */}
              <div className="w-full sm:w-40">
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
                >
                  <option value="All">All Status Types</option>
                  <option value="Available">Available</option>
                  <option value="Issued">Issued</option>
                  <option value="Lost">Lost</option>
                  <option value="Damaged">Damaged</option>
                </select>
              </div>

            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('title')}>
                    <div className="flex items-center space-x-1">
                      <span>Book Title</span>
                      {sortBy === 'title' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('author')}>
                    <div className="flex items-center space-x-1">
                      <span>Author</span>
                      {sortBy === 'author' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('trade_subject')}>
                    <div className="flex items-center space-x-1">
                      <span>Trade / Subject</span>
                      {sortBy === 'trade_subject' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('rack_no')}>
                    <div className="flex items-center space-x-1">
                      <span>Rack No</span>
                      {sortBy === 'rack_no' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('available_total')}>
                    <div className="flex items-center space-x-1">
                      <span>Available / Total</span>
                      {sortBy === 'available_total' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('issued_to')}>
                    <div className="flex items-center space-x-1">
                      <span>Issued To Student</span>
                      {sortBy === 'issued_to' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900" onClick={() => toggleSort('status')}>
                    <div className="flex items-center justify-end space-x-1">
                      <span>Status</span>
                      {sortBy === 'status' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedBooks.length > 0 ? (
                  paginatedBooks.map((book) => (
                    <tr key={book.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                      
                      {/* Book Title */}
                      <td className="py-1.5 px-3 font-bold text-slate-805 whitespace-nowrap">{book.title}</td>
                      
                      {/* Author */}
                      <td className="py-1.5 px-3 text-slate-505 font-medium whitespace-nowrap">{book.author}</td>
                      
                      {/* Trade / Subject */}
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        <span className="inline-block bg-slate-50 border border-slate-205 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                          {book.trade_subject}
                        </span>
                      </td>

                      {/* Rack Shelf Location */}
                      <td className="py-1.5 px-3 font-mono font-bold text-slate-500 whitespace-nowrap">
                        {book.rack_no || '-'}
                      </td>

                      {/* Available/Total Copies */}
                      <td className="py-1.5 px-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                        {book.available_copies} / {book.total_copies}
                      </td>

                      {/* Issued to Student logs */}
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        {book.status === 'Issued' ? (
                          <div className="text-[10px]">
                            <span className="font-bold text-slate-800 block truncate max-w-[130px]" title={book.issued_to_student}>{book.issued_to_student}</span>
                            <span className="text-[9px] text-slate-400 font-mono block">Roll: {book.issued_to_roll} (Due: {book.return_due_date})</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-medium italic">-</span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-1.5 px-3 text-right">
                        <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] whitespace-nowrap min-w-[84px] text-center ${
                          book.status === 'Available'
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                            : book.status === 'Issued'
                            ? 'bg-amber-50 border-amber-250 text-amber-805'
                            : 'bg-rose-50 border-rose-250 text-rose-700'
                        }`}>
                          {book.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-1.5 px-3 text-right">
                        <button
                          onClick={() => { if(window.confirm('Are you sure you want to delete this library book?')) onDeleteLibraryBook(book.id) }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Book"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No books found matching filters.</span>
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
          <div className="bg-slate-50 px-6 py-2.5 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none animate-fade-in shrink-0">
            <span className="text-xs text-slate-555 font-bold">
              Showing <span className="font-extrabold text-slate-800">{startIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endIndex}</span> of <span className="font-extrabold text-slate-800">{totalItemsCount}</span> records
            </span>

            <div className="flex gap-1.5 items-center">
              {/* Prev Button */}
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                title="Previous Page"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Page Numbers */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                const isActive = currentPage === page
                return (
                  <button
                    type="button"
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 rounded-[6px] text-xs font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-655 hover:bg-slate-50 hover:text-slate-800'
                    }`}
                  >
                    {page}
                  </button>
                )
              })}

              {/* Next Button */}
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="w-7 h-7 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                title="Next Page"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Register Library Book Modal Dialog */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-md w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Register Library Book</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Add a new textbook title or update copy quantity</p>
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
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Book Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="e.g. Basic Electrical, Fitter Guide, etc."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Author *</label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-805 rounded-[8px]"
                    placeholder="Author Name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Category / Subject *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Subject name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">ISBN Number</label>
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="Optional ISBN"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Rack shelf Location</label>
                  <input
                    type="text"
                    value={rackNo}
                    onChange={(e) => setRackNo(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                    placeholder="e.g. R-02-B"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Total Copies *</label>
                  <input
                    type="number"
                    required
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Trade Specific *</label>
                  <select
                    value={tradeSubject}
                    onChange={(e) => setTradeSubject(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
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
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Book Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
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
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Student Name *</label>
                      <input
                        type="text"
                        required
                        value={issuedToStudent}
                        onChange={(e) => setIssuedToStudent(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-[6px] px-3.5 py-2 text-xs focus:outline-none text-slate-700 transition"
                        placeholder="Student Name"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Roll Number *</label>
                      <input
                        type="text"
                        required
                        value={issuedToRoll}
                        onChange={(e) => setIssuedToRoll(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-[6px] px-3.5 py-2 text-xs focus:outline-none text-slate-700 transition"
                        placeholder="e.g. ITI24E01"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Issue Date *</label>
                      <input
                        type="date"
                        required
                        value={issueDate}
                        onChange={(e) => setIssueDate(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-[6px] px-3.5 py-2 text-xs focus:outline-none text-slate-700 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Return Due Date *</label>
                      <input
                        type="date"
                        required
                        value={returnDueDate}
                        onChange={(e) => setReturnDueDate(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-[6px] px-3.5 py-2 text-xs focus:outline-none text-slate-700 transition"
                      />
                    </div>
                  </div>
                </div>
              )}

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
                  {loading ? 'Registering...' : 'Register Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

