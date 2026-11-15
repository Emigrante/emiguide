import heroBackdrop from '../assets/images/hero_cinema_backdrop_1794759466829.jpg';
import posterNordlys from '../assets/images/poster_nordlys_1794759466041.jpg';
import posterFjordShadow from '../assets/images/poster_fjord_shadow_1794759468013.jpg';
import posterSolarisOrbit from '../assets/images/poster_solaris_orbit_1794759467111.jpg';
import posterMidnightHarbor from '../assets/images/poster_midnight_harbor_1794759467860.jpg';
import posterObsidianCrown from '../assets/images/poster_obsidian_crown_1794759468204.jpg';
import posterArcticSignal from '../assets/images/poster_arctic_signal_1794759468857.jpg';

const ARTWORK_BY_KEY: Record<string, string> = {
  hero_cinema_backdrop: heroBackdrop,
  poster_nordlys: posterNordlys,
  poster_fjord_shadow: posterFjordShadow,
  poster_solaris_orbit: posterSolarisOrbit,
  poster_midnight_harbor: posterMidnightHarbor,
  poster_obsidian_crown: posterObsidianCrown,
  poster_arctic_signal: posterArcticSignal,
};

export function resolvePosterSrc(posterKey: string, posterUrl?: string): string {
  if (posterUrl && posterUrl.trim() !== '') return posterUrl;
  return ARTWORK_BY_KEY[posterKey] || posterNordlys;
}

export function resolveBackdropSrc(backdropKey?: string, posterKey?: string): string {
  if (backdropKey && ARTWORK_BY_KEY[backdropKey]) return ARTWORK_BY_KEY[backdropKey];
  if (posterKey && ARTWORK_BY_KEY[posterKey]) return ARTWORK_BY_KEY[posterKey];
  return heroBackdrop;
}
