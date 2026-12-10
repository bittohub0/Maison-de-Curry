import React, { useCallback, useEffect, useState } from 'react';
import { DocumentSnapshot } from 'firebase/firestore';
import { Trash2 } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeleteEnquiry,
  adminListEnquiries,
  adminUpdateEnquiryStatus,
} from '../../../services/cmsService';
import { EnquiryStatus, GuestEnquiryRecord } from '../../../types/restaurant';

export const EnquiriesManagerPanel: React.FC = () => {
  const [enquiries, setEnquiries] = useState<GuestEnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [cursorDoc, setCursorDoc] = useState<DocumentSnapshot | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | EnquiryStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminListEnquiries(25, null);
      setEnquiries(res.items);
      setCursorDoc(res.lastDoc);
      setHasMore(res.hasMore);
      const notesMap: Record<string, string> = {};
      res.items.forEach((it) => {
        notesMap[it.id] = it.adminNotes || '';
      });
      setNotesDraft(notesMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleLoadMore = async () => {
    if (!cursorDoc) return;
    const res = await adminListEnquiries(25, cursorDoc);
    setEnquiries((prev) => [...prev, ...res.items]);
    setCursorDoc(res.lastDoc);
    setHasMore(res.hasMore);
    setNotesDraft((prev) => {
      const next = { ...prev };
      res.items.forEach((it) => {
        next[it.id] = it.adminNotes || '';
      });
      return next;
    });
  };

  const handleUpdate = async (id: string, status: EnquiryStatus) => {
    try {
      await adminUpdateEnquiryStatus(id, status, notesDraft[id] || '');
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === id ? { ...e, status, adminNotes: notesDraft[id] || '' } : e
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update enquiry.');
    }
  };

  const filtered =
    filterStatus === 'all'
      ? enquiries
      : enquiries.filter((e) => e.status === filterStatus);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C4A46A]/20 pb-6">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
            Guest Concierge
          </span>
          <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">
            Enquiries Management
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'pending', 'contacted', 'resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] ${
                filterStatus === st
                  ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                  : 'bg-[#1D1712] border border-[#C4A46A]/25 text-[#F3EBDD]/80'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-[#3B1D1D] border border-[#E5989B]/40 text-sm text-[#F3EBDD]">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#F3EBDD]/60">Loading enquiries...</p>
      ) : filtered.length === 0 ? (
        <div className="p-10 bg-[#1D1712] border border-[#C4A46A]/20 text-center text-sm text-[#F3EBDD]/70">
          No enquiries matching the active filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((enq) => (
            <article
              key={enq.id}
              className="bg-[#1D1712] border border-[#C4A46A]/25 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#C4A46A]">
                    {enq.enquiryType} · {enq.status.toUpperCase()} ·{' '}
                    <span className="tabular-nums">
                      {enq.createdAt ? enq.createdAt.slice(0, 16).replace('T', ' ') : ''}
                    </span>
                  </p>
                  <h2 className="mt-1 font-display text-2xl text-[#F3EBDD]">
                    {enq.name}
                  </h2>
                  <p className="text-xs text-[#F3EBDD]/70">
                    {enq.email}
                    {enq.phone ? ` · ${enq.phone}` : ''}
                    {enq.eventDate ? ` · Date: ${enq.eventDate}` : ''}
                    {enq.guestCount ? ` · ${enq.guestCount} Guests` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete this enquiry record?')) return;
                    await adminDeleteEnquiry(enq.id);
                    setEnquiries((prev) => prev.filter((item) => item.id !== enq.id));
                  }}
                  className="text-xs text-[#E5989B] hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>

              {enq.subject && (
                <p className="text-xs font-medium text-[#F3EBDD]/85">
                  Subject: {enq.subject}
                </p>
              )}
              <p className="text-sm text-[#F3EBDD]/85 leading-relaxed bg-[#17130F] p-4 border border-[#F3EBDD]/10">
                {enq.message}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2">
                <div className="md:col-span-7">
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1">
                    Internal Concierge Notes
                  </label>
                  <input
                    type="text"
                    value={notesDraft[enq.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [enq.id]: e.target.value }))
                    }
                    placeholder="Add internal follow-up notes..."
                    className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
                  />
                </div>
                <div className="md:col-span-5 flex flex-wrap gap-2 justify-end">
                  {(['pending', 'contacted', 'resolved'] as EnquiryStatus[]).map((st) => (
                    <Button
                      key={st}
                      variant={enq.status === st ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => handleUpdate(enq.id, st)}
                    >
                      {st}
                    </Button>
                  ))}
                </div>
              </div>
            </article>
          ))}

          {hasMore && (
            <div className="text-center pt-4">
              <Button variant="outline" onClick={handleLoadMore}>
                Load More Enquiries
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
