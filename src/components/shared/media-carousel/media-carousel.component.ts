
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MediaListItem } from '../../../models/media.model';
import { MediaCardComponent } from '../media-card/media-card.component';

@Component({
  selector: 'app-media-carousel',
  templateUrl: './media-carousel.component.html',
  styleUrls: ['./media-carousel.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule, MediaCardComponent],
})
export class MediaCarouselComponent {
  items = input.required<MediaListItem[]>();
  title = input.required<string>();
  viewMoreLink = input<string>();
}
