import concertSunburn from '../assets/events/concert-sunburn.jpg';
import concertIndie from '../assets/events/concert-indie.jpg';
import conferenceAuditorium from '../assets/events/conference-design.jpg';
import conferenceGallery from '../assets/events/conference-ai.jpg';
import sportsCricket from '../assets/events/sports-cricket-night.jpg';
import sportsMarathon from '../assets/events/sports-marathon.jpg';
import theatreDrama from '../assets/events/theatre-drama.jpg';
import theatreComedy from '../assets/events/theatre-comedy.jpg';
import authHero from '../assets/events/auth-hero.jpg';

const EVENT_CODE_MEDIA = {
  'CON-2027-SUN': concertSunburn,
  'CON-2027-INDIE': concertIndie,
  'CONF-2027-AI': conferenceAuditorium,
  'CONF-2027-DES': conferenceGallery,
  'SPT-2027-DERBY': sportsCricket,
  'SPT-2027-RUN': sportsMarathon,
  'THT-2027-ECHO': theatreDrama,
  'THT-2027-IMPROV': theatreComedy,
};

const CATEGORY_FALLBACK = {
  concert: concertSunburn,
  conference: conferenceAuditorium,
  sports: sportsCricket,
  theatre: theatreDrama,
};

export const AUTH_HERO_IMAGE = authHero;

export function getEventImage(event) {
  if (!event) return concertSunburn;
  const code = String(event.event_code || '').toUpperCase();
  if (EVENT_CODE_MEDIA[code]) return EVENT_CODE_MEDIA[code];

  const category = String(event.category || '').toLowerCase();
  return CATEGORY_FALLBACK[category] || authHero;
}
