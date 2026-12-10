import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeleteGalleryItem,
  adminListGallery,
  adminSaveGalleryItem,
} from '../../../services/cmsService';
import { deleteCmsImage, uploadCmsImage } from '../../../services/storageService';
import { GalleryCategory, GalleryItem } from '../../../types/restaurant';

const CATEGORIES: GalleryCategory[] = [
  'Food',
  'Interior',
  'Terrace',
  'Events',
  'Atmosphere',
];

export const GalleryManagerPanel: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Food');
  const [caption, setCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [storagePath, setStoragePath] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminListGallery();
      setItems(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load gallery.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadCmsImage('gallery', file);
      setImageUrl(res.downloadUrl);
      setStoragePath(res.storagePath);
      if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ''));
      if (!altText) setAltText(file.name.replace(/\.[^/.]+$/, ''));
      setStatusMessage('Image uploaded to Firebase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Food');
    setCaption('');
    setAltText('');
    setImageUrl('');
    setStoragePath('');
    setDisplayOrder(items.length + 1);
    setFeatured(false);
    setPublished(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) {
      setError('Upload an image or provide a valid image URL.');
      return;
    }
    setError(null);
    try {
      await adminSaveGalleryItem(
        {
          id: editingId || '',
          title,
          category,
          caption,
          altText: altText || title,
          image: imageUrl,
          imageUrl,
          storagePath,
          displayOrder,
          featured,
          published,
          aspect: 'landscape',
        },
        !editingId
      );
      resetForm();
      setStatusMessage('Gallery item saved to Firestore.');
      await loadGallery();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save gallery asset.');
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!window.confirm(`Delete "${item.title}" from gallery?`)) return;
    try {
      if (item.storagePath) {
        await deleteCmsImage(item.storagePath).catch(() => {});
      }
      await adminDeleteGalleryItem(item.id, item.title);
      await loadGallery();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C4A46A]/20 pb-6">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
          Media Library
        </span>
        <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">Gallery Management</h1>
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
            {editingId ? 'Edit Image' : 'Upload & Add Image'}
          </h2>
          <label className="block border border-dashed border-[#C4A46A]/40 p-5 text-center cursor-pointer hover:border-[#C4A46A]">
            <Upload className="w-5 h-5 text-[#C4A46A] mx-auto mb-2" />
            <span className="text-xs text-[#F3EBDD]">
              {uploading
                ? 'Uploading to Firebase Storage...'
                : 'Select JPEG, PNG, WebP, or AVIF (Max 10 MB)'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
          <input
            type="text"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
          />
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GalleryCategory)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Accessible Alt Text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <textarea
            rows={2}
            placeholder="Editorial Caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5">
              Order
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-16 bg-[#17130F] border border-[#C4A46A]/25 px-2 py-1 tabular-nums"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Featured
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published
            </label>
          </div>
          <div className="flex gap-3">
            <Button type="submit" variant="primary" size="sm">
              {editingId ? 'Update Asset' : 'Save Asset'}
            </Button>
            {editingId && (
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 content-start">
          {loading ? (
            <p className="text-sm text-[#F3EBDD]/60">Loading gallery...</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-[#F3EBDD]/60">No gallery items in Firestore yet.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-[#1D1712] border border-[#C4A46A]/20 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#30251D]">
                  <img
                    src={item.imageUrl || item.image}
                    alt={item.altText || item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#C4A46A]">
                      #{item.displayOrder} · {item.category} · {item.published ? 'Live' : 'Hidden'}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#F3EBDD]">{item.title}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#F3EBDD]/10 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setTitle(item.title);
                        setCategory(item.category);
                        setCaption(item.caption);
                        setAltText(item.altText || item.title);
                        setImageUrl(item.imageUrl || item.image || '');
                        setStoragePath(item.storagePath || '');
                        setDisplayOrder(item.displayOrder || 1);
                        setFeatured(Boolean(item.featured));
                        setPublished(item.published !== false);
                      }}
                      className="text-[#C4A46A] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="text-[#E5989B] hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
