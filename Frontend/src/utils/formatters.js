export const CATEGORY_META = {
  concert: {
    label: 'Concert',
    plural: 'Concerts',
    bg: '#3B1D2A',
    accent: '#E07A5F',
    badgeBg: 'bg-[#FBF0EC]',
    badgeText: 'text-[#8C2D19]',
    badgeBorder: 'border-[#EBD0C7]',
    rule: '#8C2D19',
  },
  conference: {
    label: 'Conference',
    plural: 'Conferences',
    bg: '#16383A',
    accent: '#D4A373',
    badgeBg: 'bg-[#EEF5F4]',
    badgeText: 'text-[#164E50]',
    badgeBorder: 'border-[#C9DCD9]',
    rule: '#164E50',
  },
  sports: {
    label: 'Sports',
    plural: 'Sports',
    bg: '#1B3A2D',
    accent: '#E9C46A',
    badgeBg: 'bg-[#EFF6F2]',
    badgeText: 'text-[#166534]',
    badgeBorder: 'border-[#CBE0D4]',
    rule: '#166534',
  },
  theatre: {
    label: 'Theatre',
    plural: 'Theatre',
    bg: '#4A2B18',
    accent: '#E8B87D',
    badgeBg: 'bg-[#FBF4EB]',
    badgeText: 'text-[#7C4410]',
    badgeBorder: 'border-[#E8D5BC]',
    rule: '#7C4410',
  },
};

export const CATEGORIES = Object.keys(CATEGORY_META);

export function getCategoryMeta(category) {
  const key = String(category || '').toLowerCase();
  return (
    CATEGORY_META[key] || {
      label: category || 'Event',
      plural: category || 'Events',
      bg: '#292524',
      accent: '#D6CFC2',
      badgeBg: 'bg-[#F5F2EC]',
      badgeText: 'text-[#44403C]',
      badgeBorder: 'border-[#E5E0D7]',
      rule: '#57534E',
    }
  );
}

export function formatCurrency(amount) {
  const value = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatEventDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatEventTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDateParts(isoString) {
  const date = new Date(isoString);
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: String(date.getDate()).padStart(2, '0'),
    year: date.getFullYear(),
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

export function formatDateTimeFull(isoString) {
  const normalized =
    typeof isoString === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(isoString)
      ? `${isoString.replace(' ', 'T')}Z`
      : isoString;
  return new Date(normalized).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function toLocalDateTimeInput(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}
