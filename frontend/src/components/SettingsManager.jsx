import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { FiSettings, FiPhone, FiMonitor, FiBell, FiSave } from 'react-icons/fi';
import { FaBuilding } from 'react-icons/fa';

export default function SettingsManager({ apiFetch, apiBaseUrl }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState({
    institute_name: 'ITI College',
    institute_tagline: 'Empowering Future Innovators',
    contact_email: 'admin@iti-college.edu',
    contact_phone: '+91 98765 43210',
    address: '123 Education Lane, Tech City, India',
    currency_symbol: '₹',
    academic_year: '2025-2026',
    enable_notifications: 'true',
    theme_color: '#2563eb',
  });

  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await apiFetch(`${apiBaseUrl}/api/iti/settings`);
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(prev => ({ ...prev, ...data.settings }));
      }
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 'true' : 'false') : value
    }));
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch(`${apiBaseUrl}/api/iti/settings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Settings saved successfully!');
      } else {
        toast.error('Failed to save settings.');
      }
    } catch (error) {
      toast.error('Network error occurred.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const TABS = [
    { id: 'general', label: 'General Info', icon: <FaBuilding className="text-sm" /> },
    { id: 'contact', label: 'Contact Details', icon: <FiPhone className="text-sm" /> },
    { id: 'system', label: 'System Prefs', icon: <FiMonitor className="text-sm" /> },
    { id: 'notifications', label: 'Alerts', icon: <FiBell className="text-sm" /> },
  ];

  return (
    <div className="space-y-6">
      
      {/* Top action bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 p-4.5 rounded-[8px] shadow-md transition-all duration-350">
        <div className="flex flex-col select-none">
          <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <FiSettings className="w-4 h-4" />
            Software Settings
          </h2>
          <p className="text-[10px] text-blue-100 font-bold opacity-85 mt-0.5">Manage institute identity and system configurations</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Sidebar Nav (Matching other UI borders and curves) */}
        <div className="w-full lg:w-64 shrink-0">
          <div className="bg-white rounded-[8px] shadow-sm border border-slate-200 overflow-hidden sticky top-6">
            <div className="p-3 border-b border-slate-100 bg-slate-50/50">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Settings Menu</span>
            </div>
            <nav className="flex flex-col">
              {TABS.map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-bold transition-all border-l-4 ${activeTab === tab.id ? 'border-blue-600 bg-blue-50/50 text-blue-700' : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <span className={`${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'}`}>
                    {tab.icon}
                  </span>
                  <span className="uppercase tracking-wider">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-grow">
          <div className="bg-white rounded-[8px] shadow-sm border border-slate-200 overflow-hidden relative">
            {saving && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600"></div>
              </div>
            )}
            
            <form onSubmit={saveSettings}>
              
              <div className="p-6 min-h-[300px]">
                
                {/* General Settings */}
                {activeTab === 'general' && (
                  <div className="space-y-5 animate-fade-in">
                    <div className="border-b border-slate-100 pb-2 mb-4">
                      <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Institute Identity</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Institute Name *</label>
                        <input type="text" name="institute_name" value={settings.institute_name} onChange={handleChange} required className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Tagline</label>
                        <input type="text" name="institute_tagline" value={settings.institute_tagline} onChange={handleChange} className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Complete Address</label>
                        <textarea name="address" rows="3" value={settings.address} onChange={handleChange} className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px] resize-none"></textarea>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contact Settings */}
                {activeTab === 'contact' && (
                  <div className="space-y-5 animate-fade-in">
                    <div className="border-b border-slate-100 pb-2 mb-4">
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Contact Information</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Official Email *</label>
                        <input type="email" name="contact_email" value={settings.contact_email} onChange={handleChange} required className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Support Phone</label>
                        <input type="text" name="contact_phone" value={settings.contact_phone} onChange={handleChange} className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                    </div>
                  </div>
                )}

                {/* System Settings */}
                {activeTab === 'system' && (
                  <div className="space-y-5 animate-fade-in">
                    <div className="border-b border-slate-100 pb-2 mb-4">
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Localization & Preferences</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Currency Symbol</label>
                        <input type="text" name="currency_symbol" value={settings.currency_symbol} onChange={handleChange} className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Academic Year</label>
                        <input type="text" name="academic_year" value={settings.academic_year} onChange={handleChange} className="w-full bg-white border border-slate-200 focus:border-blue-500/50 text-xs px-3.5 py-2.5 focus:outline-none text-slate-800 rounded-[8px]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Primary Theme Color</label>
                        <div className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-[8px]">
                          <input type="color" name="theme_color" value={settings.theme_color} onChange={handleChange} className="h-8 w-14 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs font-bold text-slate-800">{settings.theme_color}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Notifications */}
                {activeTab === 'notifications' && (
                  <div className="space-y-5 animate-fade-in">
                    <div className="border-b border-slate-100 pb-2 mb-4">
                      <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Alerts & Notifications</span>
                    </div>

                    <div className="space-y-4">
                      <label className="flex items-start p-4 border border-slate-200 rounded-[8px] cursor-pointer hover:bg-slate-50 transition-colors shadow-sm">
                        <div className="flex-shrink-0 mr-3 mt-0.5">
                          <input type="checkbox" name="enable_notifications" checked={settings.enable_notifications === 'true'} onChange={handleChange} className="w-4 h-4 text-amber-600 rounded border-slate-300 focus:ring-amber-500" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-slate-800 uppercase tracking-wider">Enable System Notifications</span>
                          <span className="block text-[10px] text-slate-500 mt-1 font-medium">Receive important email and in-app alerts for critical events such as new admissions, low attendance, and fee payments.</span>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button 
                  type="submit" 
                  disabled={saving}
                  className="px-5 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white rounded-[6px] flex items-center gap-2 cursor-pointer uppercase tracking-wider shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-150 whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <FiSave className="w-3.5 h-3.5" />
                  Save Configuration
                </button>
              </div>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
