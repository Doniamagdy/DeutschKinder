import { useEffect, useMemo, useRef, useState } from "react";
import snowBackground from "../../../assets/christmas-winter-landscape-skating-rink-vector.jpg";

import snowmanImg from "../../../assets/snowman-white-background_1308-129746.png";
import hatImg from "../../../assets/mutze.png";
import mittensImg from "../../../assets/FREE-Blue-Mittens-Clipart-with-outline-WM.png";
import scarfImg from "../../../assets/istockphoto-2177484982-612x612.png";
import bootsImg from "../../../assets/istockphoto-1329376112-612x612.jpg";

const ITEMS = [
  { k: "muetze", de: "die Mütze", e: "🧢", img: hatImg, w: true, task: "Gib dem Schneemann die Mütze!" },
  { k: "schal", de: "der Schal", e: "🧣", img: scarfImg, w: true, task: "Gib dem Schneemann den Schal!" },
  { k: "hand", de: "die Handschuhe", e: "🧤", img: mittensImg, w: true, task: "Gib dem Schneemann die Handschuhe!" },
];

const QUIZ = [
  ["Im Winter ist es ___.", ["kalt", "heiß"], "kalt"],
  ["Es ___.", ["schneit", "brennt"], "schneit"],
  ["Der Schneemann ist aus ___.", ["Schnee", "Holz"], "Schnee"],
  ["Im Winter trage ich eine ___.", ["Mütze", "Sonnenbrille"], "Mütze"],
  ["Ich trage einen ___ um den Hals.", ["Schal", "Stiefel"], "Schal"],
  ["Es schneit. Das ist der ___.", ["Winter", "Sommer"], "Winter"],
];

const WINTER = ITEMS.filter((i) => i.w);
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

function speak(text) {
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  } catch {
    /* speech not supported */
  }
}

/* Image or emoji for a card (stretches to the card height) */
function ItemIcon({ item }) {
  if (item.img) {
    return (
      <img
        src={item.img}
        alt={item.de}
        className="min-h-0 w-full flex-1 object-contain"
        draggable="false"
      />
    );
  }
  return <span className="flex flex-1 items-center justify-center text-3xl sm:text-4xl">{item.e}</span>;
}

/* ---------- Positions of each clothing piece on the snowman (SVG coordinates) ---------- */
const VB = { x: -30, y: -140, w: 660, h: 830 };
const TARGETS = {
  muetze: [{ x: 190, y: -100, w: 200, h: 218 }],
  schal: [{ x: 135, y: 120, w: 320, h: 320 }],
  stiefel: [{ x: 125, y: 430, w: 340, h: 289 }],

  hand: [
    { x: -35, y: 200, w: 85, h: 119, crop: "0 190 500 700" },
    { x: 540, y: 90, w: 85, h: 119, crop: "505 130 500 700" },
  ],
};

/* ---------- The piece flies from the card to the snowman ---------- */
function Fly({ f, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const px = (b) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    const a = ref.current.animate([px(f.from), px(f.to)], {
      duration: 900,
      easing: "cubic-bezier(.4,0,.2,1)",
      fill: "forwards",
    });
    a.onfinish = () => onDone(f);
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { item, crop } = f;
  return (
    <div
      ref={ref}
      className="pointer-events-none fixed z-50 flex items-center justify-center"
      style={{ left: f.from.left, top: f.from.top, width: f.from.width, height: f.from.height }}
    >
      {item.img && crop ? (
        <svg viewBox={crop} className="h-full w-full">
          <image href={item.img} x="0" y="0" width="1000" height="1000" />
        </svg>
      ) : item.img ? (
        <img src={item.img} alt="" className="h-full w-full object-contain" draggable="false" />
      ) : (
        <span style={{ fontSize: Math.min(f.to.width, f.to.height) * 0.8, lineHeight: 1 }}>{item.e}</span>
      )}
    </div>
  );
}

/* ---------- Falling snow over the whole screen ---------- */
function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 110 }, () => ({
        left: Math.random() * 100,
        size: 4 + Math.random() * 9,
        dur: 7 + Math.random() * 9,
        delay: -Math.random() * 16,
        dx: (Math.random() - 0.5) * 120,
        op: 0.5 + Math.random() * 0.5,
      })),
    []
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-10 h-[100svh] w-full overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes snowfall { to { transform: translate3d(var(--dx), 110svh, 0); } }
        .flake { position:absolute; top:-24px; border-radius:50%; background:#fff; animation: snowfall linear infinite; }
        @media (prefers-reduced-motion: reduce) { .flake { animation: none; top: 30%; } }
      `}</style>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.op,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            "--dx": `${f.dx}px`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Full-screen background image ---------- */
function Scene() {
  return (
    <div
      className="fixed inset-0 z-0 min-h-[100svh] w-full bg-sky-200 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${snowBackground})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
      }}
      aria-hidden="true"
    />
  );
}

/* ---------- Snowman: takes the full available height (no scroll) ---------- */
function Snowman({ worn, svgRef }) {
  return (
    <svg
      ref={svgRef}
      viewBox="-30 -140 660 830"
      className="h-full max-h-full w-auto max-w-full drop-shadow-lg"
      role="img"
      aria-label="Schneemann"
    >
      <ellipse cx="305" cy="640" rx="200" ry="16" fill="#2c5a85" opacity=".22" />
      <image href={snowmanImg} x="0" y="0" width="600" height="630" />

      {/* Jacke (no image, still an SVG drawing) */}
      {worn.jacke && (
        <g>
          <path
            d="M190 238 Q295 214 405 238 Q432 320 402 388 Q295 412 195 388 Q163 320 190 238Z"
            fill="#43a047"
            stroke="#2e7d32"
            strokeWidth="5"
          />
          <path d="M295 226 V404" stroke="#2e7d32" strokeWidth="5" />
          <circle cx="278" cy="262" r="11" fill="#e8501f" />
          <circle cx="278" cy="322" r="11" fill="#e8501f" />
        </g>
      )}

      {worn.stiefel && <image href={bootsImg} x="125" y="430" width="340" height="289" />}
      {worn.schal && <image href={scarfImg} x="135" y="120" width="320" height="320" />}
      {worn.muetze && <image href={hatImg} x="190" y="-135" width="210" height="218" />}

      {/* Mittens: the image has two, each one is cropped separately */}
      {worn.hand && (
        <g>
          <svg x="-35" y="200" width="85" height="119" viewBox="0 190 500 700">
            <image href={mittensImg} x="0" y="0" width="1000" height="1000" />
          </svg>
          <svg x="540" y="90" width="85" height="119" viewBox="505 130 500 700">
            <image href={mittensImg} x="0" y="0" width="1000" height="1000" />
          </svg>
        </g>
      )}
    </svg>
  );
}

/* ---------- Main component ---------- */
export default function Schneemann() {
  const [tab, setTab] = useState("learn");
  const [worn, setWorn] = useState({});
  const [queue, setQueue] = useState([]);
  const [strip, setStrip] = useState(ITEMS);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [tried, setTried] = useState(false);
  const [landed, setLanded] = useState({});
  const [flying, setFlying] = useState([]);
  const svgRef = useRef(null);

  /* Lock page scroll while this screen is open */
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, []);

  const launch = (item, el) => {
    const svg = svgRef.current;
    const targets = TARGETS[item.k];
    if (!svg || !el || !targets) {
      setLanded((w) => ({ ...w, [item.k]: true }));
      return;
    }
    const r = svg.getBoundingClientRect();
    const sc = Math.min(r.width / VB.w, r.height / VB.h);
    const ox = r.left + (r.width - VB.w * sc) / 2;
    const oy = r.top + (r.height - VB.h * sc) / 2;
    const fr = el.getBoundingClientRect();
    const from = { left: fr.left, top: fr.top, width: fr.width, height: fr.height };
    const id = `${Date.now()}-${Math.random()}`;
    setFlying((fl) => [
      ...fl,
      ...targets.map((t, i) => ({
        id: `${id}-${i}`,
        item,
        crop: t.crop,
        from,
        to: { left: ox + (t.x - VB.x) * sc, top: oy + (t.y - VB.y) * sc, width: t.w * sc, height: t.h * sc },
        last: i === targets.length - 1,
      })),
    ]);
  };

  const onFlyDone = (f) => {
    setFlying((fl) => fl.filter((x) => x.id !== f.id));
    if (f.last) setLanded((w) => ({ ...w, [f.item.k]: true }));
  };

  const startDress = () => {
    const q = shuffle(WINTER);
    setWorn({});
    setLanded({});
    setFlying([]);
    setQueue(q);
    setStrip(shuffle(ITEMS));
    setMsg({ t: "", ok: true });
    setTab("dress");
    speak(q[0].task);
  };

  const startQuiz = () => {
    setQi(0);
    setScore(0);
    setAnswered(false);
    setTried(false);
    setMsg({ t: "", ok: true });
    setTab("quiz");
  };

  const pick = (item, e) => {
    speak(item.de);
    if (tab !== "dress") return;
    const cur = queue[0];
    if (!cur) return;
    if (item.k === cur.k) {
      const rest = queue.slice(1);
      setWorn((w) => ({ ...w, [item.k]: true }));
      launch(item, e?.currentTarget?.firstElementChild || e?.currentTarget);
      setQueue(rest);
      setMsg({ t: `✅ Richtig! ${item.de}`, ok: true });
      if (rest[0]) setTimeout(() => speak(rest[0].task), 900);
    } else if (!item.w) {
      setMsg({ t: `❌ Nein! ${item.de} ist für den Sommer. ☀️`, ok: false });
    } else {
      setMsg({ t: `❌ Nicht ganz. Suche: ${cur.de}`, ok: false });
    }
  };

  const answer = (o) => {
    const [s, , a] = QUIZ[qi];
    if (o === a) {
      if (!tried) setScore((x) => x + 1);
      setAnswered(true);
      setMsg({ t: "✅ Richtig!", ok: true });
      speak(s.replace("___", a));
    } else {
      setTried(true);
      setMsg({ t: "❌ Nochmal versuchen!", ok: false });
    }
  };

  const next = () => {
    setQi((x) => x + 1);
    setAnswered(false);
    setTried(false);
    setMsg({ t: "", ok: true });
  };

  const stripItems = tab === "dress" ? strip : WINTER;
  const showStrip = tab === "learn" || tab === "dress";
  const snowmanWorn = landed;
  const finishedDress = tab === "dress" && queue.length === 0;

  const tabs = [
    ["learn", "1 Lernen", () => setTab("learn")],
    ["dress", "2 Anziehen", startDress],
    ["quiz", "3 Quiz", startQuiz],
  ];

  return (
    <div
      className="fixed inset-0 overflow-hidden text-slate-800"
      style={{ fontFamily: '"Baloo 2","Comic Sans MS","Trebuchet MS",sans-serif' }}
    >
      <Scene />
      <Snowfall />
      {flying.map((f) => (
        <Fly key={f.id} f={f} onDone={onFlyDone} />
      ))}

      <div className="relative z-20 flex h-full w-full flex-col">
        {/* Tabs centered */}
        <header className="flex shrink-0 justify-center px-3 py-2">
          <nav className="flex flex-wrap items-center justify-center gap-2">
            {tabs.map(([k, label, fn]) => (
              <button
                key={k}
                onClick={fn}
                className={`rounded-md border-2 border-sky-600 px-3 py-1 text-sm transition sm:px-4 sm:text-base ${
                  tab === k ? "bg-sky-600 text-white" : "bg-white text-sky-700 hover:bg-sky-50"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        {/* 3 columns: empty | center | cards  -> the center is exactly in the middle of the screen */}
        <div className="grid min-h-0 flex-1 grid-cols-[6rem_1fr_6rem] gap-2 px-2 pb-2 sm:grid-cols-[8rem_1fr_8rem] sm:gap-4 sm:px-4">
          {/* Empty column for balance */}
          <div aria-hidden="true" />

          {/* Center */}
          <main className="flex min-h-0 min-w-0 flex-col mt-20 justify-center">
            <div className="w-full shrink-0">
              {tab === "learn" && (
                <section className="mx-auto flex w-full max-w-xl flex-col items-center gap-2 rounded-3xl border-4 border-sky-200 bg-white/85 p-3 text-center shadow-lg backdrop-blur-sm sm:p-4">
                  <h2 className="text-xl font-bold text-sky-800 sm:text-2xl">Winterkleidung</h2>
                  <p className="text-base font-semibold text-sky-900 sm:text-lg">
                    Tippe auf ein Kleidungsstück und höre das Wort.
                  </p>
                  <button
                    onClick={startDress}
                    className="rounded-2xl bg-red-500 px-5 py-2 text-base font-bold text-white shadow-md transition hover:scale-105 sm:text-lg"
                  >
                    Den Schneemann anziehen ⛄
                  </button>
                </section>
              )}

              {tab === "dress" && (
                <section className="text-center">
                  <div className="mx-auto max-w-md rounded-2xl border-4 border-yellow-400 bg-yellow-50 px-4 py-1 text-lg sm:text-xl">
                    {finishedDress ? (
                      <>
                        🎉 Super! Der Schneemann hat nicht mehr kalt!
                        <br />
                        <small>Es ist warm.</small>
                      </>
                    ) : (
                      <>
                        {queue[0].task}
                        <br />
                        <small>{queue[0].de}</small>
                      </>
                    )}
                  </div>
                  <p className={`min-h-7 text-base font-bold sm:text-lg ${msg.ok ? "text-green-700" : "text-red-600"}`}>
                    {msg.t}
                  </p>
                  {finishedDress && (
                    <button onClick={startQuiz} className="rounded-2xl bg-red-500 px-6 py-1 text-lg text-white sm:text-xl">
                      Weiter zum Quiz ✏️
                    </button>
                  )}
                </section>
              )}

              {tab === "quiz" && (
                <section className="mx-auto w-full max-w-xl text-center">
                  {qi >= QUIZ.length ? (
                    <div className="rounded-3xl border-4 border-sky-200 bg-white/90 p-4 text-xl sm:text-2xl">
                      🏆 Fertig!
                      <br />
                      {score} / {QUIZ.length} ⭐
                      <p className="text-base sm:text-lg">{score >= 5 ? "Sehr gut!" : "Noch einmal?"}</p>
                      <button onClick={startQuiz} className="rounded-2xl bg-red-500 px-6 py-1 text-lg text-white sm:text-xl">
                        Nochmal 🔁
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="mb-1 text-xl sm:text-2xl">{QUIZ.map((_, i) => (i < score ? "⭐" : "☆"))}</div>
                      <div className="rounded-3xl border-4 border-sky-200 bg-white/90 p-3 text-xl sm:p-4 sm:text-2xl">
                        {QUIZ[qi][0].replace("___", "____")}
                      </div>
                      <div className="mt-2 flex flex-wrap justify-center gap-3">
                        {QUIZ[qi][1].map((o) => (
                          <button
                            key={o}
                            disabled={answered}
                            onClick={() => answer(o)}
                            className="rounded-2xl border-4 border-sky-600 bg-white px-5 py-1 text-lg text-sky-700 disabled:opacity-50 sm:text-xl"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                      <p className={`min-h-7 text-base font-bold sm:text-lg ${msg.ok ? "text-green-700" : "text-red-600"}`}>
                        {msg.t}
                      </p>
                      {answered && (
                        <button onClick={next} className="rounded-2xl bg-red-500 px-6 py-1 text-lg text-white sm:text-xl">
                          Weiter ➜
                        </button>
                      )}
                    </>
                  )}
                </section>
              )}
            </div>

            {/* Snowman in the middle of the remaining space */}
            <div className="mt-2 flex min-h-0 w-full flex-1 items-center justify-center">
              <Snowman worn={snowmanWorn} svgRef={svgRef} />
            </div>
          </main>

          {/* Clothes cards on the right, stacked vertically */}
          <aside className="flex min-h-0 flex-col gap-2">
            {showStrip &&
              stripItems.map((it) => (
                <button
                  key={it.k}
                  onClick={(e) => pick(it, e)}
                  disabled={tab === "dress" && worn[it.k]}
                  className="flex min-h-0 flex-1 flex-col items-center rounded-2xl border-4 border-sky-200 bg-white px-1 py-1 transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                >
                  <ItemIcon item={it} />
                  <span className="shrink-0 text-xs font-bold leading-tight sm:text-sm">{it.de}</span>
                </button>
              ))}
          </aside>
        </div>
      </div>
    </div>
  );
}