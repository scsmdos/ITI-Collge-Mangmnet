import React, { useState } from 'react'

const API_BASE_URL = 'http://127.0.0.1:8000'

export default function MarksManager({ studentsMarks, onSaveMarks }) {
  const [selectedStudent, setSelectedStudent] = useState(null)
  
  // Grade Input States
  const [theoryMarks, setTheoryMarks] = useState('')
  const [theoryMax, setTheoryMax] = useState('100')
  
  const [practicalMarks, setPracticalMarks] = useState('')
  const [practicalMax, setPracticalMax] = useState('250')
  
  const [workshopMarks, setWorkshopMarks] = useState('')
  const [workshopMax, setWorkshopMax] = useState('100')

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleEditClick = (student) => {
    setSelectedStudent(student)
    setErrorMessage('')
    setSuccessMessage('')
    
    // Map existing marks to inputs
    const theory = student.marks.find(m => m.subject === 'Trade Theory')
    const practical = student.marks.find(m => m.subject === 'Trade Practical')
    const workshop = student.marks.find(m => m.subject === 'Workshop Calculation')

    setTheoryMarks(theory ? theory.marks_obtained.toString() : '0')
    setTheoryMax(theory ? theory.max_marks.toString() : '100')

    setPracticalMarks(practical ? practical.marks_obtained.toString() : '0')
    setPracticalMax(practical ? practical.max_marks.toString() : '250')

    setWorkshopMarks(workshop ? workshop.marks_obtained.toString() : '0')
    setWorkshopMax(workshop ? workshop.max_marks.toString() : '100')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudent) return

    const tMarks = parseInt(theoryMarks)
    const tMax = parseInt(theoryMax)
    const pMarks = parseInt(practicalMarks)
    const pMax = parseInt(practicalMax)
    const wMarks = parseInt(workshopMarks)
    const wMax = parseInt(workshopMax)

    if (tMarks > tMax || pMarks > pMax || wMarks > wMax) {
      setErrorMessage('Obtained marks cannot exceed Maximum Marks for any subject.')
      return
    }

    setErrorMessage('')
    setSuccessMessage('')
    setIsSaving(true)

    const payload = {
      student_id: selectedStudent.id,
      marks: [
        { subject: 'Trade Theory', marks_obtained: tMarks, max_marks: tMax },
        { subject: 'Trade Practical', marks_obtained: pMarks, max_marks: pMax },
        { subject: 'Workshop Calculation', marks_obtained: wMarks, max_marks: wMax }
      ]
    }

    try {
      const success = await onSaveMarks(payload)
      if (success) {
        setSuccessMessage('Grades updated successfully!')
        setTimeout(() => {
          setSelectedStudent(null)
          setSuccessMessage('')
        }, 1500)
      } else {
        setErrorMessage('Failed to update student grades.')
      }
    } catch (err) {
      setErrorMessage('Error communicating with backend.')
    } finally {
      setIsSaving(false)
    }
  }

  // Calculate average percentage for display
  const getAverage = (marks) => {
    if (!marks || marks.length === 0) return '0.0%'
    let obtainedTotal = 0
    let maxTotal = 0
    marks.forEach(m => {
      obtainedTotal += m.marks_obtained
      maxTotal += m.max_marks
    })
    if (maxTotal === 0) return '0.0%'
    return `${((obtainedTotal / maxTotal) * 100).toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      
      {/* Edit Marks Modal / Drawer */}
      {selectedStudent && (
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-[10px] shadow-sm animate-fadeIn">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200 mb-6">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Editing Grades For</span>
              <span className="text-sm font-bold text-slate-800 uppercase tracking-wider">{selectedStudent.name} ({selectedStudent.roll_no})</span>
            </div>
            <button 
              onClick={() => setSelectedStudent(null)} 
              className="text-xs text-slate-500 hover:text-slate-800 uppercase font-bold cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Trade Theory */}
              <div className="p-4 bg-white border border-slate-200 rounded-[10px] space-y-4 shadow-sm">
                <span className="block text-xs font-bold text-blue-600 uppercase tracking-wider">Trade Theory</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Marks Obtained</label>
                    <input
                      type="number"
                      value={theoryMarks}
                      onChange={(e) => setTheoryMarks(e.target.value)}
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[10px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Max Marks</label>
                    <input
                      type="number"
                      value={theoryMax}
                      onChange={(e) => setTheoryMax(e.target.value)}
                      min="1"
                      className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[10px] font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Trade Practical */}
              <div className="p-4 bg-white border border-slate-200 rounded-[10px] space-y-4 shadow-sm">
                <span className="block text-xs font-bold text-violet-600 uppercase tracking-wider">Trade Practical</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Marks Obtained</label>
                    <input
                      type="number"
                      value={practicalMarks}
                      onChange={(e) => setPracticalMarks(e.target.value)}
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[10px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Max Marks</label>
                    <input
                      type="number"
                      value={practicalMax}
                      onChange={(e) => setPracticalMax(e.target.value)}
                      min="1"
                      className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[10px] font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Workshop Calculation */}
              <div className="p-4 bg-white border border-slate-200 rounded-[10px] space-y-4 shadow-sm">
                <span className="block text-xs font-bold text-amber-600 uppercase tracking-wider">Workshop Calculation</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Marks Obtained</label>
                    <input
                      type="number"
                      value={workshopMarks}
                      onChange={(e) => setWorkshopMarks(e.target.value)}
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[10px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1.5 uppercase">Max Marks</label>
                    <input
                      type="number"
                      value={workshopMax}
                      onChange={(e) => setWorkshopMax(e.target.value)}
                      min="1"
                      className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500/50 rounded-[10px] font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-between items-center">
              <div>
                {errorMessage && <p className="text-rose-600 text-xs font-semibold">{errorMessage}</p>}
                {successMessage && <p className="text-emerald-600 text-xs font-semibold">{successMessage}</p>}
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-bold text-white uppercase tracking-wider rounded-[10px] cursor-pointer shadow-sm shadow-blue-500/10"
              >
                {isSaving ? 'Saving Grades...' : 'Save Performance Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grade Book Directory */}
      <div className="bg-white border border-slate-200 p-6 rounded-[10px] shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6 pb-2 border-b border-slate-200">Student Gradebook Registry</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Trade</th>
                <th className="py-3 px-4">Trade Theory</th>
                <th className="py-3 px-4">Trade Practical</th>
                <th className="py-3 px-4">Workshop Calc</th>
                <th className="py-3 px-4 text-center">Avg Score</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentsMarks && studentsMarks.length > 0 ? (
                studentsMarks.map((student) => {
                  const theory = student.marks.find(m => m.subject === 'Trade Theory')
                  const practical = student.marks.find(m => m.subject === 'Trade Practical')
                  const workshop = student.marks.find(m => m.subject === 'Workshop Calculation')
                  const avg = getAverage(student.marks)
                  
                  // Highlight red if avg < 50%
                  const isLowPerformer = parseFloat(avg) < 50.0

                  return (
                    <tr key={student.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{student.roll_no}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{student.name}</td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[10px] uppercase">{student.trade?.code || 'N/A'}</td>
                      
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        {theory ? `${theory.marks_obtained}/${theory.max_marks}` : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        {practical ? `${practical.marks_obtained}/${practical.max_marks}` : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        {workshop ? `${workshop.marks_obtained}/${workshop.max_marks}` : 'N/A'}
                      </td>
                      
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold font-mono border rounded-[10px] ${
                          isLowPerformer
                            ? 'bg-rose-50 border-rose-100 text-rose-600'
                            : 'bg-emerald-50 border-emerald-100 text-emerald-600'
                        }`}>
                          {avg}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleEditClick(student)}
                          className="px-3 py-1 border border-slate-200 hover:border-slate-300 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 rounded-[10px] bg-white cursor-pointer shadow-sm transition"
                        >
                          Modify Grades
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400 font-medium">No student records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
