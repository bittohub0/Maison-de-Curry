import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import {
  adminDeleteMenuCategory,
  adminDeleteMenuItem,
  adminListMenuCategories,
  adminListMenuItems,
  adminSaveMenuCategory,
  adminSaveMenuItem,
  slugify,
} from '../../../services/cmsService';
import { uploadCmsImage } from '../../../services/storageService';
import { DietaryTag, MenuCategory, MenuItem } from '../../../types/restaurant';

const DIETARY_OPTIONS: DietaryTag[] = [
  'Vegetarian',
  'Gluten-Free Option',
  'Seafood',
  'Signature Spice',
  'Chef Selection',
];

export const MenuManagerPanel: React.FC = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Category Form
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState(1);
  const [catPublished, setCatPublished] = useState(true);

  // Dish Form
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [dishName, setDishName] = useState('');
  const [dishCatId, setDishCatId] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState('');
  const [dishPriceNote, setDishPriceNote] = useState('');
  const [dishImageUrl, setDishImageUrl] = useState('');
  const [dishDietary, setDishDietary] = useState<DietaryTag[]>([]);
  const [dishAllergens, setDishAllergens] = useState('');
  const [dishAvailable, setDishAvailable] = useState(true);
  const [dishFeatured, setDishFeatured] = useState(false);
  const [dishPublished, setDishPublished] = useState(true);
  const [dishOrder, setDishOrder] = useState(1);
  const [uploading, setUploading] = useState(false);

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, dishes] = await Promise.all([
        adminListMenuCategories(),
        adminListMenuItems(),
      ]);
      setCategories(cats);
      setItems(dishes);
      if (!dishCatId && cats.length > 0) {
        setDishCatId(cats[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load menu data.');
    } finally {
      setLoading(false);
    }
  }, [dishCatId]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const isNew = !editingCatId;
      await adminSaveMenuCategory(
        {
          id: editingCatId || slugify(catName),
          label: catName,
          name: catName,
          slug: slugify(catName),
          subtitle: catDesc,
          description: catDesc,
          displayOrder: catOrder,
          published: catPublished,
        },
        isNew
      );
      setEditingCatId(null);
      setCatName('');
      setCatDesc('');
      setCatOrder(categories.length + 1);
      setCatPublished(true);
      setStatusMessage('Menu category saved to Firestore.');
      await loadMenu();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  const handleUploadDishPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadCmsImage('menu', file);
      setDishImageUrl(res.downloadUrl);
      setStatusMessage('Dish photograph uploaded to Firebase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const resetDishForm = () => {
    setEditingItemId(null);
    setDishName('');
    setDishDesc('');
    setDishPrice('');
    setDishPriceNote('');
    setDishImageUrl('');
    setDishDietary([]);
    setDishAllergens('');
    setDishAvailable(true);
    setDishFeatured(false);
    setDishPublished(true);
    setDishOrder(items.length + 1);
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishCatId) {
      setError('Create or select a menu category first.');
      return;
    }
    setError(null);
    try {
      const parsedPrice = dishPrice.trim() ? Number(dishPrice) : null;
      await adminSaveMenuItem(
        {
          id: editingItemId || '',
          name: dishName,
          category: dishCatId,
          categoryId: dishCatId,
          description: dishDesc,
          priceAed: parsedPrice,
          currency: 'AED',
          priceNote:
            dishPriceNote.trim() ||
            (parsedPrice !== null ? `${parsedPrice} AED` : 'Price verified at venue'),
          dietary: dishDietary,
          allergens: dishAllergens
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
          available: dishAvailable,
          featured: dishFeatured,
          published: dishPublished,
          displayOrder: dishOrder,
          image: dishImageUrl,
          imageUrl: dishImageUrl,
          isPriceVerified: parsedPrice !== null,
        },
        !editingItemId
      );
      resetDishForm();
      setStatusMessage('Dish saved to Firestore.');
      await loadMenu();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save dish.');
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#C4A46A]/20 pb-6">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
          Culinary CMS
        </span>
        <h1 className="mt-2 font-display text-4xl text-[#F3EBDD]">Menu Management</h1>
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

      {/* Categories Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSaveCategory}
          className="lg:col-span-5 bg-[#1D1712] border border-[#C4A46A]/20 p-6 space-y-4"
        >
          <h2 className="font-display text-2xl text-[#F3EBDD]">
            {editingCatId ? 'Edit Category' : 'Add Category'}
          </h2>
          <input
            type="text"
            placeholder="Category Name (e.g. Signature Curries)"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <textarea
            rows={2}
            placeholder="Short description..."
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <div className="flex items-center justify-between gap-4">
            <label className="text-xs text-[#F3EBDD]/80 flex items-center gap-2">
              Order
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(Number(e.target.value))}
                className="w-20 bg-[#17130F] border border-[#C4A46A]/25 px-2.5 py-1 text-sm tabular-nums"
              />
            </label>
            <label className="text-xs text-[#F3EBDD]/80 flex items-center gap-2">
              <input
                type="checkbox"
                checked={catPublished}
                onChange={(e) => setCatPublished(e.target.checked)}
              />
              Published
            </label>
          </div>
          <div className="flex gap-3">
            <Button type="submit" variant="primary" size="sm">
              <Plus className="w-3.5 h-3.5" />
              {editingCatId ? 'Update Category' : 'Save Category'}
            </Button>
            {editingCatId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingCatId(null);
                  setCatName('');
                  setCatDesc('');
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/20 p-6">
          <h2 className="font-display text-2xl text-[#F3EBDD]">Categories ({categories.length})</h2>
          {loading ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">
              No categories in Firestore yet. Add one or use Dashboard &gt; Sync Verified Baseline.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#F3EBDD]/10">
              {categories.map((cat) => (
                <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#F3EBDD]">
                      #{cat.displayOrder} · {cat.label}
                    </p>
                    <p className="text-xs text-[#F3EBDD]/55">
                      {cat.published ? 'Published' : 'Hidden'} · {cat.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatName(cat.label);
                        setCatDesc(cat.subtitle);
                        setCatOrder(cat.displayOrder);
                        setCatPublished(cat.published);
                      }}
                      className="text-xs text-[#C4A46A] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete category "${cat.label}"?`)) return;
                        await adminDeleteMenuCategory(cat.id, cat.label);
                        await loadMenu();
                      }}
                      className="text-xs text-[#E5989B] hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dishes Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSaveDish}
          className="lg:col-span-5 bg-[#1D1712] border border-[#C4A46A]/20 p-6 space-y-4"
        >
          <h2 className="font-display text-2xl text-[#F3EBDD]">
            {editingItemId ? 'Edit Dish' : 'Add Dish'}
          </h2>
          <input
            type="text"
            placeholder="Dish Name"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <select
            value={dishCatId}
            onChange={(e) => setDishCatId(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
          <textarea
            rows={3}
            placeholder="Dish Description"
            value={dishDesc}
            onChange={(e) => setDishDesc(e.target.value)}
            required
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="0.5"
              placeholder="Price (AED)"
              value={dishPrice}
              onChange={(e) => setDishPrice(e.target.value)}
              className="bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD] tabular-nums"
            />
            <input
              type="text"
              placeholder="Price Note (optional)"
              value={dishPriceNote}
              onChange={(e) => setDishPriceNote(e.target.value)}
              className="bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD]"
            />
          </div>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Image URL or Upload below"
              value={dishImageUrl}
              onChange={(e) => setDishImageUrl(e.target.value)}
              className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
            />
            <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#30251D] border border-[#C4A46A]/30 text-xs text-[#F3EBDD] cursor-pointer hover:border-[#C4A46A]">
              <Upload className="w-3.5 h-3.5 text-[#C4A46A]" />
              {uploading ? 'Uploading...' : 'Upload Photo to Storage'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleUploadDishPhoto}
                className="sr-only"
              />
            </label>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2">
              Dietary Labels
            </p>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((tag) => {
                const active = dishDietary.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setDishDietary((prev) =>
                        active ? prev.filter((t) => t !== tag) : [...prev, tag]
                      )
                    }
                    className={`px-2.5 py-1 text-xs border ${
                      active
                        ? 'bg-[#C4A46A] text-[#17130F] border-[#C4A46A]'
                        : 'border-[#F3EBDD]/20 text-[#F3EBDD]/75'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
          <input
            type="text"
            placeholder="Allergens (comma-separated, e.g. Dairy, Shellfish)"
            value={dishAllergens}
            onChange={(e) => setDishAllergens(e.target.value)}
            className="w-full bg-[#17130F] border border-[#C4A46A]/25 px-3.5 py-2 text-xs text-[#F3EBDD]"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#F3EBDD]/85">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={dishAvailable}
                onChange={(e) => setDishAvailable(e.target.checked)}
              />
              Available
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={dishFeatured}
                onChange={(e) => setDishFeatured(e.target.checked)}
              />
              Featured
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={dishPublished}
                onChange={(e) => setDishPublished(e.target.checked)}
              />
              Published
            </label>
            <label className="flex items-center gap-1.5">
              Order
              <input
                type="number"
                value={dishOrder}
                onChange={(e) => setDishOrder(Number(e.target.value))}
                className="w-14 bg-[#17130F] border border-[#C4A46A]/25 px-1.5 py-0.5 tabular-nums"
              />
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" size="sm">
              {editingItemId ? 'Update Dish' : 'Save Dish'}
            </Button>
            {editingItemId && (
              <Button variant="outline" size="sm" onClick={resetDishForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/20 p-6">
          <h2 className="font-display text-2xl text-[#F3EBDD]">Dishes ({items.length})</h2>
          {items.length === 0 ? (
            <p className="mt-4 text-sm text-[#F3EBDD]/60">No dishes stored in Firestore yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#F3EBDD]/10">
              {items.map((dish) => (
                <div key={dish.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F3EBDD]">
                      #{dish.displayOrder} · {dish.name}{' '}
                      <span className="text-[#C4A46A] tabular-nums ml-2">
                        {dish.priceNote}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-[#F3EBDD]/60">
                      {dish.published ? 'Published' : 'Draft'} ·{' '}
                      {dish.available ? 'Available' : 'Unavailable'} ·{' '}
                      {dish.featured ? 'Featured' : 'Standard'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItemId(dish.id);
                        setDishName(dish.name);
                        setDishCatId(dish.categoryId || dish.category);
                        setDishDesc(dish.description);
                        setDishPrice(dish.priceAed !== null ? String(dish.priceAed) : '');
                        setDishPriceNote(dish.priceNote);
                        setDishImageUrl(dish.imageUrl || dish.image || '');
                        setDishDietary(dish.dietary || []);
                        setDishAllergens((dish.allergens || []).join(', '));
                        setDishAvailable(dish.available !== false);
                        setDishFeatured(dish.featured);
                        setDishPublished(dish.published !== false);
                        setDishOrder(dish.displayOrder || 1);
                      }}
                      className="text-xs text-[#C4A46A] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete dish "${dish.name}"?`)) return;
                        await adminDeleteMenuItem(dish.id, dish.name);
                        await loadMenu();
                      }}
                      aria-label={`Delete ${dish.name}`}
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
