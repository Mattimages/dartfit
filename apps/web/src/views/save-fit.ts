/**
 * "Sla je fit op": the pop-up after the fitting film, when the player taps "Bekijk jouw darts".
 * Email, a name for this fit and "stay signed in on this browser". Like "keep me posted" it
 * attaches the fit to a new address at once and mails a 24-hour confirm link that signs in; it
 * never signs anyone in by typing an address. The highlighted "mail me when an even better dart
 * comes out" box (owner, 19 Nov) turns on the new-dart alerts too; it starts unticked, because
 * consent to emails has to be an active choice (GDPR).
 */
import { h } from '../h';
import { t, type Key } from '../i18n';
import { DEMO, requestLogin } from '../api';
import { session, update } from '../store';
import { trackStep } from '../analytics';
import { closeDialog, shake, successMark } from '../motion';

const LOCAL = 'df_fits';

/** Fits saved on this browser ("stay signed in" ticked), newest first. */
export function localFits(): Array<{ id: string; name: string; at: number }> {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x) => x && typeof x.id === 'string') : [];
  } catch {
    return [];
  }
}

function rememberLocally(id: string, name: string) {
  try {
    const list = [{ id, name, at: Date.now() }, ...localFits().filter((x) => x.id !== id)].slice(0, 20);
    localStorage.setItem(LOCAL, JSON.stringify(list));
  } catch {
    /* storage blocked: the confirm mail still saves it */
  }
}

/** Opens the pop-up; `done` runs once, after saving or "Nu niet". */
export function saveFitPopup(fitId: string | null, done: () => void): void {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    closeDialog(dialog, () => {
      dialog.remove();
      done();
    });
  };
  const field = (id: string, label: string, input: HTMLElement) =>
    h('div', { class: 'save-field' }, h('label', { class: 'label', for: id }, label), input);
  const email = h('input', {
    type: 'email',
    id: 'save-email',
    name: 'email',
    autocomplete: 'email',
    inputmode: 'email',
    required: true,
    placeholder: t('r.alert.placeholder'),
  }) as HTMLInputElement;
  const name = h('input', {
    type: 'text',
    id: 'save-name',
    maxlength: 60,
    autocomplete: 'off',
    placeholder: t('save.name.ph'),
  }) as HTMLInputElement;
  const remember = h('input', { type: 'checkbox', id: 'save-remember', checked: true }) as HTMLInputElement;
  const alerts = h('input', { type: 'checkbox', id: 'save-alerts' }) as HTMLInputElement;
  const age = h('input', { type: 'checkbox', id: 'save-age' }) as HTMLInputElement;
  const msg = h('p', { class: 'alert-msg', role: 'status' });
  const go = h('button', { class: 'btn block', type: 'submit' }, t('save.go'));
  const later = h('button', { class: 'btn link', type: 'button' }, t('save.later'));
  later.addEventListener('click', () => {
    trackStep('/save/later');
    finish();
  });
  email.addEventListener('input', () => email.removeAttribute('aria-invalid'));
  const form = h(
    'form',
    { class: 'pop save-fit', novalidate: true },
    h('h2', { id: 'save-title' }, t('save.title')),
    h('p', null, t('save.sub')),
    field('save-email', t('save.email'), email),
    // The sign-up we want most: new darts that fit better, right under the email.
    h(
      'label',
      { class: 'check save-alerts', for: 'save-alerts' },
      alerts,
      h('span', null, h('b', null, t('save.alerts')), h('small', null, t('save.alerts.sub'))),
    ),
    field('save-name', t('save.name'), name),
    h('label', { class: 'check', for: 'save-remember' }, remember, h('span', null, t('save.remember'))),
    h('label', { class: 'check', for: 'save-age' }, age, h('span', null, t('r.alert.age'))),
    // Stays in view at the bottom of the pop-up: on a phone the form is taller than the screen, and
    // without "Nu niet" in sight it read as if an email address were the price of the result. What went
    // wrong is said here too, right above the button that was tapped.
    h('div', { class: 'pop-actions pop-stay' }, msg, later, go),
    // In its own tab: behind the pop-up it would look as if nothing happened.
    h(
      'p',
      { class: 'alert-fine' },
      h('a', { href: '#/privacy', target: '_blank', rel: 'noopener' }, t('signin.privacy')),
    ),
  );
  const dialog = h(
    'dialog',
    { class: 'pop-dialog', 'aria-labelledby': 'save-title', tabindex: -1, autofocus: true },
    form,
  ) as HTMLDialogElement;
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    finish();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.classList.remove('error');
    const fail = (key: Key, el: HTMLInputElement) => {
      msg.classList.add('error');
      msg.textContent = t(key);
      if (el.type === 'email') el.setAttribute('aria-invalid', 'true');
      const row = el.closest<HTMLElement>('.save-field, .check') ?? el;
      shake(row);
      // To the middle of the pop-up, clear of the buttons that stay at the bottom.
      el.focus({ preventScroll: true });
      row.scrollIntoView({ block: 'center' });
    };
    if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) return fail('r.alert.bad', email);
    if (!age.checked) return fail('r.alert.needage', age);
    const label = name.value.trim();
    go.setAttribute('disabled', '');
    try {
      const sent = DEMO
        ? null
        : await requestLogin({
            email: email.value.trim(),
            fitId: fitId ?? undefined,
            purpose: 'save',
            fitName: label || undefined,
            remember: remember.checked,
            alertsEmail: alerts.checked,
            feedbackEmail: false,
            confirmsAge16: true,
          });
      if (remember.checked && fitId) rememberLocally(fitId, label);
      // Without a mail server there is no confirm link to look for: say where the fit is instead.
      const noMail = sent?.mail === false;
      update({ noMail });
      // The "keep me posted" box at the end of the result then only says it's on.
      if (alerts.checked && !session().alertsSent) update({ alertsSent: true });
      trackStep('/save/done');
      const done: Key = !noMail
        ? alerts.checked
          ? 'save.check.alerts'
          : 'save.check'
        : !remember.checked
          ? 'save.done.link'
          : alerts.checked
            ? 'save.done.alerts'
            : 'save.done';
      msg.classList.add('ok');
      msg.replaceChildren(successMark(), h('span', null, t(done)));
      later.remove();
      setTimeout(finish, 2200);
    } catch {
      go.removeAttribute('disabled');
      fail('r.alert.error', email);
    }
  });

  document.body.append(dialog);
  dialog.showModal();
  // Focus the pop-up itself, not the email field: on phones that would pop up the keyboard
  // and cover the pop-up before anyone has read it.
  dialog.focus();
}
