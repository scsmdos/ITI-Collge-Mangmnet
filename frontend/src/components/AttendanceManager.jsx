import React, { useState, useEffect } from 'react'

const API_BASE_URL = 'http://127.0.0.1:8000'

export default function AttendanceManager({ trades }) {
  const [selectedTrade, setSelectedTrade] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  
  const [rollSheet, setRollSheet] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Fetch student attendance sheet when trade or date changes
  const fetchRollSheet = async () => {
    if (!selectedTrade || !selectedDate) return
    setIsLoading(true)
    setSaveSuccess('')
    setSaveError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/attendance?trade_id=${selectedTrade}&date=${selectedDate}`)
      const data = await res.json()
      if (data.success) {
        setRollSheet(data.sheet || [])
      } else {
        throw new Error(data.error || 'Failed to fetch roll sheet')
      }
    } catch (err) {
      setSaveError(err.message || 'Error fetching attendance sheet.')
      setRollSheet([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRollSheet()
  }, [selectedTrade, selectedDate])

  const handleStatusChange = (studentId, status) => {
    setRollSheet(prev => 
      prev.map(row => row.student_id === studentId ? { ...row, status } : row)
    )
  }

  const handleMarkAll = (status) => {
    setRollSheet(prev => prev.map(row => ({ ...row, status })))
  }

  const handleSaveAttendance = async () => {
    // Check if any student status is Unmarked
    const hasUnmarked = rollSheet.some(row => row.status === 'Unmarked' || !row.status)
    if (hasUnmarked) {
      setSaveError('Please mark attendance for all students before saving.')
      return
    }

    setSaveError('')
    setSaveSuccess('')
    setIsSaving(true)

    // Prepare payload
    const records = rollSheet.map(row => ({
      student_id: row.student_id,
      status: row.status
    }))

    try {
      const res = await fetch(`${API_BASE_URL}/api/iti/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: selectedDate,
          records
        })
      })

      const data = await res.json()
      if (data.success) {
        setSaveSuccess('Daily attendance register saved successfully!')
        fetchRollSheet()
      } else {
        throw new Error(data.error || 'Failed to save attendance.')
      }
    } catch (err) {
      setSaveError(err.message || 'Error saving attendance sheet.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Search Filter Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 border border-slate-200 p-4 rounded-[10px] shadow-sm">
        <div className="flex flex-wrap gap-4 items-center w-full sm:w-auto">
          {/* Trade Select */}
          <div>
            <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Select Trade Class</label>
            <select
              value={selectedTrade}
              onChange={(e) => setSelectedTrade(e.target.value)}
              className="bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3 py-2 focus:outline-none text-slate-600 rounded-[10px] cursor-pointer w-[200px]"
            >
              <option value="">Choose Course...</option>
              {trades.map(trade => (
                <option key={trade.id} value={trade.id}>{trade.name} ({trade.code})</option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Register Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3 py-[7px] focus:outline-none text-slate-800 rounded-[10px] w-[160px]"
            />
          </div>
        </div>

        {selectedTrade && rollSheet.length > 0 && (
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => handleMarkAll('Present')}
              className="flex-1 sm:flex-initial px-3 py-1.5 border border-slate-200 text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer rounded-[10px] bg-white text-slate-600 shadow-sm"
            >
              Mark All Present
            </button>
            <button
              onClick={() => handleMarkAll('Absent')}
              className="flex-1 sm:flex-initial px-3 py-1.5 border border-slate-200 text-[10px] font-bold uppercase tracking-wider hover:bg-rose-50 hover:text-rose-600 cursor-pointer rounded-[10px] bg-white text-slate-600 shadow-sm"
            >
              Mark All Absent
            </button>
          </div>
        )}
      </div>

      {/* Attendance Register Table */}
      <div className="bg-white border border-slate-200 p-6 rounded-[10px] shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6 pb-2 border-b border-slate-200">
          Daily Attendance Sheet {selectedDate ? `- ${selectedDate}` : ''}
        </h3>

        {!selectedTrade ? (
          <div className="py-16 text-center text-slate-400 font-medium">
            Please select an ITI Trade Course from the dropdown filter to load the student roll sheet.
          </div>
        ) : isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-xs text-slate-400">Loading student profiles...</span>
          </div>
        ) : rollSheet.length === 0 ? (
          <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-[10px] font-medium">
            No active students enrolled in this trade course to mark attendance.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4 text-center">Mark Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rollSheet.map((student) => (
                    <tr key={student.student_id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{student.roll_no}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{student.name}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex justify-center items-center gap-4">
                          
                          {/* Present */}
                          <label className={`flex items-center gap-2 px-3 py-1.5 border font-bold cursor-pointer transition select-none rounded-[10px] text-[10px] ${
                            student.status === 'Present'
                              ? 'bg-emerald-50 border-emerald-500/40 text-emerald-700 font-extrabold shadow-sm'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-600'
                          }`}>
                            <input 
                              type="radio" 
                              name={`attendance-${student.student_id}`}
                              checked={student.status === 'Present'}
                              onChange={() => handleStatusChange(student.student_id, 'Present')}
                              className="hidden"
                            />
                            PRESENT
                          </label>

                          {/* Absent */}
                          <label className={`flex items-center gap-2 px-3 py-1.5 border font-bold cursor-pointer transition select-none rounded-[10px] text-[10px] ${
                            student.status === 'Absent'
                              ? 'bg-rose-50 border-rose-500/40 text-rose-700 font-extrabold shadow-sm'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-600'
                          }`}>
                            <input 
                              type="radio" 
                              name={`attendance-${student.student_id}`}
                              checked={student.status === 'Absent'}
                              onChange={() => handleStatusChange(student.student_id, 'Absent')}
                              className="hidden"
                            />
                            ABSENT
                          </label>

                          {/* Leave */}
                          <label className={`flex items-center gap-2 px-3 py-1.5 border font-bold cursor-pointer transition select-none rounded-[10px] text-[10px] ${
                            student.status === 'Leave'
                              ? 'bg-amber-50 border-amber-500/40 text-amber-700 font-extrabold shadow-sm'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-600'
                          }`}>
                            <input 
                              type="radio" 
                              name={`attendance-${student.student_id}`}
                              checked={student.status === 'Leave'}
                              onChange={() => handleStatusChange(student.student_id, 'Leave')}
                              className="hidden"
                            />
                            LEAVE
                          </label>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Error and success alert block */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-slate-100">
              <div className="mr-auto">
                {saveError && <p className="text-rose-600 text-xs font-semibold">{saveError}</p>}
                {saveSuccess && <p className="text-emerald-600 text-xs font-semibold">{saveSuccess}</p>}
              </div>

              <button
                onClick={handleSaveAttendance}
                disabled={isSaving}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider rounded-[10px] w-full sm:w-auto cursor-pointer shadow-sm shadow-blue-500/10"
              >
                {isSaving ? 'Saving Register...' : 'Save Daily Attendance'}
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}
