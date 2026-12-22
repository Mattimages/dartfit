/*
 * The missing-page text in the visitor's language: the folder they asked for (/nl/…) comes first, then
 * the language they chose, then the browser's, as in pre.js. It only sets the page's language; the
 * stylesheet shows the text that goes with it. Loaded in the head, so nothing is drawn before it ran.
 */
/* global location, localStorage */
(function () {
  try {
    var m = /^\/(nl|en|de)(\/|$)/.exec(location.pathname);
    var l = m ? m[1] : null;
    if (!l) {
      try {
        l = localStorage.getItem('df_lang');
      } catch {
        l = null;
      }
    }
    if (l !== 'nl' && l !== 'en' && l !== 'de') {
      var n = (navigator.language || '').toLowerCase();
      l = n.indexOf('nl') === 0 ? 'nl' : n.indexOf('de') === 0 ? 'de' : 'en';
    }
    document.documentElement.lang = l;
    var title = document.querySelector('title').getAttribute('data-' + l);
    if (title) document.title = title;
  } catch {
    /* English it is */
  }
})();
