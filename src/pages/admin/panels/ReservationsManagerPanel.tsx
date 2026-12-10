import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DocumentSnapshot } from 'firebase/firestore';
import { Calendar, Clock, Compass, Search, Trash2, Users } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeleteReservation,
  adminListReservations,
  adminUpdateReservationStatus,
} from '../../../services/cmsService';
import { ReservationStatus, TableReservationRecord } from '../../../types/restaurant';

export const ReservationsManagerPanel: React.FC = () => {
  const [reservations, setReservations] = useState<TableReservationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [cursorDoc, setCursorDoc] = useState<DocumentSnapshot | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | ReservationStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminListReservations(25, null);
      setReservations(res.items);
      setCursorDoc(res.lastDoc);
      setHasMore(res.hasMore);
      const notesMap: Record<string, string> = {};
      res.items.forEach((it) => {
        notesMap[it.id] = it.adminNotes || '';
      });
      setNotesDraft(notesMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load table reservations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleLoadMore = async () => {
    if (!cursorDoc) return;
    try {
      const res = await adminListReservations(25, cursorDoc);
      setReservations((prev) => [...prev, ...res.items]);
      setCursorDoc(res.lastDoc);
      setHasMore(res.hasMore);
      setNotesDraft((prev) => {
        const next = { ...prev };
        res.items.forEach((it) => {
          next[it.id] = it.adminNotes || '';
        });
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more reservations.');
    }
  };

  const handleUpdate = async (id: string, status: ReservationStatus) => {
    setError(null);
    try {
      const note = notesDraft[id] || '';
      await adminUpdateReservationStatus(id, status, note);
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, adminNotes: note } : r))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update reservation.');
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await adminDeleteReservation(id);
      setReservations((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete reservation.');
    }
  };

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (filterStatus !== 'all' && r.status !== filterStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          r.guestName.toLowerCase().includes(q) ||
          r.bookingReference.toLowerCase().includes(q) ||
          r.guestEmail.toLowerCase().includes(q) ||
          r.guestPhone.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [reservations, filterStatus, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#C4A46A]/20 pb-6">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
            Table Reservations
          </span>
          <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">
            Guest Bookings &amp; Seating
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#C4A46A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest or MDC ref..."
              aria-label="Search reservations"
              className="bg-[#1D1712] border border-[#C4A46A]/25 pl-9 pr-3 py-1.5 text-xs text-[#F3EBDD] placeholder:text-[#F3EBDD]/45 focus:border-[#C4A46A] focus:outline-none w-52"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'pending', 'confirmed', 'seated', 'cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors ${
                  filterStatus === st
                    ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                    : 'bg-[#1D1712] border border-[#C4A46A]/25 text-[#F3EBDD]/80 hover:border-[#C4A46A]/55'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-[#3B1D1D] border border-[#E5989B]/40 text-sm text-[#F3EBDD]">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#F3EBDD]/60">Loading reservations...</p>
      ) : filtered.length === 0 ? (
        <div className="p-10 bg-[#1D1712] border border-[#C4A46A]/20 text-center text-sm text-[#F3EBDD]/70">
          No table reservations matching the active filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((res) => (
            <article
              key={res.id}
              className="bg-[#1D1712] border border-[#C4A46A]/25 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#C4A46A]">
                    <span className="font-mono font-semibold tabular-nums">
                      {res.bookingReference}
                    </span>{' '}
                    · {res.status.toUpperCase()} ·{' '}
                    <span className="tabular-nums">
                      {res.createdAt ? res.createdAt.slice(0, 16).replace('T', ' ') : ''}
                    </span>
                  </p>
                  <h2 className="mt-1 font-display text-2xl text-[#F3EBDD]">
                    {res.guestName}
                  </h2>
                  <p className="mt-1 text-xs text-[#F3EBDD]/72 tabular-nums">
                    {res.guestPhone} · {res.guestEmail}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {confirmDeleteId === res.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(res.id)}
                        className="text-xs text-[#E5989B] border border-[#E5989B]/45 px-2.5 py-1 hover:bg-[#3B1D1D] whitespace-nowrap"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-[#F3EBDD]/70 hover:underline whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(res.id)}
                      className="text-xs text-[#E5989B] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Reservation Details Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#17130F] border border-[#F3EBDD]/10 p-4 text-xs text-[#F3EBDD]/85">
                <div className="flex items-center gap-2 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#C4A46A] shrink-0" />
                  <span>{res.preferredDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#C4A46A] shrink-0" />
                  <span>{res.timeSlot}</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <Users className="w-3.5 h-3.5 text-[#C4A46A] shrink-0" />
                  <span>
                    {res.partySize} {res.partySize === '1' ? 'Guest' : 'Guests'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5 text-[#C4A46A] shrink-0" />
                  <span className="truncate">{res.seating}</span>
                </div>
              </div>

              {res.specialNotes && (
                <p className="text-xs text-[#F3EBDD]/82 bg-[#17130F]/60 px-4 py-2.5 border border-[#F3EBDD]/10">
                  <strong className="text-[#C4A46A] font-medium">Guest Note:</strong>{' '}
                  {res.specialNotes}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2">
                <div className="md:col-span-6">
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1">
                    Host / Concierge Notes
                  </label>
                  <input
                    type="text"
                    value={notesDraft[res.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [res.id]: e.target.value }))
                    }
                    placeholder="Table number, VIP greeting, birthday setup..."
                    className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD]"
                  />
                </div>
                <div className="md:col-span-6 flex flex-wrap gap-2 justify-end">
                  {(['pending', 'confirmed', 'seated', 'cancelled'] as ReservationStatus[]).map(
                    (st) => (
                      <Button
                        key={st}
                        variant={res.status === st ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => handleUpdate(res.id, st)}
                      >
                        {st}
                      </Button>
                    )
                  )}
                </div>
              </div>
            </article>
          ))}

          {hasMore && (
            <div className="text-center pt-4">
              <Button variant="outline" onClick={handleLoadMore}>
                Load More Reservations
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
