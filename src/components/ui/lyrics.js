// Lyrics come from LRCLIB (https://lrclib.net), a public database, when a listener
// asks for them. Nothing is stored in this project.
const API = 'https://lrclib.net/api/search';
const cache = new Map();

const cleanTitle = (title) => title.replace(/\s*[([](feat|with)[^)\]]*[)\]]/gi, '').trim();

/** "[01:02.34] words" becomes { time: 62.34, text: "words" }, sorted by time. */
export function parseSynced(source) {
  const lines = [];
  for (const row of source.split('\n')) {
    const text = row.replace(/\[[^\]]*\]/g, '').trim();
    for (const [, minutes, seconds] of row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)) {
      lines.push({ time: Number(minutes) * 60 + Number(seconds), text });
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

async function request(url) {
  const attempt = async () => {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Lyrics lookup failed (${response.status})`);
    return response.json();
  };
  try {
    return await attempt();
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return attempt();
  }
}

/**
 * Finds the best match for a song. `seconds` is the length Spotify reports, used to
 * pick the right version. Resolves to { duration, synced, plain } or null.
 */
export function findLyrics({ title, artist, seconds }) {
  const key = `${artist}|${title}|${Math.round(seconds)}`;
  if (!cache.has(key)) {
    const query = new URLSearchParams({ track_name: cleanTitle(title), artist_name: artist.split(',')[0] });
    const result = request(`${API}?${query}`).then((matches) => {
      const usable = matches.filter((m) => m.syncedLyrics || m.plainLyrics);
      const distance = (m) => Math.abs(m.duration - seconds);
      // A version within three seconds shares the same timing; past that, sync drifts.
      const score = (m) => (m.syncedLyrics ? 0 : 1000) + (distance(m) <= 3 ? 0 : distance(m));
      const best = usable.sort((a, b) => score(a) - score(b))[0];
      if (!best) return null;
      return {
        duration: best.duration,
        synced: best.syncedLyrics ? parseSynced(best.syncedLyrics) : [],
        plain: (best.plainLyrics ?? '').split('\n'),
      };
    });
    cache.set(key, result);
    result.catch(() => cache.delete(key));
  }
  return cache.get(key);
}
