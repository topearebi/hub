/**
 * Hub System Header
 * -----------------
 * Edge-to-edge header with two clusters (DESIGN.md §6.1):
 *   - Left: Hub app logo (functions as Home navigation) and the status chip.
 *   - Right: drawer toggles and the active-profile control.
 *
 * The profile control opens the profile popover (wired by `main.ts`).
 */

import { el, hubLogoSvg, iconBtn, ICON_NOTES, ICON_TASKS } from '../utils/dom';
import { t } from '../utils/i18n';
import { initialOf, safeCssUrl } from '../utils/text';
import { StatusChip } from './status-chip';
import type { StatusChipState } from './status-chip';
import type { ProfileItem } from '../types/schemas';
import type { SyncStatus } from '../core/sync';

export interface HeaderCallbacks {
  onToggleTasks: () => void;
  onToggleNotes: () => void;
  onOpenProfile: (anchor: HTMLElement) => void;
  /** Open sync details / retry (status chip activation). */
  onOpenSync: () => void;
  /** Return to the launchpad (Home affordance). */
  onHome: () => void;
  /** Cycle to the next visual theme pack. */
  onCycleVisualTheme?: () => void;
  /** Toggle between light and dark color modes. */
  onToggleColorMode?: () => void;
}

export class Header {
  readonly element: HTMLElement;
  readonly statusChip: StatusChip;

  private readonly tasksToggle: HTMLButtonElement;
  private readonly notesToggle: HTMLButtonElement;
  private readonly themeButton: HTMLButtonElement | null;
  private readonly modeButton: HTMLButtonElement | null;
  private readonly homeButton: HTMLButtonElement;
  private readonly avatar: HTMLElement;
  private readonly profileName: HTMLElement;
  private readonly profileButton: HTMLButtonElement;

  constructor(private readonly callbacks: HeaderCallbacks) {
    // A single icon + text status chip replaces the colour-only dot (G-44).
    this.statusChip = new StatusChip({ onActivate: () => this.callbacks.onOpenSync() });

    this.tasksToggle = iconBtn(
      ICON_TASKS,
      t('header.toggleTasks'),
      () => this.callbacks.onToggleTasks(),
      'icon-button drawer-toggle',
    );
    this.tasksToggle.setAttribute('aria-expanded', 'false');

    this.notesToggle = iconBtn(
      ICON_NOTES,
      t('header.toggleScratchpad'),
      () => this.callbacks.onToggleNotes(),
      'icon-button drawer-toggle',
    );
    this.notesToggle.setAttribute('aria-expanded', 'false');

    // App logo Home affordance (DESIGN.md §3, §6.1). Functions as home navigation.
    this.homeButton = el('button', {
      className: 'icon-button header-home',
      attrs: {
        type: 'button',
        'aria-label': t('header.home'),
        title: t('header.home'),
      },
      children: [hubLogoSvg({ size: 28, withBackground: true, className: 'header-home__logo' })],
    });
    this.homeButton.addEventListener('click', () => this.callbacks.onHome());

    this.avatar = el('span', { className: 'profile-button__avatar' });
    this.profileName = el('span', { className: 'profile-button__name', text: t('common.profile') });
    this.profileButton = el('button', {
      className: 'profile-button',
      attrs: { type: 'button', 'aria-label': t('header.profileMenu'), 'aria-haspopup': 'menu' },
      children: [this.avatar, this.profileName],
    });
    this.profileButton.addEventListener('click', () =>
      this.callbacks.onOpenProfile(this.profileButton),
    );

    this.themeButton = this.callbacks.onCycleVisualTheme
      ? el('button', {
          className: 'theme-switch-button',
          attrs: {
            type: 'button',
            'aria-label': t('header.switchVisualTheme'),
            title: t('header.switchVisualTheme'),
          },
          text: t('header.theme'),
        })
      : null;
    if (this.themeButton) {
      this.themeButton.addEventListener('click', () => this.callbacks.onCycleVisualTheme?.());
    }

    this.modeButton = this.callbacks.onToggleColorMode
      ? el('button', {
          className: 'theme-switch-button',
          attrs: {
            type: 'button',
            'aria-label': t('header.switchColorMode'),
            title: t('header.switchColorMode'),
          },
          text: t('header.modeLight'),
        })
      : null;
    if (this.modeButton) {
      this.modeButton.addEventListener('click', () => this.callbacks.onToggleColorMode?.());
    }

    const left = el('div', {
      className: 'system-header__left',
      children: [this.homeButton, this.statusChip.element],
    });
    const rightChildren: HTMLElement[] = [];
    if (this.themeButton) rightChildren.push(this.themeButton);
    if (this.modeButton) rightChildren.push(this.modeButton);
    rightChildren.push(this.tasksToggle, this.notesToggle, this.profileButton);
    const right = el('div', {
      className: 'system-header__right',
      children: rightChildren,
    });

    this.element = el('header', { className: 'system-header', children: [left, right] });
  }

  /** Update the status chip from a sync status (icon + text cue — G-44). */
  setSyncStatus(status: SyncStatus): void {
    const map: Record<SyncStatus, StatusChipState> = {
      idle: 'local',
      pending: 'pending',
      conflict: 'conflict',
      syncing: 'syncing',
      synced: 'synced',
      error: 'error',
    };
    this.statusChip.setState(map[status] ?? 'local');
  }

  /** Set the chip directly (e.g. the offline state, which sync does not emit). */
  setStatusState(state: StatusChipState, options?: { syncedAt?: number; pending?: number }): void {
    this.statusChip.setState(state, options);
  }

  /** Update the visual theme switcher button label. */
  setVisualThemeLabel(label: string): void {
    if (!this.themeButton) return;
    this.themeButton.textContent = label;
    const status = t('header.visualThemeStatus', { name: label });
    this.themeButton.setAttribute('aria-label', status);
    this.themeButton.title = status;
  }

  /** Update the color mode toggle button label. */
  setColorModeLabel(mode: 'light' | 'dark'): void {
    if (!this.modeButton) return;
    const label = mode === 'dark' ? t('header.modeDark') : t('header.modeLight');
    this.modeButton.textContent = label;
    this.modeButton.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
    const status = t('header.colorModeStatus', { mode: label });
    this.modeButton.setAttribute('aria-label', status);
    this.modeButton.title = status;
  }

  /** Show or hide the color mode toggle button (hidden for single-mode themes). */
  setColorModeVisible(visible: boolean): void {
    if (!this.modeButton) return;
    this.modeButton.hidden = !visible;
  }

  /** Reflect a drawer's open state on its toggle (G-31). */
  setDrawerExpanded(key: 'tasks' | 'notes', expanded: boolean): void {
    const toggle = key === 'tasks' ? this.tasksToggle : this.notesToggle;
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  /**
   * Apply the Window Controls Overlay graceful-narrowing state (DESIGN.md
   * §3.1). Each flag, when false, collapses the corresponding element to its
   * icon-only form so the drag region keeps ≥ 48px of free width.
   */
  setWcoNarrowing(narrowing: {
    profileName: boolean;
    statusText: boolean;
    homeLabel: boolean;
  }): void {
    this.element.classList.toggle('is-wco-narrow-profile', !narrowing.profileName);
    this.element.classList.toggle('is-wco-narrow-status', !narrowing.statusText);
    this.element.classList.toggle('is-wco-narrow-home', !narrowing.homeLabel);
  }

  /** Reflect the active profile in the profile control. */
  renderProfile(profile: ProfileItem | null): void {
    this.profileName.textContent = profile?.name?.trim() || t('common.profile');

    // Validate/escape the avatar before interpolating it into a `url("…")`
    // token so a crafted value can never break out of the CSS string (G-55).
    const avatarUrl = profile?.avatar ? safeCssUrl(profile.avatar) : '';

    if (avatarUrl) {
      this.avatar.textContent = '';
      this.avatar.style.backgroundImage = `url("${avatarUrl}")`;
      this.avatar.classList.add('profile-button__avatar--image');
    } else {
      this.avatar.style.backgroundImage = '';
      this.avatar.classList.remove('profile-button__avatar--image');
      this.avatar.textContent = initialOf(profile?.name, 'H');
    }
  }
}
