import { Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <div class="brand-wrap" [class.compact]="compact()">
      <img
        src="assets/images/logo.svg"
        alt="Number Bloom Logo"
        class="brand-emblem"
        [class.pulse]="animated()"
      />
      @if (showText()) {
        <div class="brand-text">
          <h1 class="brand-title">Number Bloom</h1>
          @if (subtitle()) {
            <p class="brand-subtitle">{{ subtitle() }}</p>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .brand-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        text-align: center;
      }

      .brand-wrap.compact {
        flex-direction: row;
        gap: 10px;
        text-align: left;
      }

      .brand-emblem {
        width: 76px;
        height: 76px;
        border-radius: 22px;
        box-shadow: var(--nb-shadow-purple);
      }

      .brand-wrap.compact .brand-emblem {
        width: 44px;
        height: 44px;
        border-radius: 13px;
      }

      .brand-emblem.pulse {
        animation: nbLogoFloat 2.4s ease-in-out infinite;
      }

      .brand-title {
        margin: 0;
        font-size: 1.85rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--nb-text);
      }

      .brand-wrap.compact .brand-title {
        font-size: 1.25rem;
      }

      .brand-subtitle {
        margin: 2px 0 0;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--nb-text-secondary);
      }

      @keyframes nbLogoFloat {
        0%,
        100% {
          transform: translateY(0) scale(1);
        }
        50% {
          transform: translateY(-4px) scale(1.03);
        }
      }
    `,
  ],
})
export class BrandLogoComponent {
  readonly compact = input<boolean>(false);
  readonly showText = input<boolean>(true);
  readonly animated = input<boolean>(false);
  readonly subtitle = input<string>('');
}
