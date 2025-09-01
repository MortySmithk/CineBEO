
import { ChangeDetectionStrategy, Component, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../../services/tmdb.service';
import { MediaListItem } from '../../models/media.model';
import { MediaCardComponent } from '../shared/media-card/media-card.component';
import { lucide } from 'lucide';
import { Router } from '@angular/router';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MediaCardComponent],
})
export class SearchComponent implements AfterViewInit {
  private tmdbService = inject(TmdbService);
  private router = inject(Router);

  isLoading = signal(true);
  searchTerm = signal('');
  results = signal<MediaListItem[]>([]);
  resultsTitle = signal('Buscas Populares');

  keys = 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z 1 2 3 4 5 6 7 8 9 0'.split(' ');

  constructor() {
    this.loadPopular();
  }

  ngAfterViewInit() {
    lucide.createIcons();
  }

  loadPopular() {
    this.isLoading.set(true);
    this.tmdbService.getPopular('movie', 12).subscribe(items => {
      this.results.set(items);
      this.isLoading.set(false);
    });
  }

  handleKeyPress(key: string) {
    if (key === 'backspace') {
      this.searchTerm.update(val => val.slice(0, -1));
    } else if (key === 'space') {
      this.searchTerm.update(val => val + ' ');
    } else if (key === 'clear') {
      this.searchTerm.set('');
    } else {
      this.searchTerm.update(val => val + key);
    }
  }

  performSearch() {
    const query = this.searchTerm().trim();
    if (query.length < 2) {
      // Could show a notification here
      return;
    }
    this.isLoading.set(true);
    this.resultsTitle.set(`Resultados para "${query}"`);
    this.tmdbService.search(query).subscribe(items => {
      this.results.set(items);
      this.isLoading.set(false);
    });
  }
}
