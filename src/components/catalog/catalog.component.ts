
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TmdbService } from '../../services/tmdb.service';
import { MediaListItem } from '../../models/media.model';
import { MediaCardComponent } from '../shared/media-card/media-card.component';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MediaCardComponent],
})
export class CatalogComponent {
  private route = inject(ActivatedRoute);
  private tmdbService = inject(TmdbService);

  items = signal<MediaListItem[]>([]);
  title = signal('');
  isLoading = signal(true);

  constructor() {
    this.route.data.subscribe(data => {
      this.isLoading.set(true);
      this.title.set(data['title']);
      const type = data['type'] as 'movie' | 'tv';
      const genreId = data['genreId'];

      this.tmdbService.getDiscover(type, genreId).subscribe(items => {
        this.items.set(items);
        this.isLoading.set(false);
      });
    });
  }
}
