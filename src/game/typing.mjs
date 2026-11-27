export function createSession(text) {
  return { text, accepted: 0, input: '', progress: 0, errors: 0, wrong: false, startedAt: null, result: null };
}

export function updateSession(session, input, now) {
  const { text, accepted, result } = session;
  if (!text || result) return session;

  const startedAt = session.startedAt ?? (input ? now : null);
  let matched = 0;
  while (matched < input.length && input[matched] === text[accepted + matched]) matched++;

  const progress = accepted + matched;
  const wrong = matched !== input.length;
  const errors = session.errors + Number(wrong && !session.wrong);
  // Пробел завершает слово. Последнее слово завершается без пробела.
  const boundary = input.slice(0, matched).lastIndexOf(' ') + 1;
  const next = { text, accepted: accepted + boundary, input: input.slice(boundary),
    progress, errors, wrong, startedAt, result: null };

  if (!wrong && progress === text.length) {
    const elapsed = Math.max(0, now - startedAt);
    next.result = {
      speed: elapsed ? Math.round(text.length * 60000 / elapsed) : 0,
      accuracy: Math.max(0, Math.round((text.length - errors) / text.length * 100)),
      time: Math.round(elapsed / 1000)
    };
  }
  return next;
}

export function generateText(mode, random = Math.random) {
  if (mode.modeCreate === 'withWords' && typeof mode.textBase === 'string') {
    const words = mode.textBase.trim().split(/\s+/).filter(Boolean);
    if (words.length) return finish(Array.from({ length: 40 }, () =>
      words[Math.floor(random() * words.length)]).join(' '));
  } else if (mode.modeCreate === 'wholeText' && Array.isArray(mode.textBase)) {
    const options = mode.textBase.filter(text => typeof text === 'string' && text.trim());
    if (options.length) return finish(options[Math.floor(random() * options.length)]);
  }
  return '';
}

function finish(text) {
  const normalized = text.trim().replace(/\s+/g, ' ');
  return normalized.endsWith('.') ? normalized : normalized + '.';
}
