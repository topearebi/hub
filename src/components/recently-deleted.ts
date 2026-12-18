/**
 * Hub "Recently deleted" (G-40, DESIGN.md §9.1)
 * ---------------------------------------------
 * Lists soft-deleted profiles (with item counts) and individually deleted
 * bookmarks, tasks and notes still inside the 30-day recovery window. Each row
 * offers Restore and Delete now (permanent, confirmed). Backed by the store's
 * `deletedProfiles` / `deletedItems` getters and the cascade semantics in
 * SCHEMAS.md §5.4.
 *
 * Built on the shared `Dialog` primitive and the XSS-safe `el()` helper.
 */

import { btn, clearChildren, el, iconBtn, ICON_CLOSE } from '../utils/dom';
import { confirmDialog, Dialog } from '../utils/dialog';
import { t, tp } from '../utils/i18n';
import { showToast } from './toast';
import { TOMBSTONE_GRACE_MS } from '../core/store';
import type { DeletedItems, DeletedProfileEntry } from '../core/store';

const DAY_MS = 86_400_000;

/** Whole days elapsed since `at` (never negative). Pure and unit-tested. */
export function daysSince(at: number, now: number = Date.now()): number {
  return Math.max(0, Math.floor((now - at) / DAY_MS));
}

/** Whole days remaining before a tombstone is culled. Pure and unit-tested. */
export function daysRemaining(at: number, now: number = Date.now()): number {
  return Math.max(0, Math.ceil((at + TOMBSTONE_GRACE_MS - now) / DAY_MS));
}

export interface RecentlyDeletedStore {
  readonly deletedProfiles: DeletedProfileEntry[];
  readonly deletedItems: DeletedItems;
  restoreProfile(id: string): Promise<void>;
  permanentlyDeleteProfile(id: string): Promise<void>;
  restoreBookmark(id: string): Promise<void>;
  restoreTask(id: string): Promise<void>;
  restoreNote(id: string): Promise<void>;
  permanentlyDeleteItem(storeName: 'bookmarks' | 'tasks' | 'notes', id: string): Promise<void>;
}

export interface RecentlyDeletedCallbacks {
  onClose: () => void;
  /** Invoked after any restore/permanent delete so the host can re-render. */
  onChanged: () => void;
}

let recentlyDeletedSeq = 0;

export class RecentlyDeleted {
  readonly element: HTMLElement;

  private readonly dialog: Dialog;
  private readonly titleId: string;
  private readonly bodyEl: HTMLElement;

  constructor(
    private readonly store: RecentlyDeletedStore,
    private readonly callbacks: RecentlyDeletedCallbacks,
  ) {
    recentlyDeletedSeq += 1;
    this.titleId = `dlg-title-rd-${recentlyDeletedSeq}`;
    this.dialog = new Dialog({
      labelledBy: this.titleId,
      onRequestClose: () => this.close(),
    });

    const title = el('h2', {
      className: 'modal__title',
      attrs: { id: this.titleId },
      text: t('recentlyDeleted.heading'),
    });
    const closeButton = iconBtn(
      ICON_CLOSE,
      t('common.close'),
      () => this.close(),
      'icon-button modal__close',
    );
    const header = el('header', { className: 'modal__header', children: [title, closeButton] });
    this.bodyEl = el('div', { className: 'modal__body' });

    this.dialog.content.appendChild(header);
    this.dialog.content.appendChild(this.bodyEl);
    this.element = this.dialog.overlay;
  }

  open(): void {
    this.render();
    this.dialog.open();
  }

  close(): void {
    this.dialog.close();
    this.callbacks.onClose();
  }

  isOpen(): boolean {
    return this.dialog.isOpen();
  }

  destroy(): void {
    this.dialog.destroy();
  }

  /* ---------------------------------------------------------------- */
  /* Rendering                                                        */
  /* ---------------------------------------------------------------- */

  private render(): void {
    clearChildren(this.bodyEl);
    const profiles = this.store.deletedProfiles;
    const items = this.store.deletedItems;
    const hasItems = items.bookmarks.length > 0 || items.tasks.length > 0 || items.notes.length > 0;

    if (profiles.length === 0 && !hasItems) {
      this.bodyEl.appendChild(
        el('p', {
          className: 'empty-state',
          text: t('recentlyDeleted.empty'),
        }),
      );
      return;
    }

    if (profiles.length > 0) {
      this.bodyEl.appendChild(
        this.section(
          t('recentlyDeleted.profiles'),
          profiles.map((p) => this.profileRow(p)),
        ),
      );
    }

    const itemRows: HTMLElement[] = [
      ...items.bookmarks.map((b) =>
        this.itemRow('bookmarks', b.id, b.title, t('recentlyDeleted.kind.link'), b.updated_at),
      ),
      ...items.tasks.map((task) =>
        this.itemRow('tasks', task.id, task.title, t('recentlyDeleted.kind.task'), task.updated_at),
      ),
      ...items.notes.map((n) =>
        this.itemRow('notes', n.id, n.title, t('recentlyDeleted.kind.note'), n.updated_at),
      ),
    ];
    if (itemRows.length > 0) {
      this.bodyEl.appendChild(this.section(t('recentlyDeleted.items'), itemRows));
    }
  }

  private section(title: string, rows: HTMLElement[]): HTMLElement {
    return el('section', {
      className: 'settings-section',
      children: [el('h3', { className: 'settings-section__title', text: title }), ...rows],
    });
  }

  private profileRow(entry: DeletedProfileEntry): HTMLElement {
    const { profile, counts } = entry;
    const summary = t('recentlyDeleted.summary', {
      links: tp('recentlyDeleted.linkCount', counts.bookmarks),
      tasks: tp('recentlyDeleted.taskCount', counts.tasks),
      notes: tp('recentlyDeleted.noteCount', counts.notes),
    });

    const info = el('div', {
      className: 'recently-deleted__info',
      children: [
        el('span', { className: 'recently-deleted__name', text: profile.name }),
        el('span', { className: 'recently-deleted__meta', text: summary }),
        el('span', {
          className: 'recently-deleted__meta',
          text: t('recentlyDeleted.deletedAgo', {
            days: daysSince(profile.updated_at),
            remaining: daysRemaining(profile.updated_at),
          }),
        }),
      ],
    });

    const actions = el('div', {
      className: 'recently-deleted__actions',
      children: [
        btn(t('common.restore'), {
          onClick: () => {
            void this.store.restoreProfile(profile.id).then(() => {
              this.afterChange();
              showToast(t('recentlyDeleted.restored'), { variant: 'success' });
            });
          },
        }),
        btn(t('recentlyDeleted.deleteNow'), {
          className: 'button--danger',
          onClick: () => {
            void this.confirmPermanent(
              t('recentlyDeleted.confirmProfile', { name: profile.name, summary }),
              () => this.store.permanentlyDeleteProfile(profile.id),
            );
          },
        }),
      ],
    });

    return el('div', { className: 'recently-deleted__row', children: [info, actions] });
  }

  private itemRow(
    storeName: 'bookmarks' | 'tasks' | 'notes',
    id: string,
    title: string,
    kind: string,
    updatedAt: number,
  ): HTMLElement {
    const info = el('div', {
      className: 'recently-deleted__info',
      children: [
        el('span', { className: 'recently-deleted__name', text: title || t('common.untitled') }),
        el('span', {
          className: 'recently-deleted__meta',
          text: t('recentlyDeleted.itemMeta', {
            kind,
            days: daysSince(updatedAt),
            remaining: daysRemaining(updatedAt),
          }),
        }),
      ],
    });

    const actions = el('div', {
      className: 'recently-deleted__actions',
      children: [
        btn(t('common.restore'), {
          onClick: () => {
            void this.restoreItem(storeName, id).then(() => {
              this.afterChange();
              showToast(t('recentlyDeleted.restored'), { variant: 'success' });
            });
          },
        }),
        btn(t('recentlyDeleted.deleteNow'), {
          className: 'button--danger',
          onClick: () => {
            void this.confirmPermanent(
              t('recentlyDeleted.confirmItem', { name: title || t('common.untitled') }),
              () => this.store.permanentlyDeleteItem(storeName, id),
            );
          },
        }),
      ],
    });

    return el('div', { className: 'recently-deleted__row', children: [info, actions] });
  }

  private restoreItem(storeName: 'bookmarks' | 'tasks' | 'notes', id: string): Promise<void> {
    return storeName === 'bookmarks'
      ? this.store.restoreBookmark(id)
      : storeName === 'tasks'
        ? this.store.restoreTask(id)
        : this.store.restoreNote(id);
  }

  private async confirmPermanent(message: string, action: () => Promise<void>): Promise<void> {
    const confirmed = await confirmDialog({
      title: t('recentlyDeleted.confirmEnd'),
      message,
      confirmLabel: t('recentlyDeleted.deleteNow'),
      danger: true,
      nested: true,
    });
    if (!confirmed) {
      return;
    }
    await action();
    showToast(t('recentlyDeleted.ended'), { variant: 'info' });
    this.afterChange();
  }

  private afterChange(): void {
    this.render();
    this.callbacks.onChanged();
  }
}
