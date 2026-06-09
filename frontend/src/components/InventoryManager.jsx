import React, { useState, useEffect } from 'react'

export default function InventoryManager({ inventories, trades, onAddInventory, onDeleteInventory }) {
  const [showFormModal, setShowFormModal] = useState(false)
  const [selectedTradeId, setSelectedTradeId] = useState('')
  const [itemName, setItemName] = useState('')
  const [totalQty, setTotalQty] = useState('')
  const [availableQty, setAvailableQty] = useState('')
  const [condition, setCondition] = useState('Good')
  const [searchQuery, setSearchQuery] = useState('')
  const [tradeFilter, setTradeFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  // Search, Filtering, Sorting and Pagination States
  const [sortBy, setSortBy] = useState('item_name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [showMobileActions, setShowMobileActions] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Calculate statistics
  const totalItems = inventories.length
  const totalQtySum = inventories.reduce((sum, item) => sum + parseInt(item.total_qty || 0), 0)
  const availableQtySum = inventories.reduce((sum, item) => sum + parseInt(item.available_qty || 0), 0)
  const repairQtySum = inventories.filter(item => item.condition === 'Needs Repair').length
  const condemnedQtySum = inventories.filter(item => item.condition === 'Condemned').length

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, tradeFilter, sortBy, sortDirection])

  const handleCloseModal = () => {
    setSelectedTradeId('')
    setItemName('')
    setTotalQty('')
    setAvailableQty('')
    setCondition('Good')
    setShowFormModal(false)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!selectedTradeId || !itemName || !totalQty || !availableQty) return;

    if (parseInt(availableQty) > parseInt(totalQty)) {
      alert("Available quantity cannot exceed total quantity.")
      return;
    }

    setLoading(true)
    const success = await onAddInventory({
      trade_id: selectedTradeId,
      item_name: itemName,
      total_qty: parseInt(totalQty),
      available_qty: parseInt(availableQty),
      condition: condition
    })

    if (success) {
      handleCloseModal()
    }
    setLoading(false)
  }

  // Filter inventories list
  const filteredInventories = inventories.filter(item => {
    const matchesTrade = tradeFilter === 'All' || item.trade_id === parseInt(tradeFilter)
    const matchesSearch = 
      item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.trade?.name && item.trade.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.trade?.code && item.trade.code.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesTrade && matchesSearch
  })

  // Sort inventories list
  const sortedInventories = [...filteredInventories].sort((a, b) => {
    let valA, valB
    
    if (sortBy === 'item_name') {
      valA = (a.item_name || '').toLowerCase()
      valB = (b.item_name || '').toLowerCase()
    } else if (sortBy === 'trade') {
      valA = (a.trade?.code || '').toLowerCase()
      valB = (b.trade?.code || '').toLowerCase()
    } else if (sortBy === 'total_qty') {
      valA = parseInt(a.total_qty || 0)
      valB = parseInt(b.total_qty || 0)
    } else if (sortBy === 'available_qty') {
      valA = parseInt(a.available_qty || 0)
      valB = parseInt(b.available_qty || 0)
    } else if (sortBy === 'condition') {
      valA = (a.condition || '').toLowerCase()
      valB = (b.condition || '').toLowerCase()
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  // Pagination Calculations
  const totalItemsCount = sortedInventories.length
  const totalPages = Math.ceil(totalItemsCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItemsCount)
  const paginatedInventories = sortedInventories.slice(startIndex, startIndex + itemsPerPage)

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
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Tool Room & Workshop Inventory</h3>
            <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Track lab equipment, machineries, spare tools, and stock conditions</p>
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
            Register Stock Item
          </button>
        </div>
      </div>

      {/* Premium Colorful Stats Board with rounded-[12px] curves */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 select-none">
        
        {/* Unique Stock Items */}
        <div className="bg-gradient-to-br from-blue-50/70 via-white to-blue-50/30 border border-blue-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-blue-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-blue-100 text-blue-700 border border-blue-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Unique Stock Items</span>
              <span className="text-2xl font-bold text-blue-900 font-mono leading-tight mt-0.5 block">{totalItems}</span>
              <span className="text-[9px] text-blue-600/70 font-semibold block mt-1">Registered Machines & Tools</span>
            </div>
          </div>
        </div>

        {/* Total Available Stock */}
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 border border-emerald-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-emerald-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Total Available Stock</span>
              <span className="text-2xl font-bold text-emerald-900 font-mono leading-tight mt-0.5 block">{availableQtySum} / {totalQtySum}</span>
              <span className="text-[9px] text-emerald-600/70 font-semibold block mt-1">Units Currently In Store Room</span>
            </div>
          </div>
        </div>

        {/* Needs Repair / Maintenance */}
        <div className="bg-gradient-to-br from-amber-50/70 via-white to-amber-50/30 border border-amber-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-amber-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-amber-100 text-amber-800 border border-amber-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Needs Maintenance</span>
              <span className="text-2xl font-bold text-amber-900 font-mono leading-tight mt-0.5 block">{repairQtySum}</span>
              <span className="text-[9px] text-amber-600/70 font-semibold block mt-1">Awaiting Service / Calibration</span>
            </div>
          </div>
        </div>

        {/* Condemned / Out of Use */}
        <div className="bg-gradient-to-br from-rose-50/70 via-white to-rose-50/30 border border-rose-200 rounded-[12px] p-5 shadow-2xs hover:shadow-md hover:border-rose-400 group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-500" />
          <div className="flex items-center space-x-4 mt-1">
            <div className="p-3 bg-rose-100 text-rose-700 border border-rose-200/50 rounded-[8px] group-hover:scale-105 transition-transform duration-250">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Out of Use</span>
              <span className="text-2xl font-bold text-rose-900 font-mono leading-tight mt-0.5 block">{condemnedQtySum}</span>
              <span className="text-[9px] text-rose-600/70 font-semibold block mt-1">Declared Unusable / Scrap</span>
            </div>
          </div>
        </div>

      </div>

      {/* Full-width Stock Table & Controls */}
      <div className="bg-white border border-slate-200 rounded-[10px] shadow-sm flex flex-col justify-between overflow-hidden">
        
        <div>
          {/* Header and Filter Row */}
          <div className="p-5 border-b border-slate-100 space-y-4">
            <div className="flex justify-between items-center w-full md:w-auto">
              <div className="flex items-center gap-2">
                <span className="w-1 h-3.5 bg-blue-600 rounded-full"></span>
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Workshop & Tool Room Registry</h3>
                  <p className="text-[10px] text-slate-405 mt-0.5">Manage lab equipments, tool calibration logs, and trade specific stock levels</p>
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
                  placeholder="Search tool or item name, associated trade, etc..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3.5 py-2 pl-9 text-slate-850 focus:outline-none focus:border-blue-500/50 rounded-[8px] transition duration-150"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Trade Filter Dropdown */}
              <div className="w-full sm:w-40">
                <select 
                  value={tradeFilter}
                  onChange={(e) => setTradeFilter(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2 text-slate-700 focus:outline-none focus:border-blue-500/50 rounded-[8px] cursor-pointer"
                >
                  <option value="All">All Trades</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id}>{trade.code} - {trade.name}</option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-black text-[10px] tracking-wider uppercase select-none whitespace-nowrap">
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('item_name')}>
                    <div className="flex items-center space-x-1">
                      <span>Item Name</span>
                      {sortBy === 'item_name' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('trade')}>
                    <div className="flex items-center space-x-1">
                      <span>Associated Trade / Lab</span>
                      {sortBy === 'trade' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('total_qty')}>
                    <div className="flex items-center space-x-1">
                      <span>Total Stock Qty</span>
                      {sortBy === 'total_qty' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer hover:text-slate-900" onClick={() => toggleSort('available_qty')}>
                    <div className="flex items-center space-x-1">
                      <span>Available Stock Qty</span>
                      {sortBy === 'available_qty' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 text-center cursor-pointer hover:text-slate-900" onClick={() => toggleSort('condition')}>
                    <div className="flex items-center justify-center space-x-1">
                      <span>Physical Condition</span>
                      {sortBy === 'condition' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </div>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedInventories.length > 0 ? (
                  paginatedInventories.map((item) => (
                    <tr key={item.id} className="hover:bg-indigo-50/20 group transition-colors duration-150 text-slate-655">
                      
                      {/* Item Name */}
                      <td className="py-1.5 px-3 font-bold text-slate-800 whitespace-nowrap">{item.item_name}</td>
                      
                      {/* Associated Trade */}
                      <td className="py-1.5 px-3 whitespace-nowrap">
                        <span className="inline-block bg-slate-50 border border-slate-200 text-slate-500 font-bold font-mono text-[9px] px-2 py-0.5 rounded-[8px] uppercase">
                          {item.trade?.code || 'GEN'}
                        </span>
                        <span className="ml-2 font-semibold text-slate-700 text-xs">{item.trade?.name || 'General Workshop'}</span>
                      </td>

                      {/* Total Quantity */}
                      <td className="py-1.5 px-3 font-mono font-bold text-slate-500 whitespace-nowrap">
                        {item.total_qty} units
                      </td>

                      {/* Available Quantity */}
                      <td className="py-1.5 px-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                        {item.available_qty} units
                      </td>

                      {/* Physical Condition Status */}
                      <td className="py-1.5 px-3 text-center">
                        <span className={`inline-block px-2.5 py-0.75 text-[10px] font-bold border rounded-[10px] whitespace-nowrap min-w-[96px] text-center ${
                          item.condition === 'Good'
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                            : item.condition === 'Needs Repair'
                            ? 'bg-amber-50 border-amber-250 text-amber-800'
                            : 'bg-rose-50 border-rose-250 text-rose-700'
                        }`}>
                          {item.condition}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-1.5 px-3 text-right">
                        <button
                          onClick={() => { if(window.confirm('Are you sure you want to delete this inventory item?')) onDeleteInventory(item.id) }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Item"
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
                    <td colSpan="6" className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span className="text-xs font-bold text-slate-400">No stock tools found matching filters.</span>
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

      {/* Register Stock Tool Modal Dialog */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="bg-white border border-slate-105 rounded-[12px] shadow-2xl max-w-md w-full max-h-[90vh] p-6 relative animate-zoom-in flex flex-col my-auto overflow-y-auto no-scrollbar">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Register Tool / Machine</h3>
                <p className="text-[10px] text-slate-405 mt-0.5">Add new workshop equipment to stock log registry</p>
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
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Select Workshop/Trade *</label>
                <select
                  required
                  value={selectedTradeId}
                  onChange={(e) => setSelectedTradeId(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                >
                  <option value="">-- Select Trade Lab --</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id}>
                      {trade.name} ({trade.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Item/Tool Name *</label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]"
                  placeholder="e.g. Micrometer Screw Gauge"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Total Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={totalQty}
                    onChange={(e) => setTotalQty(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold"
                    placeholder="e.g. 20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Available Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={availableQty}
                    onChange={(e) => setAvailableQty(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] font-mono font-bold"
                    placeholder="e.g. 18"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Physical Condition *</label>
                <select
                  required
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-700 rounded-[8px] cursor-pointer"
                >
                  <option value="Good">Good Working Condition</option>
                  <option value="Needs Repair">Needs Calibration/Repair</option>
                  <option value="Condemned">Condemned (Out of use)</option>
                </select>
              </div>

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
                  {loading ? 'Registering...' : 'Register Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

