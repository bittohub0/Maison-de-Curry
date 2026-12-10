import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DishShowcaseCard } from '../components/3d/DishShowcaseCard';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SeoHead } from '../components/common/SeoHead';
import { DishDetailModal } from '../components/menu/DishDetailModal';
import { SpiceOriginExplorer } from '../components/menu/SpiceOriginExplorer';
import { useReservationModal } from '../components/layout/Layout';
import { useGsapReveal } from '../hooks/useGsapScroll';
import { fetchMenuCatalog } from '../services/dataService';
import { DietaryTag, MenuCategory, MenuCategoryId, MenuItem } from '../types/restaurant';

export default function MenuPage() {
  const { openReservationModal } = useReservationModal();
  const revealRef = useGsapReveal<HTMLDivElement>();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<'all' | MenuCategoryId>('all');
  const [selectedDietary, setSelectedDietary] = useState<'all' | DietaryTag>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  useEffect(() => {
    fetchMenuCatalog()
      .then((res) => {
        setCategories(res.categories);
        setItems(res.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const dietaryOptions = useMemo(() => {
    const set = new Set<DietaryTag>();
    items.forEach((it) => it.dietary.forEach((d) => set.add(d)));
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedDietary !== 'all' && !item.dietary.includes(selectedDietary)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [items, selectedCategory, selectedDietary, searchQuery]);

  const featuredItems = useMemo(() => items.filter((i) => i.featured), [items]);

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Menu"
        description="Explore Maison de Curry's international menu featuring Burrata Salad, Lobster Risotto with jungle curry, Rogan Josh Bologneise, and curated beverages."
      />

      <PageHero
        eyebrow="Culinary Catalog"
        title="International Flavors & Curry Craft"
        subtitle="Verified highlights from the Maison de Curry kitchen. Full seasonal menu selections and live pricing are confirmed at the venue."
        imageSrc="/src/assets/images/dish_lobster_risotto_1796727082055.jpg"
        imageAlt="Signature Lobster Risotto with jungle curry"
      />

      {/* Featured Dish Strip */}
      <section className="py-16 border-b border-[#C4A46A]/15 bg-[#1D1712]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
                Chef Highlights
              </span>
              <h2 className="mt-2 font-display text-3xl text-[#F3EBDD]">
                Featured Signatures
              </h2>
            </div>
            <p className="text-xs text-[#F3EBDD]/60">
              Hover cards for 3D depth inspection · Unlisted prices require venue verification
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredItems.map((dish) => (
              <div key={dish.id} className="gsap-3d-depth">
                <DishShowcaseCard
                  dish={dish}
                  onInspect={setInspectedDish}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four-Continent Spice & Origin Explorer */}
      <section className="py-14 border-b border-[#C4A46A]/15 bg-[#17130F]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <SpiceOriginExplorer dishes={items} onSelectDish={setInspectedDish} />
        </div>
      </section>

      {/* Interactive Search & Category Filters */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[#F3EBDD]/10">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Menu Categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                    : 'bg-[#30251D]/55 text-[#F3EBDD]/80 hover:text-[#F3EBDD]'
                }`}
              >
                All Dishes
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                      : 'bg-[#30251D]/55 text-[#F3EBDD]/80 hover:text-[#F3EBDD]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search & Dietary Select */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#C4A46A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes..."
                  aria-label="Search menu dishes"
                  className="w-full sm:w-56 bg-[#30251D]/50 border border-[#C4A46A]/25 pl-10 pr-4 py-2 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/45 focus:border-[#C4A46A] focus:outline-none"
                />
              </div>

              <select
                value={selectedDietary}
                onChange={(e) => setSelectedDietary(e.target.value as 'all' | DietaryTag)}
                aria-label="Filter by dietary preference"
                className="bg-[#30251D]/50 border border-[#C4A46A]/25 px-3.5 py-2 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
              >
                <option value="all">All Dietary Profiles</option>
                {dietaryOptions.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Menu Grid */}
          {loading ? (
            <div className="py-16 text-center text-sm text-[#F3EBDD]/65">
              Loading culinary catalog...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center border border-[#C4A46A]/20 mt-8 p-8">
              <p className="font-display text-2xl text-[#F3EBDD]">
                No dishes match your active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDietary('all');
                  setSearchQuery('');
                }}
                className="mt-4 text-xs uppercase tracking-[0.16em] text-[#C4A46A] hover:underline"
              >
                Reset Menu Filters
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredItems.map((dish) => (
                <div key={dish.id} className="gsap-3d-depth">
                  <DishShowcaseCard
                    dish={dish}
                    onInspect={setInspectedDish}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Venue Menu Verification Banner */}
          <div className="mt-16 p-7 bg-[#30251D]/35 border border-[#C4A46A]/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#C4A46A]">
                Complete Seasonal Menu
              </p>
              <p className="mt-2 text-sm text-[#F3EBDD]/78 max-w-2xl">
                Additional raw plates, sushi selections, grills, desserts, and current AED pricing are verified directly on Maison de Curry’s official dining menu and synced through our kitchen catalog.
              </p>
            </div>
            <Button onClick={openReservationModal} variant="primary">
              Reserve a Table
            </Button>
          </div>
        </div>
      </section>

      {/* Dish Inspection Modal */}
      <DishDetailModal
        dish={inspectedDish}
        onClose={() => setInspectedDish(null)}
      />
    </div>
  );
}
