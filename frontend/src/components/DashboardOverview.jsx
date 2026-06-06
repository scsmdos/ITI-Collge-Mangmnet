import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'

export default function DashboardOverview({ stats, recentStudents, trades, onTabChange }) {
  if (!stats) return null;

  const COLORS = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#ec4899'];

  // Safe chart data mapping
  const chartData = trades && trades.length > 0
    ? trades.map(trade => ({
      name: trade.name.split(' ')[0] || trade.name, // Use first word of trade name for X-axis neatness
      students: trade.students_count || 0,
    }))
    : [
      { name: 'Electrician', students: 0 },
      { name: 'Fitter', students: 0 },
      { name: 'COPA', students: 0 },
      { name: 'Welder', students: 0 }
    ];

  const cards = [
    {
      title: 'Total Students',
      value: stats.total_students,
      subtext: `${stats.active_students} Active / ${stats.total_students - stats.active_students} Outgoing`,
      bgColor: 'bg-blue-600 border-blue-600 text-white',
      icon: (
        <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
    {
      title: 'Active Trades',
      value: stats.total_trades,
      subtext: 'Govt. ITI courses',
      bgColor: 'bg-violet-600 border-violet-600 text-white',
      icon: (
        <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      )
    },
    {
      title: 'Instructors',
      value: stats.total_instructors,
      subtext: 'Trade staff',
      bgColor: 'bg-emerald-600 border-emerald-600 text-white',
      icon: (
        <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      title: 'Attendance Rate',
      value: `${stats.attendance_rate}%`,
      subtext: 'From active logs',
      bgColor: 'bg-amber-500 border-amber-500 text-white',
      icon: (
        <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 00-2 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      )
    },
    {
      title: 'Avg. Score',
      value: `${stats.avg_marks}%`,
      subtext: 'Last exam avg.',
      bgColor: 'bg-rose-500 border-rose-500 text-white',
      icon: (
        <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      title: 'Fees Collected',
      value: `₹${parseFloat(stats.total_fees_collected || 0).toLocaleString('en-IN')}`,
      subtext: 'Tuition collected',
      bgColor: 'bg-teal-600 border-teal-600 text-white',
      icon: (
        <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6M9 11h6M9 14h3a2.5 2.5 0 000-5H9M12 14l4 4" />
        </svg>
      )
    }
  ]

  return (
    <div className="space-y-6">

      {/* Summary Cards - 6 cards, single row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className={`border ${card.bgColor} p-4 rounded-[10px] hover:shadow-md hover:brightness-105 hover:scale-[1.02] transition duration-150`}
          >
            <div className="flex justify-between items-center mb-3">
              <span className="text-[9px] font-black text-white/90 uppercase tracking-wider whitespace-nowrap truncate pr-1">{card.title}</span>
              {card.icon}
            </div>
            <div>
              <span className="text-xl font-black text-white block leading-none mb-1 whitespace-nowrap">{card.value}</span>
              <span className="text-[9px] text-white/75 font-semibold uppercase tracking-widest whitespace-nowrap">{card.subtext}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Live Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Trade Enrollment Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Student Enrollment by Trade</h3>
            <p className="text-[10px] text-slate-400">Total student counts mapped to current active ITI courses</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 700 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 9, fontWeight: 700 }} stroke="#94a3b8" />
                <Tooltip
                  cursor={false}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold' }}
                />
                <Bar dataKey="students" radius={[4, 4, 0, 0]} barSize={25}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trade Proportions Pie Chart */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Trade Capacity Proportions</h3>
            <p className="text-[10px] text-slate-400">Relative trade occupancy as a percentage of total student capacity</p>
          </div>
          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="students"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold' }}
                  formatter={(value, name) => [`${value} Students`, name]}
                />
                <Legend
                  iconSize={8}
                  iconType="circle"
                  layout="horizontal"
                  verticalAlign="bottom"
                  align="center"
                  wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', paddingTop: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Grid: Info Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Admissions */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Recent Admissions</h3>
              <p className="text-[10px] text-slate-400">Latest students admitted to the college</p>
            </div>
            <button
              onClick={() => onTabChange('students')}
              className="text-[10px] text-blue-600 hover:text-blue-500 font-bold uppercase tracking-wider cursor-pointer"
            >
              View Directory &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                  <th className="py-2.5 px-3">Roll No</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Selected Trade</th>
                  <th className="py-2.5 px-3">Batch</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentStudents && recentStudents.length > 0 ? (
                  recentStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-500">{student.roll_no}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{student.name}</td>
                      <td className="py-2.5 px-3">{student.trade?.name || 'General'}</td>
                      <td className="py-2.5 px-3 text-slate-500">{student.batch_year}</td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="inline-block px-2 py-0.5 text-[9px] font-bold bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-[10px]">
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400 font-medium">No students registered yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Operations panel */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">Academic Operations</h3>
            <p className="text-[10px] text-slate-400 mb-4">Quick shortcuts to manage your daily college registers.</p>

            <div className="space-y-3">
              <button
                onClick={() => onTabChange('attendance')}
                className="w-full text-left p-3 bg-slate-50 border border-slate-200 hover:border-slate-350 hover:shadow-xs transition duration-150 flex items-center gap-3.5 cursor-pointer rounded-[10px]"
              >
                <div className="w-7 h-7 rounded-[10px] bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center font-bold text-xs shrink-0">
                  A
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-800 leading-tight">Daily Attendance Register</span>
                  <span className="text-[9px] text-slate-500 leading-tight">Mark student attendance for current date</span>
                </div>
              </button>

              <button
                onClick={() => onTabChange('marks')}
                className="w-full text-left p-3 bg-slate-50 border border-slate-200 hover:border-slate-350 hover:shadow-xs transition duration-150 flex items-center gap-3.5 cursor-pointer rounded-[10px]"
              >
                <div className="w-7 h-7 rounded-[10px] bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center font-bold text-xs shrink-0">
                  M
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-800 leading-tight">Gradebook Registrations</span>
                  <span className="text-[9px] text-slate-500 leading-tight">Record theory and practical exam marks</span>
                </div>
              </button>

              <button
                onClick={() => onTabChange('trades')}
                className="w-full text-left p-3 bg-slate-50 border border-slate-200 hover:border-slate-350 hover:shadow-xs transition duration-150 flex items-center gap-3.5 cursor-pointer rounded-[10px]"
              >
                <div className="w-7 h-7 rounded-[10px] bg-violet-50 border border-violet-200 text-violet-600 flex items-center justify-center font-bold text-xs shrink-0">
                  T
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-800 leading-tight">Trade Directory</span>
                  <span className="text-[9px] text-slate-500 leading-tight">Review or introduce new ITI trade courses</span>
                </div>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 mt-4 text-[9px] text-slate-400 flex items-center justify-between">
            <span>ITI SYSTEM V1.0</span>
            <span>POWERED BY LARAVEL API</span>
          </div>
        </div>

      </div>

    </div>
  )
}
