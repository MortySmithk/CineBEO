
import { Injectable, signal } from '@angular/core';
import { MediaListItem } from '../models/media.model';

export interface WatchHistoryItem extends MediaListItem {
    season?: number;
    episode?: number;
}

@Injectable({ providedIn: 'root' })
export class HistoryService {
    private readonly STORAGE_KEY = 'watchHistory';
    history = signal<WatchHistoryItem[]>(this.loadHistory());

    private loadHistory(): WatchHistoryItem[] {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Error loading watch history from localStorage', e);
            return [];
        }
    }

    saveToHistory(media: WatchHistoryItem) {
        this.history.update(currentHistory => {
            let history = currentHistory.filter(item => item.id !== media.id);
            history.unshift(media);
            history = history.slice(0, 15);
            try {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
            } catch (e) {
                console.error('Error saving watch history to localStorage', e);
            }
            return history;
        });
    }
}
