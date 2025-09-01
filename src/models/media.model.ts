export interface Media {
  id: number;
  title: string;
  poster_path: string;
  backdrop_path: string;
  overview: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  // fix: Add popularity, which is returned by the API and used for sorting.
  popularity: number;
  media_type?: 'movie' | 'tv';
  genres?: Genre[];
  seasons?: Season[];
}

export interface MediaListItem {
  id: number;
  title: string;
  poster: string;
  background: string;
  synopsis: string;
  year: string;
  type: 'movie' | 'series';
  resumeLink?: string;
}

export interface TmdbResponse {
  page: number;
  results: Media[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Season {
  air_date: string;
  episode_count: number;
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  season_number: number;
}

export interface Episode {
    id: number;
    name: string;
    overview: string;
    episode_number: number;
    still_path: string;
}

export interface SeasonDetails extends Season {
    episodes: Episode[];
}