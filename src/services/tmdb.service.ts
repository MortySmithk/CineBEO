
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, forkJoin, of } from 'rxjs';
import { Genre, Media, MediaListItem, SeasonDetails, TmdbResponse } from '../models/media.model';

@Injectable({ providedIn: 'root' })
export class TmdbService {
  private http = inject(HttpClient);
  private apiKey = '678cf2db5c3ab4a315d8ec632c493c7d';
  private baseUrl = 'https://api.themoviedb.org/3';
  private imgUrl = 'https://image.tmdb.org/t/p/w342';
  private imgOriginalUrl = 'https://image.tmdb.org/t/p/original';
  
  genres = signal<Genre[]>([]);

  constructor() {
    this.loadGenres().subscribe(genres => this.genres.set(genres));
  }

  private formatMedia(item: Media): MediaListItem {
    const type = item.media_type || (item.first_air_date ? 'tv' : 'movie');
    return {
        id: item.id,
        title: item.title || (item as any).name,
        poster: item.poster_path ? `${this.imgUrl}${item.poster_path}` : 'https://picsum.photos/342/513',
        background: item.backdrop_path ? `${this.imgOriginalUrl}${item.backdrop_path}` : '',
        synopsis: item.overview,
        year: (item.release_date || item.first_air_date || '').substring(0, 4),
        type: type === 'tv' ? 'series' : 'movie'
    };
  }

  getPopular(type: 'movie' | 'tv', limit = 10): Observable<MediaListItem[]> {
    return this.http.get<TmdbResponse>(`${this.baseUrl}/${type}/popular?api_key=${this.apiKey}&language=pt-BR`)
      .pipe(map(res => res.results.slice(0, limit).map(item => this.formatMedia(item))));
  }

  getDiscover(type: 'movie' | 'tv', genreId?: number): Observable<MediaListItem[]> {
      const genreQuery = genreId ? `&with_genres=${genreId}` : '';
      return this.http.get<TmdbResponse>(`${this.baseUrl}/discover/${type}?api_key=${this.apiKey}&language=pt-BR&sort_by=popularity.desc${genreQuery}`)
        .pipe(map(res => res.results.map(item => this.formatMedia(item))));
  }

  getDetails(type: 'movie' | 'series', id: string): Observable<Media> {
    const tmdbType = type === 'series' ? 'tv' : 'movie';
    return this.http.get<Media>(`${this.baseUrl}/${tmdbType}/${id}?api_key=${this.apiKey}&language=pt-BR`);
  }

  getSeasonDetails(tvId: string, seasonNumber: number): Observable<SeasonDetails> {
      return this.http.get<SeasonDetails>(`${this.baseUrl}/tv/${tvId}/season/${seasonNumber}?api_key=${this.apiKey}&language=pt-BR`);
  }
  
  private loadGenres(): Observable<Genre[]> {
    const movieGenres$ = this.http.get<{ genres: Genre[] }>(`${this.baseUrl}/genre/movie/list?api_key=${this.apiKey}&language=pt-BR`);
    const tvGenres$ = this.http.get<{ genres: Genre[] }>(`${this.baseUrl}/genre/tv/list?api_key=${this.apiKey}&language=pt-BR`);
    
    return forkJoin([movieGenres$, tvGenres$]).pipe(
      map(([movieGenres, tvGenres]) => {
        const allGenres = new Map<number, string>();
        movieGenres.genres.forEach(g => allGenres.set(g.id, g.name));
        tvGenres.genres.forEach(g => allGenres.set(g.id, g.name));
        return Array.from(allGenres.entries()).map(([id, name]) => ({ id, name }));
      })
    );
  }

  getMediaByGenre(genreId: string): Observable<MediaListItem[]> {
    const movie$ = this.http.get<TmdbResponse>(`${this.baseUrl}/discover/movie?api_key=${this.apiKey}&language=pt-BR&with_genres=${genreId}&sort_by=popularity.desc`);
    const tv$ = this.http.get<TmdbResponse>(`${this.baseUrl}/discover/tv?api_key=${this.apiKey}&language=pt-BR&with_genres=${genreId}&sort_by=popularity.desc`);

    return forkJoin([movie$, tv$]).pipe(
        map(([movieRes, tvRes]) => {
            const combined = [...movieRes.results, ...tvRes.results];
            return combined
                .sort((a,b) => b.popularity - a.popularity)
                .map(item => this.formatMedia(item));
        })
    );
  }

  search(query: string): Observable<MediaListItem[]> {
    return this.http.get<TmdbResponse>(`${this.baseUrl}/search/multi?api_key=${this.apiKey}&language=pt-BR&query=${encodeURIComponent(query)}`)
        .pipe(
            map(res => res.results
                .filter(item => (item.media_type === 'movie' || item.media_type === 'tv') && item.poster_path)
                .map(item => this.formatMedia(item))
            )
        );
  }
}
