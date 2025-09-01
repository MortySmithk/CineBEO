
import { ChangeDetectionStrategy, Component, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { lucide } from 'lucide';
import { TmdbService } from './services/tmdb.service';
import { Genre } from './models/media.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule],
})
export class AppComponent implements AfterViewInit {
  tmdbService = inject(TmdbService);
  router = inject(Router);
  genres = this.tmdbService.genres;
  showGenreDropdown = signal(false);

  ngAfterViewInit() {
    lucide.createIcons();
  }

  isRouteActive(route: string): boolean {
    return this.router.isActive(route, true);
  }
  
  toggleGenres() {
    this.showGenreDropdown.set(!this.showGenreDropdown());
  }
}
