
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TmdbService } from '../../services/tmdb.service';
import { MediaListItem } from '../../models/media.model';
import { MediaCardComponent } from '../shared/media-card/media-card.component';
import { map } from 'rxjs';

@Component({
  selector: 'app-genre',
  templateUrl: '../catalog/catalog.component.html', // Reusing catalog template
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MediaCardComponent],
})
export class GenreComponent {
  private route = inject(ActivatedRoute);
  private tmdbService = inject(TmdbService);

  items = signal<MediaListItem[]>([]);
  title = signal('');
  isLoading = signal(true);

  constructor() {
    this.route.paramMap.subscribe(params => {
      this.isLoading.set(true);
      const id = params.get('id');
      const name = params.get('name');
      this.title.set(`Gênero: ${name?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`);

      if (id) {
        this.tmdbService.getMediaByGenre(id).subscribe(items => {
            this.items.set(items);
            this.isLoading.set(false);
        });
      }
    });
  }
}
