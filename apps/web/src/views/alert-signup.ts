import { h } from '../h';
import { t } from '../i18n';
import { DEMO, requestLogin, setOptins } from '../api';
import { session, update } from '../store';
import { shake, successMark } from '../motion';

/**
 * "Keep me posted" box (start of the fitting film, end of a result). Direct opt-in: the address
 * is subscribed at once, no confirmation link. An alert goes out only when a new dart becomes this
 * person's best match, with a one-click unsubscribe.
 */
export function alertSignup(
  /** The fit to keep with the address; a function when it still has to be saved. */
  fitId: string | undefined | (() => Promise<string | undefined>),
  opts: {
    saved: boolean;
    justConfirmed: boolean;
    /** At the start of the fitting film: a "Not now" button, and both ways call this to go on. */
    onDone?: () => void;
  },
) {
  const box = h('section', { class: 'alert-signup', 'aria-labelledby': 'alert-title' });
  const title = h('h2', { id: 'alert-title' }, t('r.alert.title'));
  const sub = h('p', null, t('r.alert.sub'));
  const msg = h('p', { class: 'alert-msg', role: 'status' });
  const finish = () => setTimeout(() => opts.onDone?.(), 1800);

  if (opts.justConfirmed) {
    box.classList.add('done');
    box.append(title, h('p', null, t('r.alert.confirmed')));
    return box;
  }

  // Signed up earlier this visit (at the start of the film): no second form.
  if (session().alertsSent && !opts.onDone) {
    box.classList.add('done');
    box.append(title, h('p', null, t(session().noMail ? 'r.alert.on' : 'r.alert.check')));
    return box;
  }

  // Already signed in: one tap, no email round trip.
  if (opts.saved) {
    const on = h('button', { class: 'btn block', type: 'button' }, t('r.alert.send'));
    on.addEventListener('click', async () => {
      on.setAttribute('disabled', '');
      try {
        await setOptins({ alertsEmail: true });
        box.classList.add('done');
        msg.replaceChildren(successMark(), h('span', null, t('r.alert.on')));
        on.remove();
      } catch {
        on.removeAttribute('disabled');
        msg.textContent = t('r.alert.error');
      }
    });
    box.append(title, sub, on, msg);
    return box;
  }

  const email = h('input', {
    type: 'email',
    id: 'alert-email',
    name: 'email',
    autocomplete: 'email',
    inputmode: 'email',
    required: true,
    placeholder: t('r.alert.placeholder'),
  }) as HTMLInputElement;
  const age = h('input', { type: 'checkbox', id: 'alert-age' }) as HTMLInputElement;
  const send = h('button', { class: 'btn', type: 'submit' }, t('r.alert.send'));
  const form = h(
    'form',
    { class: 'alert-form', novalidate: true },
    h('label', { class: 'sr-only', for: 'alert-email' }, t('r.alert.email')),
    h('div', { class: 'alert-row' }, email, send),
    h('label', { class: 'check', for: 'alert-age' }, age, h('span', null, t('r.alert.age'))),
    msg,
    h(
      'p',
      { class: 'alert-fine' },
      t('r.alert.fine'),
      ' ',
      h('a', { href: '#/privacy' }, t('signin.privacy')),
    ),
  );
  email.addEventListener('input', () => email.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.classList.remove('error');
    if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
      msg.classList.add('error');
      msg.textContent = t('r.alert.bad');
      email.setAttribute('aria-invalid', 'true');
      shake(email);
      email.focus();
      return;
    }
    if (!age.checked) {
      msg.classList.add('error');
      msg.textContent = t('r.alert.needage');
      shake(age.closest('.check') ?? age);
      age.focus();
      return;
    }
    if (DEMO) {
      msg.replaceChildren(successMark(), h('span', null, t('r.alert.check')));
      update({ alertsSent: true });
      finish();
      return;
    }
    send.setAttribute('disabled', '');
    try {
      const { mail } = await requestLogin({
        email: email.value.trim(),
        fitId: typeof fitId === 'function' ? await fitId() : fitId,
        purpose: 'alerts',
        alertsEmail: true,
        feedbackEmail: false,
        confirmsAge16: true,
      });
      const noMail = mail === false;
      box.classList.add('sent');
      msg.replaceChildren(successMark(), h('span', null, t(noMail ? 'r.alert.on' : 'r.alert.check')));
      update({ alertsSent: true, noMail });
      finish();
    } catch {
      send.removeAttribute('disabled');
      msg.classList.add('error');
      msg.textContent = t('r.alert.error');
    }
  });
  box.append(title, sub, form);
  if (opts.onDone) {
    const later = h('button', { class: 'btn link alert-later', type: 'button' }, t('r.alert.later'));
    later.addEventListener('click', () => opts.onDone?.());
    box.append(later);
  }
  return box;
}
