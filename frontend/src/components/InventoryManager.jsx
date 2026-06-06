import React, { useState } from 'react'

export default function InventoryManager({ inventories, trades, onAddInventory }) {
  const [selectedTradeId, setSelectedTradeId] = useState('')
  const [itemName, setItemName] = useState('')
  const [totalQty, setTotalQty] = useState('')
  const [availableQty, setAvailableQty] = useState('')
  const [condition, setCondition] = useState('Good')
  const [searchQuery, setSearchQuery] = useState('')
  const [tradeFilter, setTradeFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  // Calculate statistics
  const totalItems = inventories.length
  const totalQtySum = inventories.reduce((sum, item) => sum + parseInt(item.total_qty), 0)
  const availableQtySum = inventories.reduce((sum, item) => sum + parseInt(item.available_qty), 0)
  const repairQtySum = inventories.filter(item => item.condition === 'Needs Repair').length
  const condemnedQtySum = inventories.filter(item => item.condition === 'Condemned').length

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
      setSelectedTradeId('')
      setItemName('')
      setTotalQty('')
      setAvailableQty('')
      setCondition('Good')
    }
    setLoading(false)
  }

  // Filter inventories list
  const filteredInventories = inventories.filter(item => {
    const matchesTrade = tradeFilter === 'All' || item.trade_id === parseInt(tradeFilter)
    const matchesSearch = 
      item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.trade?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.trade?.code.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTrade && matchesSearch
  })

  return (
    <div className="space-y-6">
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50/35 border border-blue-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Unique Stock Items</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{totalItems}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Registered machine & tool types</span>
        </div>
        <div className="bg-emerald-50/35 border border-emerald-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Available Stock</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{availableQtySum} / {totalQtySum}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-medium">Currently in store room</span>
        </div>
        <div className="bg-amber-50/35 border border-amber-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Needs Repair / Maintenance</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{repairQtySum}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Awaiting service / overhaul</span>
        </div>
        <div className="bg-rose-50/35 border border-rose-200/60 p-4 rounded-[10px]">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Condemned / Out of Use</span>
          <span className="text-2xl font-black text-slate-800 block mt-1">{condemnedQtySum}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Declared unusable / scrap</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Inventories Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Workshop & Tool Room Inventory</h3>
                <p className="text-[10px] text-slate-400">Manage lab equipment, tools, and machineries</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  type="text" 
                  placeholder="Search tool or item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 w-full sm:w-48 text-slate-700 transition"
                />
                <select 
                  value={tradeFilter}
                  onChange={(e) => setTradeFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/50 text-slate-600 transition"
                >
                  <option value="All">All Trades</option>
                  {trades.map(trade => (
                    <option key={trade.id} value={trade.id}>{trade.code}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">Associated Trade</th>
                    <th className="py-2.5 px-3">Total Qty</th>
                    <th className="py-2.5 px-3">Available Qty</th>
                    <th className="py-2.5 px-3 text-right">Condition Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInventories.length > 0 ? (
                    filteredInventories.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition duration-150 text-slate-600">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{item.item_name}</td>
                        <td className="py-2.5 px-3 text-[10px] uppercase font-bold text-slate-500">{item.trade?.name} ({item.trade?.code})</td>
                        <td className="py-2.5 px-3">{item.total_qty} units</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{item.available_qty} units</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-bold border rounded-[10px] ${
                            item.condition === 'Good'
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                              : item.condition === 'Needs Repair'
                              ? 'bg-amber-50 border-amber-100 text-amber-700'
                              : 'bg-rose-50 border-rose-100 text-rose-700'
                          }`}>
                            {item.condition}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400 font-medium">No tools found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Add Inventory Form */}
        <div className="bg-white border border-slate-200 rounded-[10px] p-5 shadow-xs h-fit">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Register Tool / Machine</h3>
            <p className="text-[10px] text-slate-400">Add workshop equipment to stock logs</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Workshop/Trade</label>
              <select
                required
                value={selectedTradeId}
                onChange={(e) => setSelectedTradeId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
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
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Item/Tool Name</label>
              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                placeholder="e.g. Micrometer Screw Gauge"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Quantity</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={totalQty}
                  onChange={(e) => setTotalQty(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. 20"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Available Quantity</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={availableQty}
                  onChange={(e) => setAvailableQty(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
                  placeholder="e.g. 18"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Physical Condition</label>
              <select
                required
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[6px] px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-slate-700 transition"
              >
                <option value="Good">Good Working Condition</option>
                <option value="Needs Repair">Needs Calibration/Repair</option>
                <option value="Condemned">Condemned (Out of use)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loading ? 'Registering...' : 'Register Item'}
            </button>
          </form>
        </div>

      </div>

    </div>
  )
}
