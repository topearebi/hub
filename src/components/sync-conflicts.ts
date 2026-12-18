import { getSyncMetadata, getAll } from '../core/db';
import { refreshConflictLocal, resolveSyncConflict } from '../core/sync-conflicts';
import { canonical } from '../core/sync-merge';
import type { SyncConflict } from '../core/sync-merge';
import type { AppConfig, HubStoragePayload } from '../types/schemas';
import { targetKey, toGitHubConfig } from '../core/sync';
import { Dialog } from '../utils/dialog';
import { btn, el, iconBtn, ICON_CLOSE } from '../utils/dom';
import { t } from '../utils/i18n';
import { showToast } from './toast';

interface ConflictStore {
  readonly appConfig: AppConfig;
  getPayload(): HubStoragePayload;
  applyPayload(payload: HubStoragePayload, before?: HubStoragePayload): Promise<void>;
}

const DISPLAY_FIELDS = [
  'title',
  'name',
  'url',
  'content',
  'description',
  'completed',
  'is_deleted',
] as const;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function conflictItemLabel(conflict: SyncConflict): string {
  const local = asRecord(conflict.local);
  const remote = asRecord(conflict.remote);
  for (const key of ['title', 'name', 'url']) {
    const v = local[key] ?? remote[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return conflict.id;
}

function formatUpdated(record: Record<string, unknown>): string {
  const raw = record['updated_at'];
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return '';
  return t('sync.updatedAt', { time: new Date(raw).toLocaleString() });
}

function renderReadableFields(
  current: Record<string, unknown>,
  other: Record<string, unknown>,
): HTMLElement {
  const list = el('dl', { className: 'sync-conflict__fields' });
  for (const key of DISPLAY_FIELDS) {
    const val = current[key];
    const otherVal = other[key];
    if (val === undefined && otherVal === undefined) continue;
    if (key === 'is_deleted' && !val && !otherVal) continue;
    const changed = canonical(val) !== canonical(otherVal);
    const display =
      key === 'is_deleted'
        ? val
          ? t('sync.deletedFlag')
          : '—'
        : typeof val === 'boolean'
          ? String(val)
          : typeof val === 'string' && val.trim()
            ? val
            : '—';
    const row = el('div', {
      className: changed
        ? 'sync-conflict__field sync-conflict__field--changed'
        : 'sync-conflict__field',
      children: [
        el('dt', { className: 'sync-conflict__field-key', text: key }),
        el('dd', { className: 'sync-conflict__field-val', text: display }),
      ],
    });
    list.appendChild(row);
  }
  return list;
}

/** All conflict versions remain local until a user explicitly chooses one. */
export async function openConflictInbox(
  store: ConflictStore,
  onResolved: () => void,
): Promise<void> {
  const target = targetKey(toGitHubConfig(store.appConfig, ''));
  let conflicts: SyncConflict[] = [];
  const dialog = new Dialog({
    label: t('sync.review'),
    onRequestClose: () => dialog.destroy(),
    sheet: true,
  });
  const body = el('div', { className: 'modal__body', attrs: { tabindex: '-1' } });
  dialog.content.append(
    el('div', {
      className: 'modal__header',
      children: [
        el('h2', { text: t('sync.review'), className: 'modal__title' }),
        iconBtn(ICON_CLOSE, t('common.close'), () => dialog.destroy(), 'icon-button modal__close'),
      ],
    }),
    body,
  );
  const render = async (): Promise<void> => {
    const metadata = await getSyncMetadata();
    conflicts = metadata?.targets?.[target]?.conflicts ?? [];
    body.replaceChildren(
      el('p', { text: conflicts.length ? t('sync.conflictHelp') : t('sync.noConflicts') }),
    );
    for (const saved of conflicts) {
      const conflict = await refreshConflictLocal(target, saved);
      if (!conflict) continue;
      const panel = el('section', { className: 'sync-conflict' });
      panel.append(
        el('h3', {
          text: `${t(`sync.collection.${conflict.collection}`)} · ${conflictItemLabel(conflict)}`,
        }),
      );
      const choose = async (choice: 'local' | 'remote'): Promise<void> => {
        const buttons = panel.querySelectorAll('button');
        buttons.forEach((button) => {
          button.disabled = true;
        });
        try {
          const before = store.getPayload();
          if (
            canonical(before[conflict.collection].find((item) => item.id === conflict.id)) !==
            canonical(conflict.local)
          )
            throw new Error('changed');
          await resolveSyncConflict(target, conflict, choice);
          const records = await getAll<SyncConflict['local']>(conflict.collection);
          const selected = records.find((item) => item.id === conflict.id)!;
          const incoming = {
            ...before,
            [conflict.collection]: [
              ...before[conflict.collection].filter((item) => item.id !== conflict.id),
              selected,
            ],
          };
          await store.applyPayload(incoming, before);
          await render();
          body.focus();
          if (!conflicts.length) onResolved();
        } catch {
          showToast(t('sync.changedConflict'), { variant: 'error' });
        } finally {
          buttons.forEach((button) => {
            button.disabled = false;
          });
        }
      };

      const localRec = asRecord(conflict.local);
      const remoteRec = asRecord(conflict.remote);
      const sidesGrid = el('div', { className: 'sync-conflict__grid' });
      for (const side of ['local', 'remote'] as const) {
        const current = side === 'local' ? localRec : remoteRec;
        const other = side === 'local' ? remoteRec : localRec;
        const updatedText = formatUpdated(current);
        const card = el('div', {
          className: 'sync-conflict__card',
          attrs: { role: 'region', 'aria-label': t(`sync.${side}`) },
          children: [
            el('div', {
              className: 'sync-conflict__card-head',
              children: [
                el('h4', { text: t(`sync.${side}`) }),
                ...(updatedText
                  ? [el('span', { className: 'sync-conflict__time', text: updatedText })]
                  : []),
              ],
            }),
            renderReadableFields(current, other),
            btn(t(`sync.choose.${side}`), {
              className: 'button--primary',
              onClick: () => void choose(side),
            }),
          ],
        });
        sidesGrid.appendChild(card);
      }

      const rawDetails = el('details', {
        className: 'sync-conflict__raw',
        children: [
          el('summary', { text: t('sync.viewRawJson') }),
          el('pre', {
            className: 'sync-conflict__version',
            text: JSON.stringify({ local: conflict.local, remote: conflict.remote }, null, 2),
            attrs: { tabindex: '0' },
          }),
        ],
      });

      panel.append(
        sidesGrid,
        rawDetails,
        btn(t('sync.exportConflict'), {
          onClick: () => {
            const url = URL.createObjectURL(
              new Blob([JSON.stringify(conflict, null, 2)], { type: 'application/json' }),
            );
            const link = el('a', { attrs: { href: url, download: 'hub-conflict.json' } });
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          },
        }),
      );
      body.appendChild(panel);
    }
  };
  await render();
  dialog.open();
}
