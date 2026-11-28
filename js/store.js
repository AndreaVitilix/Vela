// Progressi salvati solo nel browser di chi usa l'app (localStorage).
// Ogni lettura e scrittura è protetta: l'app funziona anche se lo storage non è disponibile.

const KEY = 'vela-pratica-v1';

function blank() {
  return { q: {}, parts: {}, sections: {}, quizzes: [], manovre: {} };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return { ...blank(), ...JSON.parse(raw) };
  } catch {
    return blank();
  }
}

let state = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage non disponibile: i progressi restano in memoria */
  }
}

export const store = {
  answer(id, ok) {
    const r = state.q[id] ?? { ok: 0, ko: 0 };
    if (ok) r.ok++; else r.ko++;
    r.last = ok ? 1 : 0;
    r.t = Date.now();
    state.q[id] = r;
    save();
  },
  q(id) {
    return state.q[id];
  },
  allQ() {
    return state.q;
  },
  seePart(id) {
    if (!state.parts[id]) {
      state.parts[id] = Date.now();
      save();
    }
  },
  partSeen(id) {
    return !!state.parts[id];
  },
  partsSeen() {
    return Object.keys(state.parts).length;
  },
  readSection(id) {
    if (!state.sections[id]) {
      state.sections[id] = Date.now();
      save();
    }
  },
  sectionRead(id) {
    return !!state.sections[id];
  },
  logQuiz(kind, score, total) {
    state.quizzes.push({ kind, score, total, t: Date.now() });
    if (state.quizzes.length > 200) state.quizzes.splice(0, state.quizzes.length - 200);
    save();
  },
  quizzes() {
    return state.quizzes;
  },
  doneManovra(id, ok) {
    const r = state.manovre[id] ?? { tries: 0, best: 0 };
    r.tries++;
    if (ok) r.best = 1;
    state.manovre[id] = r;
    save();
  },
  manovra(id) {
    return state.manovre[id];
  },
  reset() {
    state = blank();
    save();
  },
};
