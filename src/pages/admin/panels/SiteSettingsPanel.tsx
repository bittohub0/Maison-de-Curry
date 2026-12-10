import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { useSiteSettings } from '../../../context/SiteSettingsContext';
import {
  listAuthorizedAdmins,
  removeAuthorizedAdmin,
  upsertAuthorizedAdmin,
} from '../../../services/authService';
import { adminSaveSiteSettings } from '../../../services/cmsService';
import { auth } from '../../../services/firebaseClient';
import { AdminUserRecord, SiteSettingsRecord } from '../../../types/restaurant';

export const SiteSettingsPanel: React.FC = () => {
  const { settings, refreshSettings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettingsRecord>(settings);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'editor'>('editor');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const loadAdmins = useCallback(async () => {
    try {
      const list = await listAuthorizedAdmins();
      setAdmins(list);
    } catch {
      // Editors without list privilege or transient errors handled cleanly
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!form.ownerApproved) {
      setError('Please confirm owner approval before publishing legal and business settings.');
      return;
    }

    setSaving(true);
    try {
      await adminSaveSiteSettings(form);
      await refreshSettings();
      setStatusMessage('Global restaurant settings and legal notices published to Firestore.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    try {
      await upsertAuthorizedAdmin({
        uid: newUid.trim(),
        email: newEmail.trim(),
        displayName: newDisplayName.trim(),
        role: newRole,
        active: true,
      });
      setNewUid('');
      setNewEmail('');
      setNewDisplayName('');
      setNewRole('editor');
      setStatusMessage('Authorized administrator added to /admins allowlist.');
      await loadAdmins();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add admin.');
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#C4A46A]/20 pb-6">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
          Global Configuration &amp; Governance
        </span>
        <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">Website Settings</h1>
        <p className="mt-2 text-xs text-[#F3EBDD]/65">
          Updates here propagate immediately to Header, Footer, Contact, Reservations, and Legal pages.
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 bg-[#30251D]/60 border border-[#C4A46A]/40 text-sm text-[#F3EBDD]">
          {statusMessage}
        </div>
      )}
      {error && (
        <div role="alert" className="p-4 bg-[#3B1D1D] border border-[#E5989B]/40 text-sm text-[#F3EBDD]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSaveSettings}
        className="bg-[#1D1712] border border-[#C4A46A]/20 p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-display text-2xl text-[#F3EBDD]">
          Business Details, Reservation Links &amp; Legal Copy
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Brand Name
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Primary Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
            Restaurant Address
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Phone Display
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              WhatsApp Number
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Contact Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Monday – Thursday Hours
            </label>
            <input
              type="text"
              value={form.hoursWeekday}
              onChange={(e) => setForm({ ...form, hoursWeekday: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Friday – Sunday Hours
            </label>
            <input
              type="text"
              value={form.hoursWeekend}
              onChange={(e) => setForm({ ...form, hoursWeekend: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Reservation / OpenTable URL
            </label>
            <input
              type="url"
              value={form.reservationUrl}
              onChange={(e) => setForm({ ...form, reservationUrl: e.target.value })}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
            Footer Brand Summary
          </label>
          <textarea
            rows={2}
            value={form.footerNote}
            onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Privacy Policy Notice (Owner-Approved)
            </label>
            <textarea
              rows={4}
              value={form.privacyPolicyNotice}
              onChange={(e) => setForm({ ...form, privacyPolicyNotice: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1.5">
              Terms &amp; Conditions Notice (Owner-Approved)
            </label>
            <textarea
              rows={4}
              value={form.termsNotice}
              onChange={(e) => setForm({ ...form, termsNotice: e.target.value })}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#F3EBDD]/85 pt-2">
          <input
            type="checkbox"
            checked={form.ownerApproved}
            onChange={(e) => setForm({ ...form, ownerApproved: e.target.checked })}
            className="mt-0.5"
          />
          <span>
            I confirm these business details, reservation links, and legal notices are reviewed and approved by the Maison de Curry owner/management before publishing.
          </span>
        </label>

        <div>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Publishing Settings...' : 'Save & Publish Settings'}
          </Button>
        </div>
      </form>

      {/* Role-Based Access Management (/admins allowlist) */}
      <div className="bg-[#1D1712] border border-[#C4A46A]/20 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#C4A46A]" />
          <h2 className="font-display text-2xl text-[#F3EBDD]">
            Authorized Admin Access Control
          </h2>
        </div>
        <p className="text-xs text-[#F3EBDD]/70">
          Public registration is disabled by Firestore security rules. Only administrators listed below with matching verified Google Firebase Auth UIDs can sign in to /admin.
        </p>

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-[11px] text-[#C4A46A] mb-1">Firebase User UID</label>
            <input
              type="text"
              placeholder="uid"
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[11px] text-[#C4A46A] mb-1">Google Email</label>
            <input
              type="email"
              placeholder="manager@domain.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[11px] text-[#C4A46A] mb-1">Display Name</label>
            <input
              type="text"
              placeholder="Name"
              value={newDisplayName}
              onChange={(e) => setNewDisplayName(e.target.value)}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
            />
          </div>
          <div className="md:col-span-3 flex gap-2">
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'super_admin' | 'editor')}
              aria-label="Admin Role"
              className="bg-[#17130F] border border-[#C4A46A]/25 px-2.5 py-2 text-xs text-[#F3EBDD]"
            >
              <option value="editor">Editor</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <Button type="submit" variant="outline" size="sm">
              <UserPlus className="w-3.5 h-3.5" />
              Add
            </Button>
          </div>
        </form>

        <div className="divide-y divide-[#F3EBDD]/10">
          {admins.map((adm) => {
            const isSelf = auth.currentUser?.uid === adm.uid;
            return (
              <div key={adm.uid} className="py-3 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-[#F3EBDD]">
                    {adm.displayName}{' '}
                    <span className="text-xs text-[#C4A46A]">({adm.role})</span>
                  </p>
                  <p className="text-xs text-[#F3EBDD]/60">
                    {adm.email} · UID: <span className="font-mono">{adm.uid}</span> ·{' '}
                    {adm.active ? 'Active' : 'Inactive'}
                  </p>
                </div>
                {!isSelf && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Revoke admin access for ${adm.email}?`)) return;
                      await removeAuthorizedAdmin(adm.uid);
                      await loadAdmins();
                    }}
                    className="text-xs text-[#E5989B] hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
