import { useState, useEffect } from 'react';
import API from './api';

const STATUS_STYLES = {
  Wishlist: 'bg-slate-600/40 text-slate-200 border-slate-500',
  Applied: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
  Interviewing: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  Offer: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
  Rejected: 'bg-red-500/20 text-red-300 border-red-500/50',
};

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [isLogin, setIsLogin] = useState(true);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [apps, setApps] = useState([]);
  const [jobForm, setJobForm] = useState({ companyName: '', roleTitle: '', status: 'Applied', notes: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');

  const fetchApplications = async () => {
    try {
      const { data } = await API.get('/applications');
      setApps(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) fetchApplications();
  }, [user]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const { data } = await API.post(endpoint, authForm);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ name: data.name, email: data.email }));
      setUser({ name: data.name, email: data.email });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setApps([]);
  };

  const handleAddJob = async (e) => {
    e.preventDefault();
    try {
      await API.post('/applications', jobForm);
      setJobForm({ companyName: '', roleTitle: '', status: 'Applied', notes: '' });
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add job');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.put(`/applications/${id}`, { status: newStatus });
      fetchApplications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/applications/${id}`);
      fetchApplications();
    } catch (err) {
      console.error(err);
    }
  };

  // --- LIVE STATS ---
  const stats = [
    { label: 'Total', value: apps.length, color: 'text-white' },
    { label: 'Applied', value: apps.filter((a) => a.status === 'Applied').length, color: 'text-blue-400' },
    { label: 'Interviewing', value: apps.filter((a) => a.status === 'Interviewing').length, color: 'text-amber-400' },
    { label: 'Offers', value: apps.filter((a) => a.status === 'Offer').length, color: 'text-emerald-400' },
    { label: 'Rejected', value: apps.filter((a) => a.status === 'Rejected').length, color: 'text-red-400' },
  ];

  // --- FILTERED LIST ---
  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      app.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.roleTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // --- LOGIN / REGISTER VIEW ---
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg w-full max-w-md border border-slate-700">
          <h1 className="text-2xl font-bold text-white mb-2 text-center">JobFlow</h1>
          <p className="text-slate-400 text-sm text-center mb-6">
            {isLogin ? 'Sign in to track your applications' : 'Create your account'}
          </p>

          {error && <p className="bg-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4">{error}</p>}

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <input
                type="text"
                placeholder="Full Name"
                className="w-full p-3 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-blue-500"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email Address"
              className="w-full p-3 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-blue-500"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-blue-500"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition">
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p className="text-slate-400 text-sm text-center mt-6">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setIsLogin(!isLogin)} className="text-blue-400 hover:underline">
              {isLogin ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD VIEW ---
  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-blue-400">JobFlow</h1>
            <p className="text-slate-400 text-sm">Welcome back, {user.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm transition"
          >
            Logout
          </button>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center"
            >
              <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Add Job Form */}
        <form
          onSubmit={handleAddJob}
          className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <input
            type="text"
            placeholder="Company Name (e.g. TCS)"
            className="p-3 rounded-lg bg-slate-700 border border-slate-600 focus:outline-none focus:border-blue-500"
            value={jobForm.companyName}
            onChange={(e) => setJobForm({ ...jobForm, companyName: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Role Title (e.g. JS Developer)"
            className="p-3 rounded-lg bg-slate-700 border border-slate-600 focus:outline-none focus:border-blue-500"
            value={jobForm.roleTitle}
            onChange={(e) => setJobForm({ ...jobForm, roleTitle: e.target.value })}
            required
          />
          <select
            className="p-3 rounded-lg bg-slate-700 border border-slate-600 focus:outline-none focus:border-blue-500"
            value={jobForm.status}
            onChange={(e) => setJobForm({ ...jobForm, status: e.target.value })}
          >
            <option>Wishlist</option>
            <option>Applied</option>
            <option>Interviewing</option>
            <option>Offer</option>
            <option>Rejected</option>
          </select>
          <button className="bg-blue-600 hover:bg-blue-700 font-semibold py-3 rounded-lg transition">
            + Add Application
          </button>
        </form>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by company or role..."
            className="flex-1 p-3 rounded-lg bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:border-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="p-3 rounded-lg bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:border-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Wishlist">Wishlist</option>
            <option value="Applied">Applied</option>
            <option value="Interviewing">Interviewing</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Applications Table */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-700/50 text-slate-300 text-sm">
              <tr>
                <th className="p-4">Company</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400">
                    {apps.length === 0
                      ? 'No applications yet. Add your first one above!'
                      : 'No applications match your search or filter.'}
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-700/30">
                    <td className="p-4 font-semibold">{app.companyName}</td>
                    <td className="p-4 text-slate-300">{app.roleTitle}</td>
                    <td className="p-4">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        className={`border rounded-full px-3 py-1 text-xs font-medium focus:outline-none ${STATUS_STYLES[app.status] || 'bg-slate-700 border-slate-600'}`}
                      >
                        <option className="bg-slate-800 text-white">Wishlist</option>
                        <option className="bg-slate-800 text-white">Applied</option>
                        <option className="bg-slate-800 text-white">Interviewing</option>
                        <option className="bg-slate-800 text-white">Offer</option>
                        <option className="bg-slate-800 text-white">Rejected</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(app._id)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}