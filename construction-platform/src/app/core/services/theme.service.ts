import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme';
  private isDarkTheme = new BehaviorSubject<boolean>(true);

  public isDarkTheme$: Observable<boolean> = this.isDarkTheme.asObservable();

  constructor() {
    this.loadTheme();
  }

  private loadTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY);

    const useDarkTheme = savedTheme ? savedTheme === 'dark' : true;

    this.setTheme(useDarkTheme);
  }

  toggleTheme(): void {
    this.setTheme(!this.isDarkTheme.value);
  }

  setTheme(isDark: boolean): void {
    this.isDarkTheme.next(isDark);

    if (isDark) {
      document.body.classList.add('dark-theme');
      localStorage.setItem(this.THEME_KEY, 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem(this.THEME_KEY, 'light');
    }
  }

  getCurrentTheme(): boolean {
    return this.isDarkTheme.value;
  }
}
