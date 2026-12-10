import React, { useCallback, useEffect, useState } from 'react';
import { Archive, Trash2, Upload } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeleteEvent,
  adminListEvents,
  adminSaveEvent,
  slugify,
} from '../../../services/cmsService';
import { uploadCmsImage } from '../../../services/storageService';
import { EventStatus, RestaurantEvent } from '../../../types/restaurant';

export const EventsManagerPanel: React.FC = () => {
  const [events, setEvents] = useState<RestaurantEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [scheduleLabel, setScheduleLabel] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<EventStatus>('upcoming');
  const [description, setDescription] = useState('');
  const [packageInfo, setPackageInfo] = useState('');
  const [bookingUrl, setBookingUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [published, setPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminListEvents();
      setEvents(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setScheduleLabel('');
    setStartDate('');
    setEndDate('');
    setStatus('upcoming');
    setDescription('');
    setPackageInfo('');
    setBookingUrl('');
    setImageUrl('');
    setHighlightsText('');
    setPublished(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadCmsImage('events', file);
      setImageUrl(res.downloadUrl);
      setStatusMessage('Event image uploaded to Firebase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    // Automatically prevent expired dated events from saving as upcoming
    let finalStatus = status;
    if (finalStatus === 'upcoming' && endDate) {
      const parsedEnd = new Date(endDate);
      if (!Number.isNaN(parsedEnd.getTime()) && parsedEnd.getTime() < Date.now()) {
        finalStatus = 'past';
      }
    }

    try {
      await adminSaveEvent(
        {
          id: editingId || '',
          slug: slugify(title),
          title,
          subtitle,
          scheduleLabel: scheduleLabel || `${startDate || 'TBA'}`,
          startDateIso: startDate || undefined,
          endDateIso: endDate || undefined,
          status: finalStatus,
          description,
          highlights: highlightsText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          packageInfo,
          bookingUrl,
          image: imageUrl,
          imageUrl,
          bookingRequired: Boolean(bookingUrl),
          pricingNote: packageInfo || 'Details confirmed at venue',
          isVerified: true,
          published,
        },
        !editingId
      );
      resetForm();
      setStatusMessage(
        finalStatus !== status
          ? 'Event saved and automatically moved to Past because end date is in the past.'
          : 'Event saved to Firestore.'
      );
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event.');
    }
  };

  const handleArchive = async (ev: RestaurantEvent) => {
    await adminSaveEvent({ ...ev, status: 'past' }, false);
    setStatusMessage(`Archived "${ev.title}".`);
    await loadEvents();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C4A46A]/20 pb-6">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
          Programming &amp; Gatherings
        </span>
        <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">Events Management</h1>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-[#1D1712] border border-[#C4A46A]/20 p-6 space-y-4"
        >
          <h2 className="font-display text-2xl text-[#F3EBDD]">
            {editingId ? 'Edit Event' : 'Create Event'}
          </h2>
          <input
            type="text"
            placeholder="Event Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <input
            type="text"
            placeholder="Subtitle (e.g. Daily Happy Hour)"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <input
            type="text"
            placeholder="Schedule Label (e.g. Daily · 1:00 PM – 6:00 PM)"
            value={scheduleLabel}
            onChange={(e) => setScheduleLabel(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#C4A46A] mb-1">Start Date</label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-2.5 py-1.5 text-xs text-[#F3EBDD]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#C4A46A] mb-1">End Date</label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-2.5 py-1.5 text-xs text-[#F3EBDD]"
              />
            </div>
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as EventStatus)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          >
            <option value="upcoming">Upcoming</option>
            <option value="recurring">Recurring Weekly</option>
            <option value="template">Seasonal Template</option>
            <option value="past">Past / Archived</option>
          </select>
          <textarea
            rows={3}
            placeholder="Event Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <input
            type="text"
            placeholder="Verified Package / Pricing Note"
            value={packageInfo}
            onChange={(e) => setPackageInfo(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <input
            type="url"
            placeholder="Optional booking route (e.g. /reservations)"
            value={bookingUrl}
            onChange={(e) => setBookingUrl(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <textarea
            rows={2}
            placeholder="Highlights (one per line)"
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
          />
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Event Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
            />
            <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#30251D] border border-[#C4A46A]/30 text-xs text-[#F3EBDD] cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#C4A46A]" />
              {uploading ? 'Uploading...' : 'Upload Event Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleUploadImage}
                className="sr-only"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#F3EBDD]/85">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Published on public website
          </label>
          <div className="flex gap-3">
            <Button type="submit" variant="primary" size="sm">
              {editingId ? 'Update Event' : 'Save Event'}
            </Button>
            {editingId && (
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/20 p-6">
          <h2 className="font-display text-2xl text-[#F3EBDD]">Events ({events.length})</h2>
          {loading ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">No events stored in Firestore yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#F3EBDD]/10">
              {events.map((ev) => (
                <div key={ev.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F3EBDD]">{ev.title}</p>
                    <p className="mt-1 text-xs text-[#C4A46A]">
                      {ev.status.toUpperCase()} · {ev.scheduleLabel} ·{' '}
                      {ev.published ? 'Published' : 'Unpublished'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(ev.id);
                        setTitle(ev.title);
                        setSubtitle(ev.subtitle);
                        setScheduleLabel(ev.scheduleLabel);
                        setStartDate(ev.startDateIso || '');
                        setEndDate(ev.endDateIso || '');
                        setStatus(ev.status);
                        setDescription(ev.description);
                        setPackageInfo(ev.packageInfo || ev.pricingNote);
                        setBookingUrl(ev.bookingUrl || '');
                        setImageUrl(ev.imageUrl || ev.image || '');
                        setHighlightsText((ev.highlights || []).join('\n'));
                        setPublished(ev.published !== false);
                      }}
                      className="text-xs text-[#C4A46A] hover:underline"
                    >
                      Edit
                    </button>
                    {ev.status !== 'past' && (
                      <button
                        type="button"
                        onClick={() => handleArchive(ev)}
                        className="text-xs text-[#F3EBDD]/75 hover:text-[#C4A46A] inline-flex items-center gap-1"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete event "${ev.title}"?`)) return;
                        await adminDeleteEvent(ev.id, ev.title);
                        await loadEvents();
                      }}
                      className="text-xs text-[#E5989B] hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
