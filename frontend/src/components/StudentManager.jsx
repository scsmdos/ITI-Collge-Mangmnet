import React, { useState } from 'react'

const getInitials = (name) => {
  return name ? name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'ST'
}

const getAvatarBg = (name) => {
  const colors = [
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-violet-100 text-violet-700 border-violet-200',
    'bg-amber-100 text-amber-800 border-amber-200',
    'bg-rose-100 text-rose-700 border-rose-200',
    'bg-pink-100 text-pink-700 border-pink-200',
    'bg-cyan-100 text-cyan-700 border-cyan-200'
  ]
  let sum = 0
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i)
  }
  return colors[sum % colors.length]
}

const getTradeBadgeStyle = (code) => {
  const codes = {
    'ELEC': 'bg-amber-50 text-amber-700 border-amber-200/60',
    'FITT': 'bg-blue-50 text-blue-700 border-blue-200/60',
    'COPA': 'bg-purple-50 text-purple-700 border-purple-200/60',
    'WELD': 'bg-rose-50 text-rose-700 border-rose-200/60'
  }
  return codes[code?.toUpperCase()] || 'bg-slate-50 text-slate-700 border-slate-200/60'
}

export default function StudentManager({ students, trades, onAddStudent, onUpdateStudent, onDeleteStudent }) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
  const [showAddForm, setShowAddForm] = useState(false)
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [tradeFilter, setTradeFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8
  
  // Form State
  const [rollNo, setRollNo] = useState('')
  const [name, setName] = useState('')
  const [fatherName, setFatherName] = useState('')
  const [motherName, setMotherName] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('Male')
  const [category, setCategory] = useState('General')
  const [aadharNo, setAadharNo] = useState('')
  const [qualification, setQualification] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [tradeId, setTradeId] = useState('')
  const [batchYear, setBatchYear] = useState('2024-2026')
  const [status, setStatus] = useState('Active')
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('')
  
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Edit/View/Delete States
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)
  const [viewingStudent, setViewingStudent] = useState(null)
  const [activeViewTab, setActiveViewTab] = useState('overview')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [studentToDelete, setStudentToDelete] = useState(null)

  const handleOpenAddForm = () => {
    if (!showAddForm) {
      setIsEditMode(false)
      setEditingStudent(null)
      setRollNo('')
      setName('')
      setFatherName('')
      setMotherName('')
      setDob('')
      setGender('Male')
      setCategory('General')
      setAadharNo('')
      setQualification('')
      setAddress('')
      setEmail('')
      setPhone('')
      setTradeId('')
      setStatus('Active')
      setProfilePhoto(null)
      setProfilePhotoPreview('')
      setFormError('')
      setFormSuccess('')
    }
    setShowAddForm(!showAddForm)
  }

  const handleOpenEditModal = (student) => {
    setIsEditMode(true)
    setEditingStudent(student)
    setRollNo(student.roll_no)
    setName(student.name)
    setFatherName(student.father_name || '')
    setMotherName(student.mother_name || '')
    setDob(student.dob || '')
    setGender(student.gender || 'Male')
    setCategory(student.category || 'General')
    setAadharNo(student.aadhar_no || '')
    setQualification(student.qualification || '')
    setAddress(student.address || '')
    setEmail(student.email || '')
    setPhone(student.phone || '')
    setTradeId(student.trade_id.toString())
    setBatchYear(student.batch_year)
    setStatus(student.status)
    setProfilePhoto(null)
    setProfilePhotoPreview(student.profile_photo || '')
    setShowAddForm(true)
  }

  const handleOpenViewModal = (student) => {
    setViewingStudent(student)
    setActiveViewTab('overview')
    setShowViewModal(true)
  }

  const handleDeleteClick = (student) => {
    setStudentToDelete(student)
    setShowDeleteConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return
    try {
      const success = await onDeleteStudent(studentToDelete.id)
      if (success) {
        setShowDeleteConfirm(false)
        setStudentToDelete(null)
      }
    } catch (err) {
      console.error(err)
    }
  }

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
      const formData = new FormData()
      formData.append('roll_no', rollNo)
      formData.append('name', name)
      formData.append('father_name', fatherName)
      formData.append('mother_name', motherName)
      formData.append('dob', dob)
      formData.append('gender', gender)
      formData.append('category', category)
      formData.append('aadhar_no', aadharNo)
      formData.append('qualification', qualification)
      formData.append('address', address)
      formData.append('email', email)
      formData.append('phone', phone)
      formData.append('trade_id', tradeId)
      formData.append('batch_year', batchYear)
      formData.append('status', status)
      if (profilePhoto) {
        formData.append('profile_photo', profilePhoto)
      }

      let success = false
      if (isEditMode && editingStudent) {
        success = await onUpdateStudent(editingStudent.id, formData)
      } else {
        success = await onAddStudent(formData)
      }

      if (success) {
        setFormSuccess(isEditMode ? 'Student profile updated successfully!' : 'Student admitted successfully!')
        // Reset Form
        setRollNo('')
        setName('')
        setFatherName('')
        setMotherName('')
        setDob('')
        setGender('Male')
        setCategory('General')
        setAadharNo('')
        setQualification('')
        setAddress('')
        setEmail('')
        setPhone('')
        setTradeId('')
        setProfilePhoto(null)
        setProfilePhotoPreview('')
        
        // Hide form after delay
        setTimeout(() => {
          setShowAddForm(false)
          setFormSuccess('')
          setIsEditMode(false)
          setEditingStudent(null)
        }, 1500)
      } else {
        setFormError('Failed to save student details. Roll number may already exist.')
      }
    } catch (err) {
      setFormError('Error saving student details.')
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

  // Pagination Logic
  const totalItems = filteredStudents.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage)

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
    setCurrentPage(1)
  }

  const handleTradeFilterChange = (e) => {
    setTradeFilter(e.target.value)
    setCurrentPage(1)
  }

  const renderViewTabContent = () => {
    if (!viewingStudent) return null

    switch (activeViewTab) {
      case 'overview':
        return (
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-[8px] space-y-4 animate-fade-in max-h-[300px] overflow-y-auto pr-1 no-scrollbar text-slate-750">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
              {/* Course details */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Trade Course</span>
                <span className="font-bold text-slate-800 text-xs truncate" title={viewingStudent.trade?.name || 'General Course'}>
                  {viewingStudent.trade?.name || 'General Course'}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Trade Code</span>
                <span className="font-mono font-bold text-blue-700 text-xs">{viewingStudent.trade?.code || 'GEN'}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Batch Year</span>
                <span className="font-bold text-slate-800 text-xs">{viewingStudent.batch_year}</span>
              </div>

              {/* Personal details */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Father's Name</span>
                <span className="font-bold text-slate-800 text-xs truncate" title={viewingStudent.father_name || 'N/A'}>
                  {viewingStudent.father_name || 'N/A'}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Mother's Name</span>
                <span className="font-bold text-slate-800 text-xs truncate" title={viewingStudent.mother_name || 'N/A'}>
                  {viewingStudent.mother_name || 'N/A'}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Date of Birth</span>
                <span className="font-bold text-slate-800 text-xs font-mono">{viewingStudent.dob || 'N/A'}</span>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Gender</span>
                <span className="font-bold text-slate-800 text-xs">{viewingStudent.gender || 'N/A'}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Category</span>
                <span className="font-bold text-slate-800 text-xs">{viewingStudent.category || 'N/A'}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Qualification</span>
                <span className="font-bold text-slate-800 text-xs truncate" title={viewingStudent.qualification || 'N/A'}>
                  {viewingStudent.qualification || 'N/A'}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 col-span-2 md:col-span-3">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Aadhar Number</span>
                <span className="font-mono font-bold text-slate-700 text-xs">{viewingStudent.aadhar_no || 'N/A'}</span>
              </div>

              {/* Contact and address */}
              <div className="flex flex-col gap-1.5 col-span-2 md:col-span-3">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Email Address</span>
                <span className="font-semibold text-slate-700 text-xs font-mono break-all flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {viewingStudent.email || 'N/A'}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 col-span-2 md:col-span-3">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Contact Number</span>
                <span className="font-semibold text-slate-700 text-xs font-mono flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 00.099.283l-1.35 1.35a10.02 10.02 0 004.9 4.9l1.35-1.35a1 1 0 00.283-.099l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {viewingStudent.phone || 'N/A'}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 col-span-2 md:col-span-3">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Correspondence Address</span>
                <span className="font-semibold text-slate-700 text-xs whitespace-pre-wrap">{viewingStudent.address || 'N/A'}</span>
              </div>
            </div>
          </div>
        )
      case 'academics':
        const marks = viewingStudent.marks || []
        if (marks.length === 0) {
          return (
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-[8px] text-center text-slate-450 font-bold text-xs select-none animate-fade-in">
              📖 No academic grade records found for this student.
            </div>
          )
        }
        
        let totalObtained = 0
        let totalMax = 0
        marks.forEach(m => {
          totalObtained += m.marks_obtained || 0
          totalMax += m.max_marks || 100
        })
        const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0.0'
        const isPassed = parseFloat(percentage) >= 40.0

        return (
          <div className="space-y-3.5 animate-fade-in">
            {/* Overall Score Banner */}
            <div className="flex justify-between items-center p-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100/50 rounded-[8px]">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Overall Average Grade</span>
                <div className="text-base font-black text-slate-800 tracking-tight mt-0.5">
                  {percentage}% <span className="text-xs font-bold text-slate-500">({totalObtained}/{totalMax})</span>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 text-[9px] font-black tracking-wide border rounded-[8px] uppercase ${
                isPassed ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                {isPassed ? 'Pass' : 'Fail'}
              </span>
            </div>

            {/* Subject Breakdown */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-[8px] space-y-2.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Subject Registry Breakdown</span>
              {marks.map((m, idx) => {
                const subPct = m.max_marks > 0 ? ((m.marks_obtained / m.max_marks) * 100).toFixed(0) : '0'
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-700">{m.subject}</span>
                      <span className="font-bold text-slate-800 font-mono">
                        {m.marks_obtained} <span className="text-slate-400 font-medium">/ {m.max_marks}</span>
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden shadow-2xs">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          parseInt(subPct) >= 75 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                          parseInt(subPct) >= 40 ? 'bg-gradient-to-r from-blue-500 to-indigo-500' :
                          'bg-gradient-to-r from-rose-500 to-red-500'
                        }`} 
                        style={{ width: `${subPct}%` }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      case 'attendance':
        const att = viewingStudent.attendances || []
        if (att.length === 0) {
          return (
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-[8px] text-center text-slate-450 font-bold text-xs select-none animate-fade-in">
              📅 No attendance logs marked for this student.
            </div>
          )
        }

        const totalDays = att.length
        const presentDays = att.filter(a => a.status === 'Present').length
        const absentDays = att.filter(a => a.status === 'Absent').length
        const leaveDays = att.filter(a => a.status === 'Leave').length
        const attRate = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : '0.0'
        const attPct = parseFloat(attRate)

        // Show last 10 logs
        const recentLogs = [...att].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10)

        return (
          <div className="space-y-3.5 animate-fade-in">
            {/* Stats Banner */}
            <div className="flex justify-between items-center p-2.5 bg-gradient-to-r from-teal-50 to-emerald-50 border border-emerald-100/50 rounded-[8px]">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Attendance Percentage</span>
                <div className="text-base font-black text-slate-800 tracking-tight mt-0.5">
                  {attRate}% <span className="text-xs font-bold text-slate-500">({presentDays}/{totalDays} Days)</span>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 text-[9px] font-black tracking-wide border rounded-[8px] uppercase ${
                attPct >= 75 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                attPct >= 60 ? 'bg-amber-50 border-amber-200 text-amber-700' :
                'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                {attPct >= 75 ? 'Excellent' : attPct >= 60 ? 'Warning' : 'Critical'}
              </span>
            </div>

            {/* Grid distribution */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-[8px] text-center">
                <span className="block text-[8px] font-bold text-emerald-600 uppercase tracking-widest">Present</span>
                <span className="text-sm font-black text-emerald-800 font-mono mt-0.5 block">{presentDays}</span>
              </div>
              <div className="bg-rose-50/50 border border-rose-100 p-2 rounded-[8px] text-center">
                <span className="block text-[8px] font-bold text-rose-600 uppercase tracking-widest">Absent</span>
                <span className="text-sm font-black text-rose-800 font-mono mt-0.5 block">{absentDays}</span>
              </div>
              <div className="bg-amber-50/50 border border-amber-100 p-2 rounded-[8px] text-center">
                <span className="block text-[8px] font-bold text-amber-700 uppercase tracking-widest">Leave</span>
                <span className="text-sm font-black text-amber-800 font-mono mt-0.5 block">{leaveDays}</span>
              </div>
            </div>

            {/* Recent Logs List */}
            <div className="bg-slate-50 border border-slate-100 p-3 rounded-[8px]">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Recent Attendance Logs (Max 10)</span>
              <div className="flex flex-wrap gap-1.5">
                {recentLogs.map((log, idx) => (
                  <div 
                    key={idx} 
                    className={`px-1.5 py-0.5 text-[8px] font-bold border rounded-[4px] flex items-center gap-1 shadow-3xs ${
                      log.status === 'Present' ? 'bg-emerald-50 border-emerald-150 text-emerald-700' :
                      log.status === 'Absent' ? 'bg-rose-50 border-rose-150 text-rose-700' :
                      'bg-amber-50 border-amber-150 text-amber-800'
                    }`}
                    title={`Date: ${log.date}`}
                  >
                    <span className="font-mono text-[8px] opacity-75">{log.date.substring(5)}</span>
                    <span className="text-[8px] uppercase tracking-wider">{log.status[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      case 'fees':
        const fee = viewingStudent.fees?.[0]
        if (!fee) {
          return (
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-[8px] text-center text-slate-450 font-bold text-xs select-none animate-fade-in">
              💸 No fee account generated for this student.
            </div>
          )
        }

        const balance = fee.total_amount - fee.paid_amount
        const payPct = fee.total_amount > 0 ? ((fee.paid_amount / fee.total_amount) * 100).toFixed(0) : '0'

        return (
          <div className="space-y-3.5 animate-fade-in">
            {/* Account Status */}
            <div className="flex justify-between items-center p-2.5 bg-gradient-to-r from-blue-50/40 to-indigo-50/40 border border-slate-150 rounded-[8px]">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Fee Account Status</span>
                <div className="text-base font-black text-slate-800 tracking-tight mt-0.5 uppercase">
                  {fee.status}
                </div>
              </div>
              <span className={`px-2.5 py-0.5 text-[9px] font-black tracking-wide border rounded-[8px] uppercase ${
                fee.status === 'Paid' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                fee.status === 'Partial' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                {fee.status}
              </span>
            </div>

            {/* Financial Ledger */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-[8px] space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Annual Course Fee</span>
                <span className="font-extrabold text-slate-800 font-mono">₹{parseFloat(fee.total_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs border-t border-slate-150/40 pt-2">
                <span className="text-[10px] font-black text-slate-405 uppercase tracking-wider">Total Amount Paid</span>
                <span className="font-extrabold text-emerald-600 font-mono">₹{parseFloat(fee.paid_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs border-t border-slate-150/40 pt-2">
                <span className="text-[10px] font-black text-slate-405 uppercase tracking-wider font-extrabold">Outstanding Balance</span>
                <span className={`font-extrabold font-mono ${balance > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                  ₹{balance.toLocaleString('en-IN')}
                </span>
              </div>
              
              {fee.payment_date && (
                <div className="flex justify-between text-xs border-t border-slate-150/40 pt-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Last Payment Date</span>
                  <span className="font-bold text-slate-655 font-mono">{fee.payment_date}</span>
                </div>
              )}

              {/* Progress Bar of fees paid */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[9px] text-slate-450 font-bold uppercase tracking-wider">
                  <span>Fee Collection Progress</span>
                  <span>{payPct}% Paid</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden shadow-2xs">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500" 
                    style={{ width: `${payPct}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>
        )
      case 'placement':
        const plc = viewingStudent.placements?.[0]
        if (!plc) {
          return (
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-[8px] text-center text-slate-450 font-bold text-xs select-none animate-fade-in">
              🎓 Still in course training. No placement/apprentice logs recorded.
            </div>
          )
        }

        return (
          <div className="space-y-3.5 animate-fade-in">
            {/* Offer banner */}
            <div className="flex justify-between items-center p-2.5 bg-gradient-to-r from-indigo-50 to-purple-50 border border-purple-100/50 rounded-[8px]">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Placement Status</span>
                <div className="text-base font-black text-indigo-900 tracking-tight mt-0.5">
                  {plc.status}
                </div>
              </div>
              <span className={`px-2.5 py-0.5 text-[9px] font-black tracking-wide border rounded-[8px] uppercase bg-indigo-600 text-white border-indigo-600`}>
                {plc.status}
              </span>
            </div>

            {/* Corporate Offer Sheet */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-[8px] space-y-2.5">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-0.5 col-span-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Recruiter Company</span>
                  <span className="font-extrabold text-slate-800 text-xs">{plc.company_name}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Job Designation</span>
                  <span className="font-bold text-slate-700 text-xs">{plc.job_role}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Package or Stipend</span>
                  <span className="font-bold text-indigo-700 text-xs font-mono">{plc.package_or_stipend}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Selection Date</span>
                  <span className="font-semibold text-slate-605 text-xs font-mono">{plc.placement_date}</span>
                </div>
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Top action bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350 select-none">
        
        <div className="flex justify-between items-center w-full md:w-auto">
          {/* Title & Info */}
          <div className="flex flex-col">
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Student Directory Listing</h2>
            <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Manage student admissions and courses</p>
          </div>

          {/* Mobile Action Icons */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowMobileActions(!showMobileActions)}
              className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button 
              onClick={handleOpenAddForm}
              className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-md hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search, Filter, Add Button (Collapsible on mobile) */}
        <div className={`${showMobileActions ? 'flex' : 'hidden'} md:flex flex-col md:flex-row gap-3 items-center w-full md:w-auto md:justify-end animate-fade-in`}>
          {/* Search bar */}
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search Roll No or Student Name..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="bg-white border border-slate-200 focus:border-indigo-500/50 text-xs px-4 py-2.5 w-full sm:w-[260px] focus:outline-none text-slate-800 rounded-[6px] shadow-inner"
            />
          </div>
 
          {/* Trade Filter */}
          <div className="w-full sm:w-auto">
            <select
              value={tradeFilter}
              onChange={handleTradeFilterChange}
              className="bg-white border border-slate-200 focus:border-indigo-500/50 text-xs px-3 py-2.5 focus:outline-none text-slate-600 rounded-[6px] cursor-pointer shadow-inner font-medium w-full"
            >
              <option value="All">All Trades</option>
              {trades.map(trade => (
                <option key={trade.id} value={trade.id.toString()}>{trade.name} ({trade.code})</option>
              ))}
            </select>
          </div>

          {/* New Admission Button (Hidden on Mobile) */}
          <button
            onClick={handleOpenAddForm}
            className="hidden md:flex px-5 py-2.5 text-xs font-black bg-white hover:bg-slate-100 text-blue-700 hover:text-indigo-800 rounded-[6px] items-center gap-2 cursor-pointer uppercase tracking-wider justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap"
          >
            {showAddForm ? 'Close Panel' : 'New Admission'}
          </button>
        </div>
      </div>

      {/* Admission Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          {/* Modal Container */}
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-3xl w-full max-h-[85vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">{isEditMode ? 'Edit Student Profile' : 'ITI Student Admission Form'}</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">{isEditMode ? 'Modify details for the selected student profile' : 'Enter student details to enroll them into an active ITI trade course'}</p>
              </div>
              
              {/* Close Button */}
              <button 
                type="button"
                onClick={() => {
                  setShowAddForm(false)
                  setIsEditMode(false)
                  setEditingStudent(null)
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
                title="Close"
              >
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
              
              {/* Section 1: Academic Info */}
              <div className="md:col-span-3 border-b border-slate-100 pb-1.5 mt-1">
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">1. Academic & Course Info</span>
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Roll Number *</label>
                <input
                  type="text"
                  placeholder="e.g. ITI24E04"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  required
                  disabled={isEditMode}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] disabled:bg-slate-50 disabled:text-slate-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Select Trade *</label>
                <select
                  value={tradeId}
                  onChange={(e) => setTradeId(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-650 rounded-[8px] cursor-pointer"
                >
                  <option value="">Choose Trade Course...</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id}>{trade.name} ({trade.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Batch Year *</label>
                <input
                  type="text"
                  placeholder="e.g. 2024-2026"
                  value={batchYear}
                  onChange={(e) => setBatchYear(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              {/* Section 2: Personal Info */}
              <div className="md:col-span-3 border-b border-slate-100 pb-1.5 mt-3">
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">2. Personal Profile</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name *</label>
                <input
                  type="text"
                  placeholder="Student full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Father's Name</label>
                <input
                  type="text"
                  placeholder="Father's full name"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Mother's Name</label>
                <input
                  type="text"
                  placeholder="Mother's full name"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-650 rounded-[8px] cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-655 rounded-[8px] cursor-pointer"
                >
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Aadhar Number</label>
                <input
                  type="text"
                  placeholder="12-digit Aadhar number"
                  value={aadharNo}
                  onChange={(e) => setAadharNo(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Qualification</label>
                <input
                  type="text"
                  placeholder="e.g. 10th Pass, 12th Pass"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Enrollment Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-650 rounded-[8px] cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Dropout">Dropout</option>
                </select>
              </div>

              {/* Section 3: Contact Details & Photo */}
              <div className="md:col-span-3 border-b border-slate-100 pb-1.5 mt-3">
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">3. Contacts & Profile Photo</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Contact Number</label>
                <input
                  type="text"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Profile Photo</label>
                <div className="flex items-center gap-3">
                  {profilePhotoPreview ? (
                    <img 
                      src={profilePhotoPreview.startsWith('data:') || profilePhotoPreview.startsWith('blob:') ? profilePhotoPreview : (profilePhotoPreview.startsWith('/') ? `${API_BASE_URL}${profilePhotoPreview}` : profilePhotoPreview)} 
                      alt="Preview" 
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" 
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-400 select-none shrink-0">No Photo</div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0]
                      if (file) {
                        setProfilePhoto(file)
                        setProfilePhotoPreview(URL.createObjectURL(file))
                      }
                    }}
                    className="block w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-[4px] file:border-0 file:text-[10px] file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Correspondence Address</label>
                <textarea
                  rows="2"
                  placeholder="Enter correspondence address details..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] resize-none"
                />
              </div>

              <div className="md:col-span-3 flex items-center justify-end gap-3.5 mt-2 border-t border-slate-100 pt-4 pb-2">
                {formError && <p className="text-rose-600 text-xs font-semibold mr-auto">{formError}</p>}
                {formSuccess && <p className="text-emerald-600 text-xs font-semibold mr-auto">{formSuccess}</p>}
                
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setIsEditMode(false)
                    setEditingStudent(null)
                  }}
                  className="px-5 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[8px] cursor-pointer transition-all duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white rounded-[8px] cursor-pointer disabled:opacity-50 transition-all duration-150 shadow-sm"
                >
                  {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Details' : 'Submit Admission')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Directory Table */}
      <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm overflow-hidden">

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-black text-[10px] tracking-wider select-none">
                <th className="py-3.5 px-4 font-black whitespace-nowrap">Roll No</th>
                <th className="py-3.5 px-4 font-black whitespace-nowrap">Name</th>
                <th className="py-3.5 px-4 font-black whitespace-nowrap">Trade Code</th>
                <th className="py-3.5 px-4 font-black whitespace-nowrap">Trade Course</th>
                <th className="py-3.5 px-4 font-black whitespace-nowrap">Batch</th>
                <th className="py-3.5 px-4 font-black whitespace-nowrap">Contact Info</th>
                <th className="py-3.5 px-4 text-center font-black whitespace-nowrap">Status</th>
                <th className="py-3.5 px-4 text-right font-black whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                    <td className="py-3.5 px-4 font-mono font-black text-slate-600 whitespace-nowrap">
                      <span className="px-2 py-1 bg-slate-50 border border-slate-200 text-[11px] rounded-[4px] shadow-2xs font-bold text-slate-700">
                        {student.roll_no}
                      </span>
                    </td>
                    
                    <td className="py-3.5 px-4 whitespace-nowrap max-w-[150px]">
                      <div className="flex items-center gap-3">
                        {/* Avatar (Image or Initial) */}
                        {student.profile_photo ? (
                          <img 
                            src={student.profile_photo.startsWith('/') ? `${API_BASE_URL}${student.profile_photo}` : student.profile_photo} 
                            alt={student.name} 
                            className="w-8 h-8 rounded-full border border-slate-200/60 object-cover shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-250"
                          />
                        ) : (
                          <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-250 ${getAvatarBg(student.name)}`}>
                            {getInitials(student.name)}
                          </div>
                        )}
                        <div className="flex flex-col truncate">
                          <span className="font-bold text-slate-800 group-hover:text-blue-750 transition-colors truncate" title={student.name}>{student.name}</span>
                          <span className="text-[9px] text-slate-400 font-medium md:hidden">{student.roll_no}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.75 border font-mono font-black text-[10px] rounded-[10px] tracking-wide shadow-3xs uppercase ${getTradeBadgeStyle(student.trade?.code)}`}>
                        {student.trade?.code || 'GEN'}
                      </span>
                    </td>
                    
                    <td className="py-3.5 px-4 font-bold text-slate-755 whitespace-nowrap max-w-[180px] truncate" title={student.trade?.name || 'General Course'}>
                      {student.trade?.name || 'General Course'}
                    </td>
                    
                    <td className="py-3.5 px-4 text-slate-550 font-bold whitespace-nowrap">{student.batch_year}</td>
                    
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1.5 text-[11px] text-slate-605 font-semibold">
                          <svg className="w-3.5 h-3.5 text-slate-450 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {student.email || 'N/A'}
                        </span>
                        <span className="flex items-center gap-1.5 text-[10px] text-slate-405 font-semibold">
                          <svg className="w-3.5 h-3.5 text-slate-455 group-hover:text-indigo-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 00.099.283l-1.35 1.35a10.02 10.02 0 004.9 4.9l1.35-1.35a1 1 0 00.283-.099l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {student.phone || 'N/A'}
                        </span>
                      </div>
                    </td>
                    
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-black tracking-wide border rounded-[10px] shadow-3xs uppercase ${
                        student.status === 'Active' 
                          ? 'bg-emerald-50 border-emerald-200/60 text-emerald-700' 
                          : student.status === 'Completed'
                          ? 'bg-blue-50 border-blue-200/60 text-blue-700'
                          : 'bg-rose-50 border-rose-200/60 text-rose-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          student.status === 'Active'
                            ? 'bg-emerald-500 animate-pulse'
                            : student.status === 'Completed'
                            ? 'bg-blue-500'
                            : 'bg-rose-500'
                        }`} />
                        {student.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex justify-end items-center gap-1.5">
                        {/* View Action */}
                        <button
                          onClick={() => handleOpenViewModal(student)}
                          className="w-7 h-7 rounded-[5px] border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-3xs"
                          title="View Student profile"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        
                        {/* Edit Action */}
                        <button
                          onClick={() => handleOpenEditModal(student)}
                          className="w-7 h-7 rounded-[5px] border border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white hover:border-amber-500 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-3xs"
                          title="Edit Student details"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        
                        {/* Delete Action */}
                        <button
                          onClick={() => handleDeleteClick(student)}
                          className="w-7 h-7 rounded-[5px] border border-rose-200 bg-rose-50 text-rose-605 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-3xs"
                          title="Delete Student record"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400 font-medium">No students match your query.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-150 flex flex-row justify-between items-center gap-2 select-none">
            <span className="text-xs text-slate-555 font-bold">
              Showing <span className="font-extrabold text-slate-800">{startIndex + 1}</span> to <span className="font-extrabold text-slate-800">{endIndex}</span> of <span className="font-extrabold text-slate-800">{totalItems}</span> students
            </span>

            <div className="flex gap-1.5 items-center">
              {/* Prev Button */}
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                title="Previous Page"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Page Numbers */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                const isActive = currentPage === page
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-[6px] text-xs font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center ${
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
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 text-xs font-black"
                title="Next Page"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Student Modal */}
      {showViewModal && viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-3xl w-full max-h-[85vh] p-5.5 relative animate-zoom-in flex flex-col my-auto overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Student Profile Card</span>
              <button 
                onClick={() => { setShowViewModal(false); setViewingStudent(null); }}
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Profile Avatar Area */}
            <div className="flex flex-col items-center text-center mb-4 select-none">
              {viewingStudent.profile_photo ? (
                <img 
                  src={viewingStudent.profile_photo.startsWith('/') ? `${API_BASE_URL}${viewingStudent.profile_photo}` : viewingStudent.profile_photo} 
                  alt={viewingStudent.name} 
                  className="w-14 h-14 rounded-full border border-slate-200/60 object-cover shadow-md"
                />
              ) : (
                <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-bold text-lg shadow-md ${getAvatarBg(viewingStudent.name)}`}>
                  {getInitials(viewingStudent.name)}
                </div>
              )}
              <h3 className="text-sm font-black text-slate-800 mt-2">{viewingStudent.name}</h3>
              <span className="font-mono text-[10px] text-slate-405 font-bold uppercase tracking-wider mt-0.5">{viewingStudent.roll_no}</span>
              
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-black border rounded-[10px] uppercase mt-1.5 shadow-3xs ${
                viewingStudent.status === 'Active' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                  : viewingStudent.status === 'Completed'
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  viewingStudent.status === 'Active' ? 'bg-emerald-500 animate-pulse' : viewingStudent.status === 'Completed' ? 'bg-blue-500' : 'bg-rose-500'
                }`} />
                {viewingStudent.status}
              </span>
            </div>

            {/* Horizontal Tabs Navigation */}
            <div className="flex border-b border-slate-150 mb-5 overflow-x-auto no-scrollbar gap-6 select-none">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'academics', label: 'Academics' },
                { id: 'attendance', label: 'Attendance' },
                { id: 'fees', label: 'Fees Status' },
                { id: 'placement', label: 'Placement' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveViewTab(tab.id)}
                  className={`px-3 pt-2.5 pb-3.5 text-[10px] font-black uppercase tracking-wider border-b-2 -mb-px whitespace-nowrap cursor-pointer transition-all duration-200 ${
                    activeViewTab === tab.id
                      ? 'border-blue-600 text-blue-600 font-extrabold'
                      : 'border-transparent text-slate-400 hover:text-slate-605 hover:border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content container */}
            <div className="min-h-[190px] flex flex-col justify-between">
              <div className="flex-1">
                {renderViewTabContent()}
              </div>

              {/* Action buttons */}
              <div className="flex gap-2.5 justify-end pt-3.5 mt-3.5 border-t border-slate-100 select-none">
                <button
                  onClick={() => {
                    const studentToEdit = viewingStudent;
                    setShowViewModal(false);
                    setViewingStudent(null);
                    handleOpenEditModal(studentToEdit);
                  }}
                  className="py-2 px-4 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white rounded-[8px] cursor-pointer transition-all hover:scale-102 active:scale-98 shadow-sm flex items-center justify-center gap-1.5 uppercase tracking-wider"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Profile
                </button>
                <button
                  onClick={() => { setShowViewModal(false); setViewingStudent(null); }}
                  className="py-2 px-4 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-655 rounded-[8px] cursor-pointer transition-all active:scale-98 uppercase tracking-wider"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && studentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-[12px] shadow-2xl max-w-sm w-full p-6 relative animate-zoom-in">
            <div className="flex items-center gap-3.5 mb-4 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
                <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Confirm Delete</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Are you sure you want to delete student <span className="font-extrabold text-slate-800">"{studentToDelete.name}"</span> ({studentToDelete.roll_no})?
              <br />
              <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider block mt-1.5">⚠️ This action will permanently remove all associated logs (marks, attendance, fees, placements)!</span>
            </p>

            <div className="flex gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => { setShowDeleteConfirm(false); setStudentToDelete(null); }}
                className="py-2 px-4 text-xs font-bold bg-white border border-slate-200 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-[6px] cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="py-2 px-4.5 text-xs font-black bg-rose-600 hover:bg-rose-500 text-white rounded-[6px] cursor-pointer transition shadow-sm"
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

