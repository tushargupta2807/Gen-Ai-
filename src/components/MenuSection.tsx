import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MENU_CATEGORIES, MENU_DISHES } from '../data/menuData';
import {
  CartItem,
  DietaryFilter,
  Dish,
  FilterCategory,
} from '../types/restaurant';
import { DishCard } from './DishCard';
import { ScrollReveal } from './ScrollReveal';

interface MenuSectionProps {
  cartItems: CartItem[];
  onAddToCart: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
}

export function MenuSection({
  cartItems,
  onAddToCart,
  onUpdateQty,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>('All');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cartItems) {
      map.set(item.dish.id, item.quantity);
    }
    return map;
  }, [cartItems]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_DISHES.filter((dish) => {
      const matchesCategory =
        selectedCategory === 'All' || dish.category === selectedCategory;
      const matchesDietary =
        dietaryFilter === 'all' ||
        (dietaryFilter === 'veg' ? dish.isVeg : !dish.isVeg);
      const matchesSearch =
        !q ||
        dish.name.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q) ||
        dish.category.toLowerCase().includes(q);
      return matchesCategory && matchesDietary && matchesSearch;
    });
  }, [selectedCategory, dietaryFilter, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setDietaryFilter('all');
    setSearchQuery('');
  };

  return (
    <section
      id="menu"
      className="bg-spice-pattern scroll-mt-16 border-b border-[#E6DAC8] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#7A1C24] uppercase">
              Curated From Our Kitchen
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#2B060C] sm:text-4xl">
              Explore Our Multi-Cuisine Menu
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5C4448]">
              Combine starters, regional curries, tandoor breads, desserts, and
              artisan drinks in one seamless order.
            </p>
          </div>
        </ScrollReveal>

        {/* Filter Controls Toolbar */}
        <ScrollReveal delayMs={80}>
          <div className="mt-10 flex flex-col gap-4 rounded-xl border border-[#E6DAC8] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Search Box */}
              <div className="relative flex-1 lg:max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A1C24]/70"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search paneer, biryani, naan, lassi..."
                  aria-label="Search menu dishes"
                  className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] py-2 pr-10 pl-10 text-sm text-[#2B060C] placeholder:text-[#7A5E62] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#6B5054] hover:bg-[#E6DAC8]/50 hover:text-[#2B060C]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Veg / Non-Veg Segmented Filter */}
              <div
                role="group"
                aria-label="Dietary preference filter"
                className="flex items-center gap-1 self-start rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] p-1 lg:self-auto"
              >
                {(
                  [
                    { id: 'all', label: 'All Dishes' },
                    { id: 'veg', label: 'Pure Veg' },
                    { id: 'non-veg', label: 'Non-Veg' },
                  ] as const
                ).map((option) => {
                  const active = dietaryFilter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setDietaryFilter(option.id)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                        active
                          ? 'bg-[#4A0E17] text-[#FAF6F0] shadow-xs'
                          : 'text-[#5C4448] hover:text-[#2B060C]'
                      }`}
                    >
                      {option.id === 'veg' && (
                        <span
                          className="h-2.5 w-2.5 rounded-full bg-emerald-600"
                          aria-hidden="true"
                        />
                      )}
                      {option.id === 'non-veg' && (
                        <span
                          className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Menu categories"
              className="flex items-center gap-2 overflow-x-auto pt-1 pb-1"
            >
              {MENU_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                      isActive
                        ? 'bg-[#7A1C24] text-[#FAF6F0] shadow-xs'
                        : 'bg-[#FAF6F0] text-[#4A0E17] hover:bg-[#F3ECE1]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Results Count */}
        <div className="mt-6 flex items-center justify-between text-xs font-medium text-[#6B5054] sm:text-sm">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-[#2B060C]">{filteredDishes.length}</span>{' '}
            {filteredDishes.length === 1 ? 'dish' : 'dishes'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </p>
          {(selectedCategory !== 'All' || dietaryFilter !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#7A1C24] underline underline-offset-4 hover:text-[#4A0E17]"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Dish Grid */}
        {filteredDishes.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                quantityInCart={cartQtyMap.get(dish.id) ?? 0}
                onAdd={onAddToCart}
                onUpdateQty={onUpdateQty}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-[#E6DAC8] bg-white px-6 py-14 text-center">
            <p className="font-serif text-xl font-semibold text-[#2B060C]">
              No matching dishes found
            </p>
            <p className="mt-2 text-sm text-[#5C4448]">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5E141B]"
            >
              Show All Dishes
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
