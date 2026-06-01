import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { useAuth } from '../hooks/useAuth';
import { useNotificationHook } from '../hooks/useNotification';
import { createPolitician, deletePolitician, updatePolitician } from '../api/politicians';

const US_STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];
const INDIA_STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const POSITIONS = ['Member of Parliament','Member of Legislative Assembly','Member of Legislative Council','Chief Minister','Minister','Mayor','Councillor','US Senator','US Representative','State Senator','State Representative','Governor','Lieutenant Governor','State Attorney General','PAC Director','Campaign Manager','Party Chairman','Other'];
const PARTIES_INDIA = ['BJP','INC','AAP','TMC','SP','BSP','JDU','NCP','SS','CPI','CPM','YSRCP','TDP','DMK','AIADMK','Independent','Other'];
const PARTIES_US = ['Republican','Democrat','Independent','Libertarian','Green','Other'];

const emptyForm = {
  name: '', slug: '', aliases: '', party: '', constituency: '',
  state: '', position: '', twitter_handle: '', facebook_page: '',
  instagram_handle: '', youtube_channel_id: '', country: 'India'
};

const SidebarLink = ({ href, active, icon, label }) => (
  <a href={href} className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg mt-1 ${active ? 'text-white bg-gray-900' : 'text-gray-300 hover:bg-gray-700'}`}>
    <svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icon}</svg>
    {label}
  </a>
);

const Politicians = () => {
  const navigate = useNavigate();
  const { isAuthenticated, politicians, setPoliticians, currentPolitician, setCurrentPolitician } = useAppContext();
  const { loading: authLoading } = useAuth();
  const { showSuccess, showError } = useNotificationHook();
  const [showForm, setShowForm] = useState(false);
  const [editingPolitician, setEditingPolitician] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'name') {
      setFormData(prev => ({
        ...prev,
        name: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.slug) { showError('Name and slug are required'); return; }
    setLoading(true);
    try {
      const dataToSend = { ...formData, aliases: formData.aliases ? formData.aliases.split(',').map(a => a.trim()).filter(Boolean) : [] };
      delete dataToSend.country;
      if (editingPolitician) {
        const response = await updatePolitician(editingPolitician.slug, dataToSend);
        setPoliticians(politicians.map(p => p.slug === editingPolitician.slug ? response.data : p));
        showSuccess(`${formData.name} updated successfully`);
      } else {
        const response = await createPolitician(dataToSend);
        setPoliticians([...politicians, response.data]);
        showSuccess(`${formData.name} added successfully`);
      }
      setShowForm(false); setEditingPolitician(null); setFormData(emptyForm);
    } catch (err) {
     showError(err.response?.data?.error || 'Failed to save politician');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (politician) => {
    setEditingPolitician(politician);
    setFormData({ ...politician, aliases: Array.isArray(politician.aliases) ? politician.aliases.join(', ') : '', country: 'India' });
    setShowForm(true);
  };

  const handleDelete = async (slug) => {
    setLoading(true);
    try {
      await deletePolitician(slug);
      setPoliticians(politicians.filter(p => p.slug !== slug));
      if (currentPolitician?.slug === slug) setCurrentPolitician(null);
      showSuccess('Politician removed successfully');
      setDeleteConfirm(null);
    } catch (err) {
      showError('Failed to delete politician');
    } finally {
      setLoading(false);
    }
  };

  const parties = formData.country === 'US' ? PARTIES_US : PARTIES_INDIA;
  const states = formData.country === 'US' ? US_STATES : INDIA_STATES;

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <div className="fixed inset-y-0 left-0 z-40 w-64 bg-gray-800 hidden md:block">
        <div className="flex items-center justify-center h-16 border-b border-gray-700">
          <h1 className="text-xl font-bold flex items-center">
            <span className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-2">JP</span>
            JanPulse
          </h1>
        </div>
        <nav className="mt-5 px-2">
          <a href="/dashboard" className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700"><svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>Dashboard</a>
          <a href="/analytics" className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 mt-1"><svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>Analytics</a>
          <a href="/politicians" className="flex items-center px-4 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg mt-1"><svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>Politicians</a>
          <a href={`/tv/${currentPolitician?.slug || ''}`} className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 mt-1"><svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>TV Mode</a>
          <a href="/settings" className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 mt-1"><svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>Settings</a>
        </nav>
      </div>

      <div className="flex-1 flex flex-col md:ml-64">
        <header className="bg-gray-800 border-b border-gray-700">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Politicians</h1>
            <button onClick={() => { setShowForm(true); setEditingPolitician(null); setFormData(emptyForm); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Add Politician
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {politicians.map(politician => (
              <div key={politician.slug} className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-xl font-bold">{politician.name.charAt(0)}</div>
                    <div>
                      <h3 className="font-semibold text-lg">{politician.name}</h3>
                      <p className="text-gray-400 text-sm">{politician.party}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(politician)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => setDeleteConfirm(politician.slug)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <div className="space-y-1 text-sm text-gray-400">
                  <p>📍 {politician.constituency}, {politician.state}</p>
                  <p>🏛️ {politician.position}</p>
                  {politician.twitter_handle && <p>🐦 @{politician.twitter_handle}</p>}
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => { setCurrentPolitician(politician); navigate('/dashboard'); }} className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">View Dashboard</button>
                  <button onClick={() => navigate(`/tv/${politician.slug}`)} className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm hover:bg-gray-600 transition">TV Mode</button>
                </div>
              </div>
            ))}
            <button onClick={() => { setShowForm(true); setEditingPolitician(null); setFormData(emptyForm); }} className="bg-gray-800 rounded-xl p-6 border-2 border-dashed border-gray-600 hover:border-blue-500 transition flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-blue-400">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
              <span className="text-sm font-medium">Add New Politician</span>
            </button>
          </div>
        </main>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-xl w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold">{editingPolitician ? 'Edit Politician' : 'Add New Politician'}</h2>
              <button onClick={() => { setShowForm(false); setEditingPolitician(null); }} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Country</label>
                <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none">
                  <option value="India">India</option>
                  <option value="US">United States</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Full Name *</label>
                  <input name="name" value={formData.name} onChange={handleChange} placeholder="e.g. John Smith" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Slug *</label>
                  <input name="slug" value={formData.slug} onChange={handleChange} placeholder="e.g. john-smith" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Aliases / Also Known As</label>
                <input name="aliases" value={formData.aliases} onChange={handleChange} placeholder="Comma separated: John, Sen. Smith, @johnsmith" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                <p className="text-xs text-gray-500 mt-1">Used for mention detection — add all known names and handles</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Party</label>
                  <select name="party" value={formData.party} onChange={handleChange} className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none">
                    <option value="">Select party</option>
                    {parties.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Position</label>
                  <select name="position" value={formData.position} onChange={handleChange} className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none">
                    <option value="">Select position</option>
                    {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">{formData.country === 'US' ? 'District / County' : 'Constituency'}</label>
                  <input name="constituency" value={formData.constituency} onChange={handleChange} placeholder={formData.country === 'US' ? 'e.g. CA-12' : 'e.g. Bangalore South'} className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">State</label>
                  <select name="state" value={formData.state} onChange={handleChange} className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none">
                    <option value="">Select state</option>
                    {states.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Twitter Handle</label>
                  <input name="twitter_handle" value={formData.twitter_handle || ''} onChange={handleChange} placeholder="without @" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Facebook Page</label>
                  <input name="facebook_page" value={formData.facebook_page || ''} onChange={handleChange} placeholder="page username" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Instagram Handle</label>
                  <input name="instagram_handle" value={formData.instagram_handle || ''} onChange={handleChange} placeholder="without @" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">YouTube Channel ID</label>
                  <input name="youtube_channel_id" value={formData.youtube_channel_id || ''} onChange={handleChange} placeholder="Channel ID" className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-700">
              <button onClick={() => { setShowForm(false); setEditingPolitician(null); }} className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition">Cancel</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50">{loading ? 'Saving...' : editingPolitician ? 'Save Changes' : 'Add Politician'}</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-xl p-6 max-w-sm w-full border border-gray-700">
            <h3 className="text-lg font-bold mb-2">Remove Politician?</h3>
            <p className="text-gray-400 mb-6">This will remove the politician from your workspace. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} disabled={loading} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50">{loading ? 'Removing...' : 'Remove'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Politicians;