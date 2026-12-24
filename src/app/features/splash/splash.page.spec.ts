import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { sparkles } from 'ionicons/icons';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GameService } from '../../core/services/game.service';
import { SplashPage } from './splash.page';

describe('SplashPage', () => {
  beforeEach(() => {
    addIcons({ sparkles });
  });

  it('renders the Number Bloom splash branding and staged loading indicator', async () => {
    await TestBed.configureTestingModule({
      imports: [SplashPage],
      providers: [
        provideRouter([]),
        provideIonicAngular(),
        {
          provide: GameService,
          useValue: { init: vi.fn().mockResolvedValue(undefined) },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(SplashPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.splash-title')?.textContent).toContain('Number Bloom');
    expect(el.querySelector('[role="progressbar"]')).toBeTruthy();
    expect(el.querySelector('.stage-percent')?.textContent).toContain('%');

    fixture.destroy();
  });
});
