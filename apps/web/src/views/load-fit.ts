/**
 * Opens a fit by its id for the result and the "Je gooit als" page: at once when this page made it,
 * else from the server with the board while it loads. A link that no longer works, or a phone that
 * is offline, gets a clear page with a way on instead of an empty screen.
 */
import { h } from '../h';
import { t } from '../i18n';
import { getFit, type FitResult } from '../api';
import { render } from '../router';
import { showWhileLoading } from './waiting';

export async function loadFit(root: HTMLElement, id: string): Promise<FitResult | null> {
  const done = showWhileLoading(root);
  try {
    return await getFit(id);
  } catch (e) {
    const gone = (e as { status?: number }).status === 404;
    const again = h('button', { class: 'btn', type: 'button' }, t('error.retry'));
    again.addEventListener('click', () => void render());
    root.replaceChildren(
      h(
        'section',
        { class: 'stack' },
        h('h1', null, t(gone ? 'r.gone.title' : 'error.title')),
        h('p', { class: 'lead' }, t(gone ? 'r.gone.sub' : 'error.offline')),
        h(
          'div',
          { class: 'actions' },
          gone ? h('a', { class: 'btn', href: '#/scan' }, t('land.cta')) : again,
        ),
      ),
    );
    return null;
  } finally {
    done();
  }
}
