import { useState } from 'react';
import { CATEGORIES, CATEGORY_META } from '../utils/formatters';
import { SearchIcon, SlidersIcon, XIcon } from './Icons';

const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function SearchFilterBar({
  filters,
  onChangeFilters,
  onSearch,
  onReset,
  sortBy,
  onSortChange,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const activeAdvancedCount = [
    filters.venue,
    filters.startDate,
    filters.endDate,
    filters.minPrice,
    filters.maxPrice,
  ].filter(Boolean).length;

  const hasAnyFilter = Object.values(filters).some(Boolean);

  function updateField(name, value) {
    onChangeFilters({ ...filters, [name]: value });
  }

  function handleCategoryClick(category) {
    const next = { ...filters, category };
    onChangeFilters(next);
    onSearch(next);
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    onChangeFilters(EMPTY_FILTERS);
    onReset();
  }

  return (
    <div className="mb-8 space-y-5">
      {/* Category underline tabs + sort */}
      <div className="flex flex-col gap-3 border-b border-[#E5E0D7] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleCategoryClick('')}
            className={`shrink-0 border-b-2 pb-3 text-sm font-medium transition ${
              filters.category === ''
                ? 'border-[#C8331D] text-[#1C1917]'
                : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
            }`}
          >
            All events
          </button>

          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`shrink-0 border-b-2 pb-3 text-sm font-medium transition ${
                  active
                    ? 'border-[#C8331D] text-[#1C1917]'
                    : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
                }`}
              >
                {meta.plural}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2 pb-2.5">
          <label htmlFor="sort-events" className="text-xs text-[#78716C]">
            Sort
          </label>
          <select
            id="sort-events"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-md border border-[#D6CFC2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
          >
            <option value="date_asc">Date: Soonest</option>
            <option value="price_asc">Price: Low to high</option>
            <option value="price_desc">Price: High to low</option>
            <option value="seats_desc">Most seats left</option>
          </select>
        </div>
      </div>

      {/* Slim search & filter bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E5E0D7] bg-white p-3"
      >
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              name="name"
              value={filters.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Search by event name..."
              className="w-full rounded-md border border-[#E5E0D7] bg-[#FAF8F5] py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition ${
                showAdvanced || activeAdvancedCount > 0
                  ? 'border-[#1C1917] bg-[#F5F2EC] text-[#1C1917]'
                  : 'border-[#D6CFC2] bg-white text-[#44403C] hover:border-[#1C1917]'
              }`}
            >
              <SlidersIcon className="h-3.5 w-3.5" />
              More filters
              {activeAdvancedCount > 0 && (
                <span className="ml-0.5 rounded bg-[#C8331D] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                  {activeAdvancedCount}
                </span>
              )}
            </button>

            <button
              type="submit"
              className="flex-1 rounded-md bg-[#1C1917] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#C8331D] sm:flex-none"
            >
              Search
            </button>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-md border border-[#D6CFC2] px-3 py-2 text-xs font-medium text-[#57534E] transition hover:text-[#1C1917]"
              >
                <XIcon className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div
          className="filter-collapse"
          data-open={showAdvanced ? 'true' : 'false'}
          aria-hidden={!showAdvanced}
        >
          <div className="filter-collapse-inner">
            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E5E0D7] pt-3 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  Venue / City
                </label>
                <input
                  name="venue"
                  tabIndex={showAdvanced ? 0 : -1}
                  value={filters.venue}
                  onChange={(e) => updateField('venue', e.target.value)}
                  placeholder="Hyderabad"
                  className="w-full rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  From date
                </label>
                <input
                  name="startDate"
                  type="date"
                  tabIndex={showAdvanced ? 0 : -1}
                  value={filters.startDate}
                  onChange={(e) => updateField('startDate', e.target.value)}
                  className="w-full rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1C1917] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  To date
                </label>
                <input
                  name="endDate"
                  type="date"
                  tabIndex={showAdvanced ? 0 : -1}
                  value={filters.endDate}
                  onChange={(e) => updateField('endDate', e.target.value)}
                  className="w-full rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1C1917] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  Min price (₹)
                </label>
                <input
                  name="minPrice"
                  type="number"
                  min="0"
                  tabIndex={showAdvanced ? 0 : -1}
                  value={filters.minPrice}
                  onChange={(e) => updateField('minPrice', e.target.value)}
                  placeholder="0"
                  className="w-full rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  Max price (₹)
                </label>
                <input
                  name="maxPrice"
                  type="number"
                  min="0"
                  tabIndex={showAdvanced ? 0 : -1}
                  value={filters.maxPrice}
                  onChange={(e) => updateField('maxPrice', e.target.value)}
                  placeholder="5000"
                  className="w-full rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
