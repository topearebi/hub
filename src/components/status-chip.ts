/**
 * Hub Status Chip (G-44, DESIGN.md §6.9)
 * --------------------------------------
 * A single header chip that replaces the colour-only sync dot. It always shows
 * an icon **and** text so the state is never carried by colour alone:
 *   - "Saved on this device" (local-only, no sync configured)
 *   - "Syncing…"
 *   - "Synced 2 min ago"
 *   - "Offline — changes saved locally"
 *   - "Sync failed — Retry"
 *
 * It is a `role="status"` region (polite) that announces state changes but never
 * repeats unchanged state, and a button that opens sync details / retries.
 */

import { el, svg, ICON_CHECK as ICON_LOCAL, ICON_SYNC } from '../utils/dom';
import { formatRelativeTime, t } from '../utils/i18n';

const ICON_OFFLINE = 'M1 1l22 22M16.7 11.7A11 11 0 0 0 5 5M8.5 8.5A6 6 0 0 0 5 12M12 20h.01';
const ICON_ERROR =
  'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z';

export type StatusChipState =
  'local' | 'pending' | 'conflict' | 'syncing' | 'synced' | 'offline' | 'error';

export interface StatusChipOptions {
  /** Epoch ms of the last successful sync (for the "Synced N ago" label). */
  syncedAt?: number;
  /** Number of changes queued for the next sync. */
  pending?: number;
  /** Current time override (tests). */
  now?: number;
}

/** Human-readable relative time, e.g. "2 min ago". Pure and unit-tested. */
export function relativeTime(from: number, now: number = Date.now()): string {
  return formatRelativeTime(from, now);
}

/** Compute the chip's visible label for a state. Pure and unit-tested. */
export function statusChipLabel(state: StatusChipState, options: StatusChipOptions = {}): string {
  switch (state) {
    case 'pending':
      return t('sync.pending');
    case 'conflict':
      return t('sync.conflicts');
    case 'syncing':
      return t('status.syncing');
    case 'synced': {
      const base = options.syncedAt
        ? t('status.syncedAgo', { time: relativeTime(options.syncedAt, options.now) })
        : t('status.synced');
      return options.pending && options.pending > 0
        ? t('status.waiting', { base, count: options.pending })
        : base;
    }
    case 'offline':
      return t('status.offline');
    case 'error':
      return t('status.error');
    case 'local':
    default:
      return t('status.local');
  }
}

export interface StatusChipCallbacks {
  /** Invoked when the chip is activated (open sync details / retry). */
  onActivate: () => void;
}

export class StatusChip {
  readonly element: HTMLButtonElement;

  private readonly icon: HTMLElement;
  private readonly label: HTMLElement;
  private state: StatusChipState = 'local';
  private lastLabel = '';

  constructor(private readonly callbacks: StatusChipCallbacks) {
    this.icon = el('span', { className: 'status-chip__icon' });
    this.label = el('span', {
      className: 'status-chip__label',
      attrs: { role: 'status', 'aria-live': 'polite' },
    });
    this.element = el('button', {
      className: 'status-chip',
      attrs: {
        type: 'button',
        'data-state': 'local',
      },
      children: [this.icon, this.label],
    });
    this.element.addEventListener('click', () => this.callbacks.onActivate());
    this.render('local', {});
  }

  /** Update the chip. Unchanged states are not re-announced (DESIGN.md §6.9). */
  setState(state: StatusChipState, options: StatusChipOptions = {}): void {
    this.render(state, options);
  }

  getState(): StatusChipState {
    return this.state;
  }

  private render(state: StatusChipState, options: StatusChipOptions): void {
    this.state = state;
    const label = statusChipLabel(state, options);
    this.element.setAttribute('data-state', state);
    this.element.setAttribute('aria-label', t('status.aria', { label }));

    // Only touch the live region when the text actually changes, so assistive
    // tech is not spammed with identical announcements.
    if (label !== this.lastLabel) {
      this.label.textContent = label;
      this.lastLabel = label;
    }

    this.icon.replaceChildren(svg(this.iconFor(state), { size: 16 }));
  }

  private iconFor(state: StatusChipState): string {
    switch (state) {
      case 'syncing':
      case 'synced':
        return ICON_SYNC;
      case 'offline':
        return ICON_OFFLINE;
      case 'error':
      case 'conflict':
        return ICON_ERROR;
      case 'pending':
        return ICON_SYNC;
      case 'local':
      default:
        return ICON_LOCAL;
    }
  }
}
