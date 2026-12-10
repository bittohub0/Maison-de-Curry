import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, CalendarCheck, Database, Image, MessageSquare, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { AdminUserRecord, AuditLogRecord } from '../../../types/restaurant';
import {
  AdminSessionState,
  listAuthorizedAdmins,
  removeAuthorizedAdmin,
  upsertAuthorizedAdmin,
} from '../../../services/authService';
import {
  DashboardMetrics,
  fetchAuditLogs,
  fetchDashboardMetrics,
  seedVerifiedBaselineToFirestore,
} from '../../../services/cmsService';
import { AdminSectionId } from '../AdminLayout';

interface DashboardOverviewPanelProps {
  session: AdminSessionState;
  onNavigate: (section: AdminSectionId) => void;
}

export const DashboardOverviewPanel: React.FC<DashboardOverviewPanelProps> = ({
  session,
  onNavigate,
}) => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  // Secondary Admin form state
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'editor'>('editor');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, l, a] = await Promise.all([
        fetchDashboardMetrics(),
        fetchAuditLogs(12),
        listAuthorizedAdmins(),
      ]);
      setMetrics(m);
      setLogs(l);
      setAdmins(a);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load dashboard metrics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSeedBaseline = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const total = await seedVerifiedBaselineToFirestore();
      setSeedMessage(
        `Successfully synchronized ${total} verified baseline documents to Cloud Firestore.`
      );
      await loadData();
    } catch (err) {
      setSeedMessage(
        err instanceof Error ? err.message : 'Failed to initialize baseline records.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUid.trim() || !newEmail.trim() || !newName.trim()) return;
    try {
      await upsertAuthorizedAdmin({
        uid: newUid.trim(),
        email: newEmail.trim(),
        displayName: newName.trim(),
        role: newRole,
        active: true,
      });
      setNewUid('');
      setNewEmail('');
      setNewName('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to authorize admin.');
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C4A46A]/20 pb-6">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
            Overview
          </span>
          <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">
            Maison de Curry Operations
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSeedBaseline}
            disabled={seeding}
          >
            <Database className="w-3.5 h-3.5" />
            {seeding ? 'Syncing...' : 'Sync Verified Baseline to Firestore'}
          </Button>
        </div>
      </div>

      {seedMessage && (
        <div className="p-4 bg-[#30251D]/60 border border-[#C4A46A]/40 text-sm text-[#F3EBDD]">
          {seedMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 bg-[#3B1D1D] border border-[#E5989B]/40 text-sm text-[#F3EBDD]"
        >
          {error}
        </div>
      )}

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 bg-[#1D1712] border border-[#C4A46A]/15 animate-pulse"
            />
          ))}
        </div>
      ) : (
        metrics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            <button
              type="button"
              onClick={() => onNavigate('reservations')}
              className="text-left bg-[#1D1712] border border-[#C4A46A]/35 hover:border-[#C4A46A] p-6 transition-colors"
            >
              <div className="flex items-center justify-between text-[#C4A46A]">
                <span className="text-[11px] uppercase tracking-[0.18em]">
                  Pending Tables
                </span>
                <CalendarCheck className="w-4 h-4" />
              </div>
              <p className="mt-4 font-display text-4xl text-[#F3EBDD] tabular-nums">
                {metrics.pendingReservations}
              </p>
              <p className="mt-1 text-xs text-[#F3EBDD]/55">
                Awaiting floor confirmation
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-left bg-[#1D1712] border border-[#C4A46A]/25 hover:border-[#C4A46A] p-6 transition-colors"
            >
              <div className="flex items-center justify-between text-[#C4A46A]">
                <span className="text-[11px] uppercase tracking-[0.18em]">
                  Pending Enquiries
                </span>
                <MessageSquare className="w-4 h-4" />
              </div>
              <p className="mt-4 font-display text-4xl text-[#F3EBDD] tabular-nums">
                {metrics.pendingEnquiries}
              </p>
              <p className="mt-1 text-xs text-[#F3EBDD]/55">
                Awaiting hospitality response
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="text-left bg-[#1D1712] border border-[#C4A46A]/25 hover:border-[#C4A46A] p-6 transition-colors"
            >
              <div className="flex items-center justify-between text-[#C4A46A]">
                <span className="text-[11px] uppercase tracking-[0.18em]">
                  Published Dishes
                </span>
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <p className="mt-4 font-display text-4xl text-[#F3EBDD] tabular-nums">
                {metrics.publishedDishes}
              </p>
              <p className="mt-1 text-xs text-[#F3EBDD]/55 tabular-nums">
                {metrics.totalDishes} total records
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="text-left bg-[#1D1712] border border-[#C4A46A]/25 hover:border-[#C4A46A] p-6 transition-colors"
            >
              <div className="flex items-center justify-between text-[#C4A46A]">
                <span className="text-[11px] uppercase tracking-[0.18em]">
                  Published Events
                </span>
                <Calendar className="w-4 h-4" />
              </div>
              <p className="mt-4 font-display text-4xl text-[#F3EBDD] tabular-nums">
                {metrics.publishedEvents}
              </p>
              <p className="mt-1 text-xs text-[#F3EBDD]/55">
                Live on public events page
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="text-left bg-[#1D1712] border border-[#C4A46A]/25 hover:border-[#C4A46A] p-6 transition-colors"
            >
              <div className="flex items-center justify-between text-[#C4A46A]">
                <span className="text-[11px] uppercase tracking-[0.18em]">
                  Gallery Assets
                </span>
                <Image className="w-4 h-4" />
              </div>
              <p className="mt-4 font-display text-4xl text-[#F3EBDD] tabular-nums">
                {metrics.galleryCount}
              </p>
              <p className="mt-1 text-xs text-[#F3EBDD]/55">
                Curated imagery in Firestore
              </p>
            </button>
          </div>
        )
      )}

      {/* Recent Audit Activity + Admin Team */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/20 p-7">
          <h2 className="font-display text-2xl text-[#F3EBDD]">Recent Audit Activity</h2>
          <p className="mt-1 text-xs text-[#F3EBDD]/60">
            Immutable administrative action trail stored in /auditLogs.
          </p>

          {logs.length === 0 ? (
            <p className="mt-6 text-sm text-[#F3EBDD]/60">
              No administrative actions logged yet.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-[#F3EBDD]/10">
              {logs.map((log) => (
                <div key={log.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-[#F3EBDD]">{log.summary}</p>
                    <p className="mt-0.5 text-xs text-[#F3EBDD]/55">
                      {log.action} · {log.actorEmail}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#C4A46A] tabular-nums whitespace-nowrap shrink-0">
                    {log.createdAt ? log.createdAt.slice(0, 16).replace('T', ' ') : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#1D1712] border border-[#C4A46A]/20 p-7 space-y-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C4A46A]" />
            <h2 className="font-display text-2xl text-[#F3EBDD]">Authorized Admins</h2>
          </div>

          <div className="space-y-3">
            {admins.map((adm) => (
              <div
                key={adm.uid}
                className="p-3.5 bg-[#17130F] border border-[#F3EBDD]/10 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm text-[#F3EBDD] truncate">{adm.displayName}</p>
                  <p className="text-xs text-[#F3EBDD]/55 truncate">
                    {adm.email} · {adm.role}
                  </p>
                </div>
                {adm.uid !== session.user?.uid && (
                  <button
                    type="button"
                    onClick={async () => {
                      await removeAuthorizedAdmin(adm.uid);
                      await loadData();
                    }}
                    className="text-xs text-[#E5989B] hover:underline shrink-0"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAdmin} className="pt-4 border-t border-[#F3EBDD]/10 space-y-3">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C4A46A]">
              Authorize Additional Admin UID
            </p>
            <input
              type="text"
              placeholder="Firebase User UID"
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
              required
            />
            <input
              type="email"
              placeholder="Google Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Display Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
                required
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as 'super_admin' | 'editor')}
                className="bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
              >
                <option value="editor">Editor</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <Button type="submit" variant="outline" size="sm" className="w-full">
              Authorize Admin
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
