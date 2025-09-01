
import { ChangeDetectionStrategy, Component, inject, signal, effect, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../../services/tmdb.service';
import { MediaListItem } from '../../models/media.model';
import { MediaCarouselComponent } from '../shared/media-carousel/media-carousel.component';
import { HeroCarouselComponent } from '../shared/hero-carousel/hero-carousel.component';
import { HistoryService, WatchHistoryItem } from '../../services/history.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MediaCarouselComponent, HeroCarouselComponent],
})
export class HomeComponent {
  private tmdbService = inject(TmdbService);
  private historyService = inject(HistoryService);

  heroItems = signal<MediaListItem[]>([]);
  popularMovies = signal<MediaListItem[]>([]);
  popularSeries = signal<MediaListItem[]>([]);
  continueWatchingItems = signal<WatchHistoryItem[]>([]);
  isLoading = signal(true);

  constructor() {
    this.loadContent();
    effect(() => {
        const history = this.historyService.history();
        this.continueWatchingItems.set(history.map(item => {
            if (item.type === 'series' && item.season && item.episode) {
                item.resumeLink = `/${item.season}/${item.episode}`;
            }
            return item;
        }));
    });
  }

  loadContent() {
    this.isLoading.set(true);
    this.tmdbService.getPopular('movie', 10).subscribe(movies => {
      this.popularMovies.set(movies);
      this.heroItems.set(movies.slice(0, 5).filter(m => m.background));
    });
    this.tmdbService.getPopular('tv', 10).subscribe(series => {
      this.popularSeries.set(series);
      this.isLoading.set(false);
    });
  }
}
