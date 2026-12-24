import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TileBoardComponent } from './tile-board.component';

describe('TileBoardComponent', () => {
  it('renders 16 background cells and all provided tiles', async () => {
    await TestBed.configureTestingModule({
      imports: [TileBoardComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TileBoardComponent);
    fixture.componentRef.setInput('tiles', [
      { id: 1, value: 2, row: 0, col: 0, isNew: true },
      { id: 2, value: 16, row: 2, col: 3, isMerged: true },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.empty-cell').length).toBe(16);
    const tileFaces = el.querySelectorAll('.tile-face');
    expect(tileFaces.length).toBe(2);
    expect(tileFaces[0].textContent?.trim()).toBe('2');
    expect(tileFaces[1].textContent?.trim()).toBe('16');
    expect(tileFaces[0].classList.contains('tile-2')).toBe(true);
    expect(tileFaces[1].classList.contains('tile-16')).toBe(true);
    expect(tileFaces[1].classList.contains('is-merged')).toBe(true);
  });
});
