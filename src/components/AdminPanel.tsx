import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.js';
import { User, Community, ReportItem, AdUnit } from '../types.js';
import {
  Shield,
  Users,
  FileText,
  AlertTriangle,
  BarChart2,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  Megaphone,
  Settings,
  DollarSign,
  TrendingUp,
  Activity
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { t } = useLanguage();

  const [statsData, setStatsData] = useState<any>(null);
  const [reportsList, setReportsList] = useState<ReportItem[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [communitiesList, setCommunitiesList] = useState<Community[]>([]);
  const [adsList, setAdsList] = useState<AdUnit[]>([]);

  const [activeTab, setActiveTab] = useState<'analytics' | 'reports' | 'users' | 'communities' | 'ads'>('analytics');

  const fetchAdminData = async () => {
    try {
      const statsRes = await fetch('/api/admin/stats');
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStatsData(data.analytics);
        setUsersList(data.users || []);
        setCommunitiesList(data.communities || []);
        setAdsList(data.ads || []);
      }

      const repRes = await fetch('/api/admin/reports');
      if (repRes.ok) {
        const data = await repRes.json();
        setReportsList(data.reports || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleResolveReport = async (id: string, status: 'resolved' | 'dismissed') => {
    try {
      const res = await fetch(`/api/admin/reports/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setReportsList(prev => prev.map(r => (r.id === id ? { ...r, status } : r)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleUserVerify = async (u: User) => {
    try {
      await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: u.id, isVerified: !u.isVerified })
      });
      setUsersList(prev => prev.map(item => (item.id === u.id ? { ...item, isVerified: !item.isVerified } : item)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Admin Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl relative overflow-hidden border border-purple-500/30">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-purple-400" />
              <h1 className="text-2xl font-black">{t('adminDashboard')}</h1>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Platform administration, moderation queue, user permissions, and campaign analytics.
            </p>
          </div>
          <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 text-xs font-bold">
            Super Administrator Mode
          </span>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">{t('totalUsers')}</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{usersList.length}</div>
          <div className="text-[10px] font-semibold text-emerald-500 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +12% this week
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">{t('activeToday')}</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{statsData?.dailyActiveUsers || 14250}</div>
          <div className="text-[10px] font-semibold text-slate-400">Realtime active</div>
        </div>

        <div className="p-4 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">{t('totalCommunities')}</span>
            <BarChart2 className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{communitiesList.length}</div>
          <div className="text-[10px] font-semibold text-purple-500">Active groups</div>
        </div>

        <div className="p-4 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">{t('pendingReports')}</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-500">
            {reportsList.filter(r => r.status === 'pending').length}
          </div>
          <div className="text-[10px] font-semibold text-amber-500">Requires review</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        {[
          { id: 'analytics', label: t('analyticsOverview'), icon: BarChart2 },
          { id: 'reports', label: t('pendingReports'), icon: AlertTriangle },
          { id: 'users', label: t('userManagement'), icon: Users },
          { id: 'ads', label: t('adsManager'), icon: Megaphone }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Traffic & Revenue Overview
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <div className="text-slate-400">Monthly Active Users</div>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-100">184,000</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <div className="text-slate-400">Total Page Views</div>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-100">642,000</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <div className="text-slate-400">Estimated Ad Revenue</div>
              <div className="text-xl font-bold text-emerald-500">$4,280.50</div>
            </div>
          </div>
        </div>
      )}

      {/* Moderation Queue Tab */}
      {activeTab === 'reports' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Moderation Reports
          </h3>

          {reportsList.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">All reports cleared! Moderation queue empty.</div>
          ) : (
            <div className="space-y-3">
              {reportsList.map(rep => (
                <div key={rep.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-600">
                        {rep.reason}
                      </span>
                      <span>Target: {rep.targetTitle}</span>
                    </div>
                    <div className="text-slate-500">Reported by: {rep.reporterName} • Details: "{rep.details}"</div>
                    <div className="text-[10px] text-slate-400 font-semibold">Status: {rep.status}</div>
                  </div>

                  {rep.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleResolveReport(rep.id, 'resolved')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700"
                      >
                        Approve & Action
                      </button>
                      <button
                        onClick={() => handleResolveReport(rep.id, 'dismissed')}
                        className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            User Accounts & Roles
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase">
                  <th className="py-2 px-3">User</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/50">
                    <td className="py-3 px-3 flex items-center gap-2">
                      <img src={u.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">{u.displayName}</div>
                        <div className="text-[10px] text-slate-400">@{u.username}</div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-indigo-500">{u.role}</td>
                    <td className="py-3 px-3 font-semibold text-emerald-500">
                      {u.isVerified ? '✓ Verified' : 'Standard'}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleToggleUserVerify(u)}
                        className="px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-[11px]"
                      >
                        {u.isVerified ? 'Unverify' : 'Verify User'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ads Manager Tab */}
      {activeTab === 'ads' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Ad Campaign Manager
          </h3>

          <div className="space-y-3">
            {adsList.map(ad => (
              <div key={ad.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{ad.title}</div>
                  <div className="text-slate-400">Sponsor: {ad.sponsor} • Placement: {ad.placement}</div>
                  <div className="text-[10px] text-indigo-500 font-bold mt-1">
                    Impressions: {ad.impressions.toLocaleString()} • Clicks: {ad.clicks}
                  </div>
                </div>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 font-bold rounded-full">Active</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
