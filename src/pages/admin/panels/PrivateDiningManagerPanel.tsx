import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeletePrivateDining,
  adminListPrivateDining,
  adminSavePrivateDining,
} from '../../../services/cmsService';
import { uploadCmsImage } from '../../../services/storageService';
import { PrivateDiningSpace } from '../../../types/restaurant';

export const PrivateDiningManagerPanel: React.FC = () => {
  const [rooms, setRooms] = useState<PrivateDiningSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [setting, setSetting] = useState<'Indoor' | 'Terrace' | 'Full Venue'>('Indoor');
  const [capacity, setCapacity] = useState('');
  const [capacityLabel, setCapacityLabel] = useState('');
  const [isCapacityVerified, setIsCapacityVerified] = useState(false);
  const [description, setDescription] = useState('');
  const [facilitiesText, setFacilitiesText] = useState('');
  const [occasionsText, setOccasionsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminListPrivateDining();
      setRooms(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load rooms.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSetting('Indoor');
    setCapacity('');
    setCapacityLabel('');
    setIsCapacityVerified(false);
    setDescription('');
    setFacilitiesText('');
    setOccasionsText('');
    setImageUrl('');
    setDisplayOrder(rooms.length + 1);
    setPublished(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadCmsImage('private-dining', file);
      setImageUrl(res.downloadUrl);
      setStatusMessage('Room photograph uploaded to Firebase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const capNum = capacity.trim() ? Number(capacity) : null;
      await adminSavePrivateDining(
        {
          id: editingId || '',
          name,
          setting,
          capacity: capNum,
          capacityLabel:
            capacityLabel.trim() ||
            (capNum ? `Up to ${capNum} Guests` : 'Capacity verified on enquiry'),
          isCapacityVerified,
          description,
          facilities: facilitiesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          suitableOccasions: occasionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          facilitiesNote: facilitiesText,
          image: imageUrl,
          imageUrl,
          published,
          displayOrder,
        },
        !editingId
      );
      resetForm();
      setStatusMessage('Private dining space saved to Firestore.');
      await loadRooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save room.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C4A46A]/20 pb-6">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
          Group Hospitality
        </span>
        <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">
          Private Dining Management
        </h1>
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
            {editingId ? 'Edit Room' : 'Add Private Dining Room'}
          </h2>
          <input
            type="text"
            placeholder="Room Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <select
            value={setting}
            onChange={(e) => setSetting(e.target.value as 'Indoor' | 'Terrace' | 'Full Venue')}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          >
            <option value="Indoor">Indoor</option>
            <option value="Terrace">Terrace</option>
            <option value="Full Venue">Full Venue</option>
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Capacity (guests)"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD] tabular-nums"
            />
            <input
              type="text"
              placeholder="Capacity Label"
              value={capacityLabel}
              onChange={(e) => setCapacityLabel(e.target.value)}
              className="bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Room Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <input
            type="text"
            placeholder="Facilities (comma-separated)"
            value={facilitiesText}
            onChange={(e) => setFacilitiesText(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
          />
          <input
            type="text"
            placeholder="Suitable Occasions (comma-separated)"
            value={occasionsText}
            onChange={(e) => setOccasionsText(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
          />
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
            />
            <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#30251D] border border-[#C4A46A]/30 text-xs text-[#F3EBDD] cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#C4A46A]" />
              {uploading ? 'Uploading...' : 'Upload Room Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleUpload}
                className="sr-only"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isCapacityVerified}
                onChange={(e) => setIsCapacityVerified(e.target.checked)}
              />
              Capacity Verified
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published
            </label>
            <label className="flex items-center gap-1.5">
              Order
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-16 bg-[#17130F] border border-[#C4A46A]/25 px-2 py-1 tabular-nums"
              />
            </label>
          </div>
          <div className="flex gap-3">
            <Button type="submit" variant="primary" size="sm">
              {editingId ? 'Update Room' : 'Save Room'}
            </Button>
            {editingId && (
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/20 p-6">
          <h2 className="font-display text-2xl text-[#F3EBDD]">Rooms ({rooms.length})</h2>
          {loading ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">Loading spaces...</p>
          ) : rooms.length === 0 ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">No private dining spaces in Firestore yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#F3EBDD]/10">
              {rooms.map((room) => (
                <div key={room.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#F3EBDD]">
                      #{room.displayOrder} · {room.name}
                    </p>
                    <p className="mt-1 text-xs text-[#C4A46A]">
                      {room.setting} · {room.capacityLabel} · {room.published ? 'Published' : 'Hidden'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(room.id);
                        setName(room.name);
                        setSetting(room.setting);
                        setCapacity(room.capacity ? String(room.capacity) : '');
                        setCapacityLabel(room.capacityLabel);
                        setIsCapacityVerified(room.isCapacityVerified);
                        setDescription(room.description);
                        setFacilitiesText((room.facilities || []).join(', '));
                        setOccasionsText((room.suitableOccasions || []).join(', '));
                        setImageUrl(room.imageUrl || room.image || '');
                        setDisplayOrder(room.displayOrder || 1);
                        setPublished(room.published !== false);
                      }}
                      className="text-xs text-[#C4A46A] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete room "${room.name}"?`)) return;
                        await adminDeletePrivateDining(room.id, room.name);
                        await loadRooms();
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
