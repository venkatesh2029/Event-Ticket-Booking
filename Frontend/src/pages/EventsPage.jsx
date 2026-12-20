import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/useToast';
import EventCard from '../components/EventCard';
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
    <div className="overflow-hidden rounded-xl border border-[#E5E0D7] bg-white">
      <div className="skeleton h-36 w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-3.5 w-1/2 rounded" />
        <div className="skeleton h-3.5 w-full rounded" />
        <div className="flex items-center justify-between pt-4">
          <div className="skeleton h-6 w-16 rounded" />
          <div className="skeleton h-8 w-24 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('date_asc');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const { showToast } = useToast();

  const loadUpcomingEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/events');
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
    const hasFilter = Object.values(filters).some(Boolean);
    if (hasFilter) {
      const params = { upcoming: 'true' };
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '') params[key] = value;
      });
      const refreshed = await api.get('/events/search', { params });
      setEvents(refreshed.data);
    } else {
      const refreshed = await api.get('/events');
      setEvents(refreshed.data);
    }
    setNowMs(Date.now());
    return res.data;
  }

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
    <div className="page-enter mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      {/* Clean editorial page masthead */}
      <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#C8331D]">
            Now Booking
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[#1C1917] sm:text-5xl">
            Upcoming events
          </h1>
        </div>
        {!loading && (
          <p className="font-mono text-xs text-[#78716C]">
            {sortedEvents.length} {sortedEvents.length === 1 ? 'listing' : 'listings'}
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
        <div className="rounded-xl border border-dashed border-[#D6CFC2] bg-white px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            No events found
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#57534E]">
            Try adjusting your search query or clearing your filters to see all upcoming listings.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilters(INITIAL_FILTERS);
              loadUpcomingEvents();
            }}
            className="mt-5 rounded-md bg-[#1C1917] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#C8331D]"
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
            />
          ))}
        </div>
      )}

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
