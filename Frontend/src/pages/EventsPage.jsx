import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/useToast';
import FeaturedSpotlight from '../components/FeaturedSpotlight';
import EventCard from '../components/EventCard';
import EventDetailModal from '../components/EventDetailModal';
import SearchFilterBar from '../components/SearchFilterBar';
import BookingModal from '../components/BookingModal';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

function EventSkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7E2DA] bg-white">
      <div className="skeleton aspect-[16/10] w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-3.5 w-1/2 rounded" />
        <div className="skeleton h-3.5 w-full rounded" />
        <div className="flex items-center justify-between pt-3">
          <div className="skeleton h-6 w-16 rounded" />
          <div className="skeleton h-9 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function EventsPage() {
  const [allEvents, setAllEvents] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('date_asc');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailEvent, setDetailEvent] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const { showToast } = useToast();

  const hasActiveSearch = Object.values(filters).some(Boolean);

  const loadUpcomingEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/events');
      setAllEvents(res.data);
      setEvents(res.data);
      setNowMs(Date.now());
    } catch {
      showToast('error', 'Could not load upcoming events.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await api.get('/events');
        if (active) {
          setAllEvents(res.data);
          setEvents(res.data);
          setNowMs(Date.now());
        }
      } catch {
        if (active) {
          showToast('error', 'Could not load upcoming events.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSearch(nextFilters) {
    setLoading(true);
    try {
      const params = { upcoming: 'true' };
      Object.entries(nextFilters).forEach(([key, value]) => {
        if (value !== '') params[key] = value;
      });
      const res = await api.get('/events/search', { params });
      setEvents(res.data);
      setNowMs(Date.now());
    } catch {
      showToast('error', 'Search failed. Please check your filters.');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmBook(eventId, tickets) {
    const res = await api.post(`/events/${eventId}/book`, { tickets });
    showToast(
      'success',
      `Reserved ${res.data.tickets} ticket(s) for ${res.data.event_name}.`,
      'Booked'
    );
    const full = await api.get('/events');
    setAllEvents(full.data);

    if (hasActiveSearch) {
      const params = { upcoming: 'true' };
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '') params[key] = value;
      });
      const refreshed = await api.get('/events/search', { params });
      setEvents(refreshed.data);
    } else {
      setEvents(full.data);
    }
    setNowMs(Date.now());
    return res.data;
  }

  // Pick top 3 available upcoming events across different categories for spotlight hero
  const featuredEvents = useMemo(() => {
    const available = allEvents.filter(
      (ev) => ev.seats_available > 0 && new Date(ev.event_date).getTime() > nowMs
    );
    const picked = [];
    const usedCategories = new Set();
    // Prefer flagship concert first if present
    const flagship = available.find((e) => e.event_code === 'CON-2027-SUN');
    if (flagship) {
      picked.push(flagship);
      usedCategories.add(flagship.category);
    }
    for (const ev of available) {
      if (picked.length >= 3) break;
      if (picked.some((p) => p.id === ev.id)) continue;
      if (!usedCategories.has(ev.category)) {
        picked.push(ev);
        usedCategories.add(ev.category);
      }
    }
    for (const ev of available) {
      if (picked.length >= 3) break;
      if (!picked.some((p) => p.id === ev.id)) picked.push(ev);
    }
    return picked;
  }, [allEvents, nowMs]);

  const sortedEvents = useMemo(() => {
    const list = [...events];
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.ticket_price - b.ticket_price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.ticket_price - a.ticket_price);
    } else if (sortBy === 'seats_desc') {
      list.sort((a, b) => b.seats_available - a.seats_available);
    } else {
      list.sort((a, b) => new Date(a.event_date) - new Date(b.event_date));
    }
    return list;
  }, [events, sortBy]);

  return (
    <div className="page-enter mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
      {/* Full-bleed Featured Spotlight Hero (hidden when actively filtering results) */}
      {!hasActiveSearch && featuredEvents.length > 0 && (
        <FeaturedSpotlight
          events={featuredEvents}
          onSelectBook={setSelectedEvent}
          onSelectDetails={setDetailEvent}
        />
      )}

      {/* Section header */}
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1C1917]">
            {hasActiveSearch ? 'Search results' : 'All upcoming events'}
          </h2>
          <p className="mt-0.5 text-sm text-[#78716C]">
            Concerts, talks, stadium nights, and live theatre — book directly with zero hidden fees.
          </p>
        </div>
        {!loading && (
          <p className="font-mono text-xs text-[#78716C]">
            {sortedEvents.length} {sortedEvents.length === 1 ? 'event' : 'events'}
          </p>
        )}
      </div>

      <SearchFilterBar
        filters={filters}
        onChangeFilters={setFilters}
        onSearch={handleSearch}
        onReset={loadUpcomingEvents}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <EventSkeletonCard key={idx} />
          ))}
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6CFC2] bg-white px-6 py-16 text-center">
          <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
            No matching events
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#57534E]">
            Try clearing your filters or searching another venue, category, or price range.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilters(INITIAL_FILTERS);
              loadUpcomingEvents();
            }}
            className="mt-5 rounded-full bg-[#1C1917] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D92D20] active:scale-95"
          >
            Show all events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((event, idx) => (
            <EventCard
              key={event.id}
              event={event}
              index={idx}
              nowMs={nowMs}
              onSelectBook={setSelectedEvent}
              onSelectDetails={setDetailEvent}
            />
          ))}
        </div>
      )}

      <EventDetailModal
        event={detailEvent}
        nowMs={nowMs}
        isOpen={Boolean(detailEvent)}
        onClose={() => setDetailEvent(null)}
        onBook={setSelectedEvent}
      />

      <BookingModal
        key={selectedEvent?.id || 'closed'}
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        onConfirm={handleConfirmBook}
      />
    </div>
  );
}
