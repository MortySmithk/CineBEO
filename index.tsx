
import '@angular/compiler';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { AppComponent } from './src/app.component';
import { HomeComponent } from './src/components/home/home.component';
import { DetailComponent } from './src/components/detail/detail.component';
import { CatalogComponent } from './src/components/catalog/catalog.component';
import { GenreComponent } from './src/components/genre/genre.component';
import { SearchComponent } from './src/components/search/search.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(),
    provideRouter([
      { path: '', component: HomeComponent },
      { path: 'filmes', component: CatalogComponent, data: { type: 'movie', title: 'Todos os Filmes' } },
      { path: 'series', component: CatalogComponent, data: { type: 'tv', title: 'Todas as Séries' } },
      { path: 'animacoes', component: CatalogComponent, data: { type: 'movie', title: 'Animações', genreId: 16 } },
      { path: 'novelas', component: CatalogComponent, data: { type: 'tv', title: 'Novelas', genreId: 10766 } },
      { path: 'media/:type/:id', component: DetailComponent },
      { path: 'media/:type/:id/:season/:episode', component: DetailComponent },
      { path: 'genre/:id/:name', component: GenreComponent },
      { path: 'pesquisar', component: SearchComponent },
      { path: '**', redirectTo: '' }
    ], withHashLocation())
  ]
}).catch(err => console.error(err));
