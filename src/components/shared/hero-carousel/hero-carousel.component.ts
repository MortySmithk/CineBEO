
import { ChangeDetectionStrategy, Component, input, AfterViewInit, OnDestroy, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MediaListItem } from '../../../models/media.model';
import { lucide } from 'lucide';
import Swiper from 'swiper';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

Swiper.use([Navigation, Pagination, Autoplay]);

@Component({
  selector: 'app-hero-carousel',
  templateUrl: './hero-carousel.component.html',
  styleUrls: ['./hero-carousel.component.css', '../../../../../node_modules/swiper/swiper-bundle.min.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule],
})
export class HeroCarouselComponent implements AfterViewInit, OnDestroy {
  items = input.required<MediaListItem[]>();
  private swiperInstance: Swiper | null = null;

  constructor(private el: ElementRef) {}

  ngAfterViewInit() {
    if (this.items().length > 0) {
      this.initSwiper();
      lucide.createIcons();
    }
  }

  private initSwiper() {
     this.swiperInstance = new Swiper(this.el.nativeElement.querySelector('.swiper'), {
        loop: true,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev'
        }
    });
  }

  ngOnDestroy() {
    this.swiperInstance?.destroy();
  }
}
