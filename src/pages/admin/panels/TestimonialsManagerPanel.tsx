import React, { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, EyeOff, Trash2 } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeleteTestimonial,
  adminListTestimonials,
  adminSaveTestimonial,
} from '../../../services/cmsService';
import { VerifiedReviewEntry } from '../../../types/restaurant';

export const TestimonialsManagerPanel: React.FC = () => {
  const [reviews, setReviews] = useState<VerifiedReviewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [source, setSource] = useState('Google Maps');
  const [sourceUrl, setSourceUrl] = useState('');
  const [rating, setRating] = useState(5);
  const [highlight, setHighlight] = useState('');
  const [approved, setApproved] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminListTestimonials();
      setReviews(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load testimonials.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const resetForm = () => {
    setEditingId(null);
    setAuthor('');
    setSource('Google Maps');
    setSourceUrl('');
    setRating(5);
    setHighlight('');
    setApproved(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    try {
      await adminSaveTestimonial(
        {
          id: editingId || '',
          author,
          source,
          sourceUrl,
          dateLabel: new Date().toISOString().slice(0, 10),
          rating: Number(rating),
          highlight,
          approved,
          isVerifiedVerbatim: true,
        },
        !editingId
      );
      resetForm();
      setStatusMessage('Testimonial saved to Firestore.');
      await loadReviews();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save testimonial.');
    }
  };

  const handleToggleApproval = async (rev: VerifiedReviewEntry) => {
    setError(null);
    try {
      await adminSaveTestimonial(
        {
          ...rev,
          approved: !rev.approved,
        },
        false
      );
      setStatusMessage(
        !rev.approved
          ? `Approved review by ${rev.author} for public display.`
          : `Hidden review by ${rev.author} from public display.`
      );
      await loadReviews();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update approval status.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C4A46A]/20 pb-6">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
          Guest Authenticity &amp; Moderation
        </span>
        <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">
          Testimonials Moderation
        </h1>
        <p className="mt-2 text-xs text-[#F3EBDD]/65">
          Only genuinely verified and explicitly approved reviews render publicly on the website.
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-[#1D1712] border border-[#C4A46A]/20 p-6 space-y-4 h-fit"
        >
          <h2 className="font-display text-2xl text-[#F3EBDD]">
            {editingId ? 'Edit Verified Review' : 'Add Verified Review'}
          </h2>

          <input
            type="text"
            placeholder="Guest Display Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Source (e.g. OpenTable)"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              aria-label="Star Rating"
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            >
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
              <option value={2}>2 Stars</option>
              <option value={1}>1 Star</option>
            </select>
          </div>

          <input
            type="url"
            placeholder="Verification Source URL (optional)"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
          />

          <textarea
            rows={4}
            placeholder="Verbatim verified review quote (min 10 characters)"
            value={highlight}
            onChange={(e) => setHighlight(e.target.value)}
            required
            minLength={10}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />

          <label className="flex items-center gap-2 text-xs text-[#F3EBDD]/85">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => setApproved(e.target.checked)}
            />
            Approve for public website display
          </label>

          <div className="flex gap-3">
            <Button type="submit" variant="primary" size="sm">
              {editingId ? 'Update Review' : 'Save Review'}
            </Button>
            {editingId && (
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/20 p-6">
          <h2 className="font-display text-2xl text-[#F3EBDD]">
            Recorded Reviews ({reviews.length})
          </h2>

          {loading ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">Loading testimonials...</p>
          ) : reviews.length === 0 ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/65">
              No verbatim guest reviews saved yet. Platform summaries remain visible publicly without fabricated quotes.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#F3EBDD]/10">
              {reviews.map((rev) => (
                <article key={rev.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[#F3EBDD]">
                        {rev.author}{' '}
                        <span className="text-xs text-[#C4A46A] font-normal">
                          · {rev.source} · {rev.rating}/5
                        </span>
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#F3EBDD]/55 mt-0.5">
                        {rev.approved ? 'Approved & Public' : 'Pending / Hidden'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleApproval(rev)}
                        className="inline-flex items-center gap-1 text-xs text-[#C4A46A] hover:underline"
                      >
                        {rev.approved ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(rev.id);
                          setAuthor(rev.author);
                          setSource(rev.source);
                          setSourceUrl(rev.sourceUrl || '');
                          setRating(rev.rating ?? 5);
                          setHighlight(rev.highlight);
                          setApproved(Boolean(rev.approved));
                        }}
                        className="text-xs text-[#C4A46A] hover:underline"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete review by "${rev.author}"?`)) return;
                          await adminDeleteTestimonial(rev.id);
                          await loadReviews();
                        }}
                        className="text-xs text-[#E5989B] hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#F3EBDD]/82 leading-relaxed">
                    “{rev.highlight}”
                  </p>

                  {rev.sourceUrl && (
                    <a
                      href={rev.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#C4A46A] hover:underline"
                    >
                      Verify Source
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
