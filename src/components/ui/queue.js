// The queue: `entries` in playing order, `index` of the current one.
// Entries the listener added by hand carry `added` and always play before the rest of a list.

export const emptyQueue = { entries: [], index: -1, shuffle: false };

let nextKey = 0;
const entry = (song, added = false) => ({ ...song, added, key: (nextKey += 1) });

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function queueReducer(state, action) {
  const { entries, index, shuffle } = state;
  const upcoming = entries.slice(index + 1);

  switch (action.type) {
    /** Play a list. `at` picks the first song; without it, shuffle may start anywhere. */
    case 'start': {
      const kept = upcoming.filter((e) => e.added);
      const mix = action.shuffle ?? shuffle;
      const list = action.songs.map((song) => entry(song));
      if (!mix) {
        const at = action.at ?? 0;
        return { shuffle: mix, index: at, entries: [...list.slice(0, at + 1), ...kept, ...list.slice(at + 1)] };
      }
      const order = action.at === undefined ? shuffled(list) : [list[action.at], ...shuffled(list.filter((_, i) => i !== action.at))];
      return { shuffle: mix, index: 0, entries: [order[0], ...kept, ...order.slice(1)] };
    }
    case 'add': {
      const added = entry(action.song, true);
      if (index < 0) return { ...state, entries: [added], index: 0 };
      const waiting = upcoming.findLastIndex((e) => e.added) + 1;
      return { ...state, entries: entries.toSpliced(index + 1 + waiting, 0, added) };
    }
    case 'go':
      return entries[action.index] ? { ...state, index: action.index } : state;
    case 'remove': {
      const at = entries.findIndex((e) => e.key === action.key);
      return at > index ? { ...state, entries: entries.toSpliced(at, 1) } : state;
    }
    case 'clear':
      return { ...state, entries: entries.slice(0, index + 1) };
    case 'shuffle': {
      const added = upcoming.filter((e) => e.added);
      const rest = upcoming.filter((e) => !e.added);
      const order = shuffle ? rest.sort((a, b) => a.key - b.key) : shuffled(rest);
      return { ...state, shuffle: !shuffle, entries: [...entries.slice(0, index + 1), ...added, ...order] };
    }
    case 'close':
      return { ...emptyQueue, shuffle };
    default:
      return state;
  }
}
