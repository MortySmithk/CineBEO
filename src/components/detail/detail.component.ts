
import { ChangeDetectionStrategy, Component, inject, signal, computed, effect, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TmdbService } from '../../services/tmdb.service';
import { Media, Season, Episode, SeasonDetails } from '../../models/media.model';
import { HistoryService } from '../../services/history.service';
import { lucide } from 'lucide';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class DetailComponent implements AfterViewInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tmdbService = inject(TmdbService);
  private sanitizer = inject(DomSanitizer);
  private historyService = inject(HistoryService);

  media = signal<Media | null>(null);
  isLoading = signal(true);
  
  mediaId = signal('');
  mediaType = signal<'movie' | 'series'>('movie');

  activeServer = signal<1 | 2>(1);
  
  // For series
  selectedSeason = signal<Season | null>(null);
  selectedEpisode = signal<Episode | null>(null);
  seasonDetails = signal<SeasonDetails | null>(null);

  episodeTitle = computed(() => {
    if (this.mediaType() === 'movie' || !this.selectedSeason() || !this.selectedEpisode()) {
      return '';
    }
    return `T${this.selectedSeason()?.season_number} E${this.selectedEpisode()?.episode_number}: ${this.selectedEpisode()?.name}`;
  });

  playerUrl = computed<SafeResourceUrl>(() => {
    const serverBase = this.activeServer() === 1 ? 'https://superflixapi.shop' : 'https://embed.embedplayer.online';
    let url = '';

    if (this.mediaType() === 'movie') {
      url = `${serverBase}/filme/${this.mediaId()}`;
    } else {
      if (this.selectedSeason() && this.selectedEpisode()) {
        url = `${serverBase}/serie/${this.mediaId()}/${this.selectedSeason()?.season_number}/${this.selectedEpisode()?.episode_number}`;
      }
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });
  
  constructor() {
    this.route.paramMap.subscribe(params => {
      this.isLoading.set(true);
      const id = params.get('id');
      const type = params.get('type') as 'movie' | 'series';
      const seasonNum = params.get('season');
      const episodeNum = params.get('episode');

      if (id && type) {
        this.mediaId.set(id);
        this.mediaType.set(type);
        this.loadMediaDetails(id, type, seasonNum, episodeNum);
      }
    });

    effect(() => {
        if(this.mediaType() === 'series' && this.media() && this.selectedSeason() && this.selectedEpisode()) {
            this.saveToHistory();
        }
    });
  }
  
  ngAfterViewInit() {
    lucide.createIcons();
  }

  loadMediaDetails(id: string, type: 'movie' | 'series', seasonNum?: string | null, episodeNum?: string | null) {
    this.tmdbService.getDetails(type, id).subscribe(data => {
      this.media.set(data);
      if (type === 'series' && data.seasons && data.seasons.length > 0) {
        const validSeasons = data.seasons.filter(s => s.season_number > 0 && s.episode_count > 0);
        const seasonToSelect = seasonNum ? validSeasons.find(s => s.season_number === +seasonNum) : validSeasons[0];
        if (seasonToSelect) {
            this.selectSeason(seasonToSelect, episodeNum ? +episodeNum : 1);
        }
      }
      this.isLoading.set(false);
    });
  }
  
  selectServer(server: 1 | 2) {
    this.activeServer.set(server);
  }

  selectSeason(season: Season, episodeToSelect: number = 1) {
    this.selectedSeason.set(season);
    this.seasonDetails.set(null); // Clear old episodes
    this.tmdbService.getSeasonDetails(this.mediaId(), season.season_number).subscribe(details => {
        this.seasonDetails.set(details);
        const episode = details.episodes.find(ep => ep.episode_number === episodeToSelect) || details.episodes[0];
        if(episode) {
            this.selectEpisode(episode);
        }
    });
  }
  
  selectEpisode(episode: Episode) {
    this.selectedEpisode.set(episode);
    this.router.navigate(['/media', this.mediaType(), this.mediaId(), this.selectedSeason()?.season_number, episode.episode_number], { replaceUrl: true });
  }

  private saveToHistory() {
      const mediaData = this.media();
      if (!mediaData) return;
      this.historyService.saveToHistory({
          id: mediaData.id,
          type: this.mediaType(),
          title: mediaData.title || (mediaData as any).name,
          poster: `https://image.tmdb.org/t/p/w342${mediaData.poster_path}`,
          year: (mediaData.release_date || mediaData.first_air_date || '').substring(0, 4),
          synopsis: mediaData.overview,
          background: `https://image.tmdb.org/t/p/original${mediaData.backdrop_path}`,
          season: this.selectedSeason()?.season_number,
          episode: this.selectedEpisode()?.episode_number
      });
  }
}
