
import { ChangeDetectionStrategy, Component, input, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MediaListItem } from '../../../models/media.model';
import { lucide } from 'lucide';

@Component({
  selector: 'app-media-card',
  templateUrl: './media-card.component.html',
  styleUrls: ['./media-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule],
})
export class MediaCardComponent implements AfterViewInit {
  item = input.required<MediaListItem>();
  
  ngAfterViewInit() {
    lucide.createIcons();
  }
}
