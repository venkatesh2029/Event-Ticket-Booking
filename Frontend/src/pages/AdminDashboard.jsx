import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/useToast';
import Modal from '../components/Modal';
import { getEventImage } from '../utils/eventMedia';
import {
  CATEGORIES,
  CATEGORY_META,
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getCategoryMeta,
  toLocalDateTimeInput,
} from '../utils/formatters';
import { AlertCircleIcon, PlusIcon, SearchIcon } from '../components/Icons';

const EMPTY_FORM = {
  event_code: '',
  name: '',
  venue: '',
  category: 'concert',
  event_date: '',
  ticket_price: '',
  seats_available: '',
  description: '',
};

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [seatsTarget, setSeatsTarget] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState(25);
  const [addingSeats, setAddingSeats] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await api.get('/events/search');
        if (active) {
          setEvents(res.data);
          setNowMs(Date.now());
        }
      } catch {
        if (active) showToast('error', 'Failed to load events.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [showToast]);

  async function refreshEvents() {
    const res = await api.get('/events/search');
    setEvents(res.data);
    setNowMs(Date.now());
  }

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  }

  function openEditModal(ev) {
    setEditingId(ev.id);
    setForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      event_date: toLocalDateTimeInput(ev.event_date),
      ticket_price: String(ev.ticket_price),
      seats_available: String(ev.seats_available),
      description: ev.description || '',
    });
    setFormError('');
    setFormOpen(true);
  }

  async function handleSaveEvent(e) {
    e.preventDefault();
    setFormError('');

    const price = Number(form.ticket_price);
    const seats = Number(form.seats_available);

    if (!Number.isFinite(price) || price < 0) {
      setFormError('Ticket price must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(seats) || seats < 0) {
      setFormError('Seats available must be a whole number (0 or more).');
      return;
    }
    const parsedDate = new Date(form.event_date);
    if (Number.isNaN(parsedDate.getTime())) {
      setFormError('Please select a valid date and time.');
      return;
    }

    const payload = {
      event_code: form.event_code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      event_date: parsedDate.toISOString(),
      ticket_price: price,
      seats_available: seats,
      description: form.description.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        showToast('success', `Updated "${payload.name}".`);
      } else {
        await api.post('/events', payload);
        showToast('success', `Created "${payload.name}".`);
      }
      setFormOpen(false);
      await refreshEvents();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not save event.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmAddSeats(e) {
    e.preventDefault();
    if (!seatsTarget) return;
    const count = Number(seatsToAdd);
    if (!Number.isInteger(count) || count < 1) {
      showToast('error', 'Seats to add must be a whole number of at least 1.');
      return;
    }
    setAddingSeats(true);
    try {
      await api.post(`/events/${seatsTarget.id}/add-seats`, { seats: count });
      showToast('success', `Added ${count} seat(s) to ${seatsTarget.name}.`);
      setSeatsTarget(null);
      setSeatsToAdd(25);
      await refreshEvents();
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to add seats.');
    } finally {
      setAddingSeats(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/events/${deleteTarget.id}`);
      showToast('success', `Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await refreshEvents();
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to delete event.');
    } finally {
      setDeleting(false);
    }
  }

  const kpis = useMemo(() => {
    const upcoming = events.filter((ev) => new Date(ev.event_date).getTime() > nowMs);
    const soldOut = upcoming.filter((ev) => ev.seats_available <= 0);
    const totalSeats = upcoming.reduce((sum, ev) => sum + Math.max(0, ev.seats_available), 0);
    return { total: events.length, upcoming: upcoming.length, soldOut: soldOut.length, totalSeats };
  }, [events, nowMs]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      const isPast = new Date(ev.event_date).getTime() <= nowMs;
      const isSoldOut = ev.seats_available <= 0;

      if (statusFilter === 'upcoming' && isPast) return false;
      if (statusFilter === 'past' && !isPast) return false;
      if (statusFilter === 'soldout' && !isSoldOut) return false;

      if (!q) return true;
      return (
        ev.name.toLowerCase().includes(q) ||
        ev.event_code.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, statusFilter, nowMs]);

  return (
    <div className="page-enter mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#C8331D]">
            Admin
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[#1C1917]">
            Manage events
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex self-start items-center gap-1.5 rounded-md bg-[#C8331D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#A52815] sm:self-auto"
        >
          <PlusIcon className="h-4 w-4" />
          New event
        </button>
      </div>

      {/* Single bordered ledger strip */}
      <div className="mb-7 grid grid-cols-2 divide-x divide-y divide-[#E5E0D7] overflow-hidden rounded-xl border border-[#E5E0D7] bg-white sm:grid-cols-4 sm:divide-y-0">
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Total events
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1C1917]">
            {kpis.total}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Upcoming
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1C1917]">
            {kpis.upcoming}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Open seats
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#166534]">
            {kpis.totalSeats}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Sold out
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#C8331D]">
            {kpis.soldOut}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by code, name, or venue..."
            className="w-full rounded-md border border-[#D6CFC2] bg-white py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          {[
            { id: 'all', label: 'All' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'soldout', label: 'Sold out' },
            { id: 'past', label: 'Past' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`border-b-2 pb-1 font-medium transition ${
                statusFilter === tab.id
                  ? 'border-[#C8331D] text-[#1C1917]'
                  : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clean editorial table */}
      <div className="overflow-hidden rounded-xl border border-[#E5E0D7] bg-white">
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="skeleton h-12 w-full rounded" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-[#57534E]">
            No events match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E0D7] bg-[#FAF8F5] font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {filteredEvents.map((ev) => {
                  const meta = getCategoryMeta(ev.category);
                  const isPast = new Date(ev.event_date).getTime() <= nowMs;
                  const isSoldOut = ev.seats_available <= 0;

                  return (
                    <tr key={ev.id} className="transition hover:bg-[#FAF8F5]/70">
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[#57534E]">
                        {ev.event_code}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={getEventImage(ev)}
                            alt={ev.name}
                            className="h-11 w-16 shrink-0 rounded-lg object-cover ring-1 ring-[#E5E0D7]"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#1C1917]">{ev.name}</p>
                            <p className="truncate text-xs text-[#78716C]">{ev.venue}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#44403C]">
                        <p>{formatEventDate(ev.event_date)}</p>
                        <p className="text-[#78716C]">{formatEventTime(ev.event_date)}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#1C1917]">
                        {formatCurrency(ev.ticket_price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-[#1C1917]">
                        {ev.seats_available}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        {isPast ? (
                          <span className="font-mono text-[10px] uppercase text-[#78716C]">
                            Past
                          </span>
                        ) : isSoldOut ? (
                          <span className="font-mono text-[10px] font-semibold uppercase text-[#C8331D]">
                            Sold out
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] font-semibold uppercase text-[#166534]">
                            On sale
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSeatsTarget(ev);
                              setSeatsToAdd(25);
                            }}
                            className="font-medium text-[#166534] underline underline-offset-2 hover:text-[#14532D]"
                          >
                            +Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(ev)}
                            className="font-medium text-[#1C1917] underline underline-offset-2 hover:text-[#C8331D]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            className="font-medium text-[#8C2D19] underline underline-offset-2 hover:text-[#C8331D]"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editingId ? 'Edit event' : 'New event'}
        subtitle={editingId ? 'Update event details below.' : 'Add an event to the listings.'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-md border border-[#EBD0C7] bg-[#FBF0EC] px-3 py-2 text-xs text-[#8C2D19]">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44403C]">
                Event code
              </label>
              <input
                name="event_code"
                required
                value={form.event_code}
                onChange={(e) => setForm({ ...form, event_code: e.target.value })}
                placeholder="CON-2027-01"
                className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 font-mono text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44403C]">
                Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44403C]">
              Event name
            </label>
            <input
              name="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Acoustic Evening at the Courtyard"
              className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44403C]">
              Venue &amp; city
            </label>
            <input
              name="venue"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Shilpakala Vedika, Hyderabad"
              className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3 md:col-span-1">
              <label className="mb-1 block text-xs font-semibold text-[#44403C]">
                Date &amp; time
              </label>
              <input
                name="event_date"
                type="datetime-local"
                required
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-2.5 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44403C]">
                Price (₹)
              </label>
              <input
                name="ticket_price"
                type="number"
                min="0"
                step="any"
                required
                value={form.ticket_price}
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
                placeholder="999"
                className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44403C]">
                Seats
              </label>
              <input
                name="seats_available"
                type="number"
                min="0"
                step="1"
                required
                value={form.seats_available}
                onChange={(e) => setForm({ ...form, seats_available: e.target.value })}
                placeholder="100"
                className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44403C]">
              Description <span className="font-normal text-[#78716C]">(optional)</span>
            </label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short summary for the event listing..."
              className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#E5E0D7] pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => setFormOpen(false)}
              className="rounded-md border border-[#D6CFC2] px-4 py-2 text-xs font-semibold text-[#44403C] hover:border-[#1C1917]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#C8331D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A52815] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add seats modal */}
      <Modal
        isOpen={Boolean(seatsTarget)}
        onClose={() => !addingSeats && setSeatsTarget(null)}
        title="Add seats"
        subtitle={seatsTarget ? seatsTarget.name : ''}
        maxWidth="max-w-xs"
      >
        {seatsTarget && (
          <form onSubmit={handleConfirmAddSeats} className="space-y-4">
            <p className="rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-4 py-3 text-center text-sm text-[#57534E]">
              {seatsTarget.seats_available} seats →{' '}
              <strong className="text-[#166534]">
                {seatsTarget.seats_available + (Number(seatsToAdd) > 0 ? Number(seatsToAdd) : 0)} seats
              </strong>
            </p>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44403C]">
                Seats to add
              </label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-center font-mono text-base font-semibold text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              />
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[10, 25, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSeatsToAdd(preset)}
                    className={`rounded border py-1 font-mono text-[11px] transition ${
                      Number(seatsToAdd) === preset
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#D6CFC2] bg-white text-[#57534E] hover:border-[#1C1917]'
                    }`}
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={addingSeats}
                onClick={() => setSeatsTarget(null)}
                className="rounded-md border border-[#D6CFC2] px-4 py-2 text-xs font-semibold text-[#44403C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addingSeats}
                className="rounded-md bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-60"
              >
                {addingSeats ? 'Adding...' : 'Add seats'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete event?"
        maxWidth="max-w-sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-md border border-[#EBD0C7] bg-[#FBF0EC] p-3.5 text-sm text-[#8C2D19]">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Delete <strong>{deleteTarget.name}</strong> ({deleteTarget.event_code})? Any bookings tied to this event will also be removed.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-[#D6CFC2] px-4 py-2 text-xs font-semibold text-[#44403C]"
              >
                Keep
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-md bg-[#C8331D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A52815] disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete event'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
