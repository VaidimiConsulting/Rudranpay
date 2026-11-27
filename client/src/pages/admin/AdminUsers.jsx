import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  UserCheck,
  UserX,
  AlertCircle,
  Shield,
  ShieldOff,
  Wallet,
  Plus,
  Trash2,
  X,
  CheckCircle2
} from 'lucide-react';
import {
  getAdminUsers,
  createAdminUser,
  updateAdminUserRole,
  updateAdminUserStatus,
  updateAdminUserWallet,
  deleteAdminUser
} from '../../api/admin';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [message, setMessage] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // Create User Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
    walletBalance: 0
  });

  // Wallet Adjustment Modal
  const [walletModalUser, setWalletModalUser] = useState(null);
  const [walletAction, setWalletAction] = useState('credit');
  const [walletAmount, setWalletAmount] = useState('');
  const [savingWallet, setSavingWallet] = useState(false);

  const currentAdmin = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const showToast = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (roleFilter !== 'All') params.role = roleFilter;
      if (statusFilter !== 'All') params.status = statusFilter;

      const data = await getAdminUsers(params);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('error', err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, roleFilter, statusFilter]);

  const handleToggleRole = async (u) => {
    const targetRole = u.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${u.name}'s role to ${targetRole.toUpperCase()}?`)) return;
    try {
      setUpdatingId(u.id);
      await updateAdminUserRole(u.id, targetRole);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, role: targetRole } : item)));
      showToast('success', `${u.name} role updated to ${targetRole}`);
    } catch (err) {
      showToast('error', err.message || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleStatus = async (u) => {
    const targetStatus = u.status === 'active' ? 'blocked' : 'active';
    try {
      setUpdatingId(u.id);
      await updateAdminUserStatus(u.id, targetStatus);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, status: targetStatus } : item)));
      showToast('success', `${u.name} is now ${targetStatus}`);
    } catch (err) {
      showToast('error', err.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Permanently delete account "${u.name}" (${u.email})?`)) return;
    try {
      setUpdatingId(u.id);
      await deleteAdminUser(u.id);
      setUsers((prev) => prev.filter((item) => item.id !== u.id));
      showToast('success', `User ${u.name} deleted`);
    } catch (err) {
      showToast('error', err.message || 'Failed to delete user');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      const res = await createAdminUser(newUser);
      setUsers((prev) => [res.user, ...prev]);
      setCreateOpen(false);
      setNewUser({ name: '', email: '', phone: '', password: '', role: 'user', walletBalance: 0 });
      showToast('success', 'New account created successfully!');
    } catch (err) {
      showToast('error', err.message || 'Failed to create account');
    } finally {
      setCreating(false);
    }
  };

  const handleWalletSubmit = async (e) => {
    e.preventDefault();
    if (!walletModalUser) return;
    try {
      setSavingWallet(true);
      const res = await updateAdminUserWallet(walletModalUser.id, walletAmount, walletAction);
      setUsers((prev) =>
        prev.map((item) =>
          item.id === walletModalUser.id ? { ...item, walletBalance: res.walletBalance } : item
        )
      );
      showToast('success', `Wallet updated to ₹${Number(res.walletBalance || 0).toLocaleString('en-IN')}`);
      setWalletModalUser(null);
      setWalletAmount('');
    } catch (err) {
      showToast('error', err.message || 'Failed to update wallet');
    } finally {
      setSavingWallet(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-amber-500" />
            <span>User & Access Control</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Full control over user & admin accounts, RBAC roles, wallet balances, and account status.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add User / Admin</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full md:w-auto cursor-pointer"
            >
              <option value="All">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full md:w-auto cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">User</th>
                <th className="py-4 px-6">Contact / Role</th>
                <th className="py-4 px-6">Wallet Balance</th>
                <th className="py-4 px-6">Account Status</th>
                <th className="py-4 px-6 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-amber-500 border-t-transparent mb-2"></div>
                    <p>Loading users...</p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600">No users found.</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = currentAdmin && Number(currentAdmin.id) === Number(u.id);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      {/* User */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">
                            {u.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {u.name} {isSelf && <span className="text-[10px] text-amber-600 font-semibold">(You)</span>}
                            </p>
                            <p className="text-[11px] text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Phone & Role */}
                      <td className="py-4 px-6">
                        <p className="text-slate-800">{u.phone || 'Not Provided'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                              u.role === 'admin'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {u.role}
                          </span>
                          <span className="text-[10px] text-slate-400">#USR-{u.id}</span>
                        </div>
                      </td>

                      {/* Wallet Balance */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            ₹ {(u.walletBalance || 0).toLocaleString('en-IN')}
                          </span>
                          <button
                            onClick={() => {
                              setWalletModalUser(u);
                              setWalletAction('credit');
                              setWalletAmount('');
                            }}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition-colors"
                            title="Adjust Wallet Balance"
                          >
                            <Wallet className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Account Status */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {u.status === 'active' ? (
                            <UserCheck className="w-3.5 h-3.5" />
                          ) : (
                            <UserX className="w-3.5 h-3.5" />
                          )}
                          <span className="capitalize">{u.status}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            disabled={updatingId === u.id || isSelf}
                            onClick={() => handleToggleRole(u)}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-700 border border-slate-200 disabled:opacity-40 transition-colors"
                            title={u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                          >
                            {u.role === 'admin' ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                          </button>

                          <button
                            disabled={updatingId === u.id || isSelf}
                            onClick={() => handleToggleStatus(u)}
                            className={`p-2 rounded-xl border disabled:opacity-40 transition-colors ${
                              u.status === 'active'
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                            }`}
                            title={u.status === 'active' ? 'Block Account' : 'Unblock Account'}
                          >
                            {u.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </button>

                          <button
                            disabled={updatingId === u.id || isSelf}
                            onClick={() => handleDeleteUser(u)}
                            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 disabled:opacity-40 transition-colors"
                            title="Delete Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE USER / ADMIN MODAL */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base">Create New User / Admin</h3>
              <button onClick={() => setCreateOpen(false)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Password (min 6) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial Wallet (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newUser.walletBalance}
                    onChange={(e) => setNewUser({ ...newUser, walletBalance: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold">
                  {creating ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WALLET ADJUSTMENT MODAL */}
      {walletModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base">Adjust Wallet Balance</h3>
                <p className="text-xs text-slate-500">{walletModalUser.name}</p>
              </div>
              <button onClick={() => setWalletModalUser(null)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleWalletSubmit} className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Current Balance:</span>
                <span className="font-black text-sm">₹ {(walletModalUser.walletBalance || 0).toLocaleString('en-IN')}</span>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Action</label>
                <select
                  value={walletAction}
                  onChange={(e) => setWalletAction(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                >
                  <option value="credit">Credit (+ Add Money)</option>
                  <option value="debit">Debit (- Deduct Money)</option>
                  <option value="set">Set Exact Balance</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setWalletModalUser(null)} className="px-4 py-2 bg-slate-100 rounded-xl font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={savingWallet} className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold">
                  {savingWallet ? 'Updating...' : 'Update Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
