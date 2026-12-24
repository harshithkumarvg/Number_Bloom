import { Component, inject } from '@angular/core';
import { AdsService } from '../../../core/services/ads.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-banner-ad-slot',
  standalone: true,
  template: `
    <div
      class="banner-slot"
      [class.dev-preview]="!ads.isNativeAds() && !isProduction"
      aria-label="Advertisement area"
    >
      @if (!ads.isNativeAds() && !isProduction) {
        <span class="banner-preview-label">AdMob Adaptive Banner Slot (Test Mode)</span>
      }
    </div>
  `,
  styles: [
    `
      .banner-slot {
        width: 100%;
        min-height: calc(56px + env(safe-area-inset-bottom));
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        padding-bottom: env(safe-area-inset-bottom);
      }

      .banner-slot.dev-preview {
        background: rgba(185, 173, 158, 0.22);
        border-top: 1px dashed rgba(137, 129, 116, 0.35);
      }

      .banner-preview-label {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        color: var(--nb-text-secondary);
      }
    `,
  ],
})
export class BannerAdSlotComponent {
  readonly ads = inject(AdsService);
  readonly isProduction = environment.production;
}
