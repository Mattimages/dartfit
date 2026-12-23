/** One sentence as a picture with nothing behind it; `show(text, end)`. */
window.show = async (text, end) => {
  await document.fonts.load('700 68px Geist');
  const root = document.getElementById('root');
  root.className = end ? 'in end' : 'in';
  const p = document.createElement('p');
  if (end) {
    const s = document.createElement('span');
    s.textContent = text;
    p.append(s);
    const url = document.createElement('div');
    url.className = 'url';
    url.textContent = 'findyourdarts.com';
    root.replaceChildren(p, url);
  } else {
    text.split('\n').forEach((line, i) => p.append(...(i ? [document.createElement('br')] : []), line));
    root.replaceChildren(p);
  }
};
window.ready = true;
