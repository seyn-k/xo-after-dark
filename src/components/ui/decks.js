// Two Spotify players, used like a DJ's two decks: one plays while the other loads the next song.
// Loading a song takes Spotify a second or more. Starting a loaded one takes a fraction of that.

const FIRST_LEAD = 350;
const MAX_LEAD = 700;
// A song with less than this left is allowed to finish while the next one starts.
const TAIL = 1500;
const GIVE_UP = 5000;

/**
 * `onPlayback` hears only the deck in use. `onSwitch` runs when the other deck takes over.
 * Each item needs a unique `key` and a `url`.
 */
export function createDecks({ api, mount, onPlayback, onSwitch }) {
  const decks = [];
  let active = 0;
  let lead = FIRST_LEAD;
  let single = false; // True where the browser will not start the second player by itself.
  let gone = false;
  const timers = new Set();

  const later = (run, ms) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  };

  function show() {
    decks.forEach((deck, i) => {
      deck.frame.inert = i !== active;
      deck.frame.style.opacity = i === active ? '1' : '0';
    });
  }

  function heard(deck, data) {
    deck.left = data.duration ? data.duration - data.position : Infinity;
    if (data.position > 0 && !data.isBuffering && !data.isPaused && !deck.sounding) {
      deck.sounding = true;
      if (deck.startedAt) lead = Math.min(Math.max(performance.now() - data.position - deck.startedAt, 0), MAX_LEAD);
    }
    if (deck === decks[active]) onPlayback(data);
  }

  function reset(deck, item) {
    Object.assign(deck, { item, ready: false, wanted: false, sounding: false, startedAt: 0, left: Infinity });
  }

  function build(index, item) {
    const frame = document.createElement('div');
    frame.style.gridArea = '1 / 1';
    // Spotify replaces the element it is given.
    const host = frame.appendChild(document.createElement('div'));
    mount.append(frame);
    const deck = { frame, controller: null };
    decks[index] = deck;
    reset(deck, item);
    show();
    api.createController(host, { url: item.url, width: '100%', height: 80 }, (controller) => {
      if (gone) return controller.destroy();
      let url = item.url;
      deck.controller = controller;
      controller.addListener('ready', () => {
        // The song may have changed while the player was being built.
        if (deck.item.url !== url) {
          url = deck.item.url;
          return controller.loadEntity(url);
        }
        deck.ready = true;
        if (deck.wanted) controller.play();
        deck.wanted = false;
      });
      controller.addListener('playback_update', ({ data }) => heard(deck, data));
      deck.load = (next) => {
        url = next.url;
        controller.loadEntity(url);
      };
    });
  }

  function load(index, item, play) {
    const deck = decks[index];
    if (!deck) build(index, item);
    else {
      reset(deck, item);
      deck.load?.(item);
    }
    decks[index].wanted = play;
  }

  return {
    /** Plays an item, from the other deck if it is already loaded there. */
    play(item) {
      const current = decks[active];
      if (current?.item.key === item.key) return;
      const other = decks[1 - active];
      if (single || other?.item?.key !== item.key) return load(active, item, true);

      active = 1 - active;
      if (current.left > TAIL) current.controller?.pause();
      else later(() => current !== decks[active] && current.controller?.pause(), TAIL);
      if (other.ready) {
        other.startedAt = performance.now();
        other.controller.play();
      } else other.wanted = true;
      show();
      onSwitch();
      later(() => {
        if (other.sounding || other !== decks[active] || other.item.key !== item.key) return;
        // The browser did not let this player start. The first one has the listener's click, so go back to it.
        single = true;
        other.controller?.pause();
        active = 1 - active;
        load(active, item, true);
        show();
      }, GIVE_UP);
    },
    /** Loads the item that comes next, without playing it. */
    cue(item) {
      if (!single && decks[1 - active]?.item.key !== item.key) load(1 - active, item, false);
    },
    /** How early to start an item so that it sounds as the current one ends, or null if it is not loaded. */
    leadFor(key) {
      const other = decks[1 - active];
      return !single && other?.ready && other.item.key === key ? lead : null;
    },
    restart: () => decks[active].controller?.restart(),
    togglePlay: () => decks[active].controller?.togglePlay(),
    pause: () => decks[active].controller?.pause(),
    destroy() {
      gone = true;
      timers.forEach(clearTimeout);
      decks.forEach((deck) => {
        deck.controller?.destroy();
        deck.frame.remove();
      });
    },
  };
}
