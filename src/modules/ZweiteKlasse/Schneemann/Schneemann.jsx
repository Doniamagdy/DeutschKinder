import { useEffect, useMemo, useRef, useState } from "react";
import snowBackground from "../../../assets/snow.avif";

/* ---------- الصور: حطي الملفات دي في src/assets بنفس الأسماء ---------- */
import snowmanImg from "../../../assets/snowman-white-background_1308-129746.png";
import hatImg from "../../../assets/cartoon-illustration-of-a-winter-beanie-hat-in-purple-with-pom-pom-vector.jpg";
import mittensImg from "../../../assets/FREE-Blue-Mittens-Clipart-with-outline-WM.png";
import scarfImg from "../../../assets/istockphoto-2177484982-612x612.png";
import bootsImg from "../../../assets/istockphoto-1329376112-612x612.jpg";

const ITEMS = [
  { k: "muetze", de: "die Mütze", e: "🧢", img: hatImg, w: true, task: "Gib dem Schneemann die Mütze!" },
  { k: "schal", de: "der Schal", e: "🧣", img: scarfImg, w: true, task: "Gib dem Schneemann den Schal!" },
  { k: "hand", de: "die Handschuhe", e: "🧤", img: mittensImg, w: true, task: "Gib dem Schneemann die Handschuhe!" },
  { k: "stiefel", de: "die Stiefel", e: "🥾", img: bootsImg, w: true, task: "Gib dem Schneemann die Stiefel!" },
  { k: "jacke", de: "die Jacke", e: "🧥", w: true, task: "Gib dem Schneemann die Jacke!" },
  { k: "brille", de: "die Sonnenbrille", e: "🕶️", w: false },
  { k: "badehose", de: "die Badehose", e: "🩳", w: false },
  { k: "sandalen", de: "die Sandalen", e: "🩴", w: false },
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

/* صورة أو إيموجي للعنصر في الشريط */
function ItemIcon({ item }) {
  if (item.img) {
    return <img src={item.img} alt={item.de} className="h-10 w-10 object-contain sm:h-12 sm:w-12" draggable="false" />;
  }
  return <span className="text-3xl sm:text-4xl">{item.e}</span>;
}

/* ---------- أماكن كل قطعة على السنو مان (بإحداثيات الـ SVG) ----------
   لو عايزة تظبطي مكان قطعة، غيّري x / y / w / h بتاعتها هنا (وفي Snowman تحت). */
const VB = { x: -30, y: -140, w: 660, h: 830 };
const TARGETS = {
  muetze: [{ x: 190, y: -135, w: 210, h: 218 }],
  schal: [{ x: 135, y: 120, w: 320, h: 320 }],
  stiefel: [{ x: 125, y: 430, w: 340, h: 289 }],
  jacke: [{ x: 190, y: 225, w: 215, h: 185 }],
  hand: [
    { x: -35, y: 200, w: 85, h: 119, crop: "0 190 500 700" },
    { x: 540, y: 90, w: 85, h: 119, crop: "505 130 500 700" },
  ],
};

/* ---------- القطعة بتطير من الشريط لحد السنو مان ---------- */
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

/* ---------- The snowman image + clothes images on top ----------
   لو عايزة تظبطي مكان أي قطعة، غيّري x / y / width / height بتاعتها تحت. */
function Snowman({ worn, svgRef }) {
  return (
    <svg
      ref={svgRef}
      viewBox="-30 -140 660 830"
      className="mx-auto w-[min(72vw,300px)] max-h-[40svh] drop-shadow-lg"
      role="img"
      aria-label="Schneemann"
    >
      <ellipse cx="305" cy="640" rx="200" ry="16" fill="#2c5a85" opacity=".22" />
      <image href={snowmanImg} x="0" y="0" width="600" height="630" />

      {/* Jacke (مفيش صورة ليها، فلسه رسم SVG) */}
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

      {/* Stiefel */}
      {worn.stiefel && <image href={bootsImg} x="125" y="430" width="340" height="289" />}

      {/* Schal */}
      {worn.schal && <image href={scarfImg} x="135" y="120" width="320" height="320" />}

      {/* Mütze */}
      {worn.muetze && <image href={hatImg} x="190" y="-135" width="210" height="218" />}

      {/* Handschuhe: الصورة فيها اتنين، بنقص كل واحدة لوحدها */}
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
    <div className="relative min-h-[100svh] w-full overflow-x-hidden text-slate-800" style={{ fontFamily: '"Baloo 2","Comic Sans MS","Trebuchet MS",sans-serif' }}>
      <Scene />
      <Snowfall />
      {flying.map((f) => (
        <Fly key={f.id} f={f} onDone={onFlyDone} />
      ))}

      <div className="relative z-20 flex min-h-[100svh] flex-col">
        {/* Navbar */}
        <header className="sticky top-0 z-30 border-b-4 border-sky-200 bg-white/80 backdrop-blur">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 px-3 py-2 sm:flex-row sm:px-4">
            <h1 className="text-2xl font-bold">⛄ Das ist Schneemann</h1>
            <nav className="flex w-full flex-wrap justify-center gap-2 sm:w-auto">
              {tabs.map(([k, label, fn]) => (
                <button
                  key={k}
                  onClick={fn}
                  className={`rounded-full border-2 border-sky-600 px-3 py-1 text-sm transition sm:px-4 sm:text-base ${
                    tab === k ? "bg-sky-600 text-white" : "bg-white text-sky-700 hover:bg-sky-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {/* Clothes bar — right under the navbar */}
          {showStrip && (
            <div className="border-t-2 border-sky-100 bg-sky-50/90">
              <div className="mx-auto flex max-w-5xl gap-3 overflow-x-auto px-3 py-2 sm:px-4">
                {stripItems.map((it) => (
                  <button
                    key={it.k}
                    onClick={(e) => pick(it, e)}
                    disabled={tab === "dress" && worn[it.k]}
                    className="flex min-w-[96px] sm:min-w-[110px] flex-col items-center rounded-2xl border-4 border-sky-200 bg-white px-2 py-1 transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                  >
                    <ItemIcon item={it} />
                    <span className="text-base font-bold leading-tight">{it.de}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* Content */}
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 pb-4 pt-3 sm:px-4 sm:pt-4 sm:pb-6">
          {tab === "learn" && (
            <section className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-3xl border-4 border-sky-200 bg-white/85 p-5 text-center shadow-lg backdrop-blur-sm sm:p-7">
              <h2 className="text-2xl font-bold text-sky-800 sm:text-3xl">Winterkleidung</h2>
              <p className="text-lg font-semibold text-sky-900">
                Tippe auf ein Kleidungsstück und höre das Wort.
              </p>
              <button
                onClick={startDress}
                className="rounded-2xl bg-red-500 px-6 py-3 text-lg font-bold text-white shadow-md transition hover:scale-105"
              >
                Den Schneemann anziehen ⛄
              </button>
            </section>
          )}

          {tab === "dress" && (
            <section className="text-center">
              <div className="mx-auto max-w-md rounded-2xl border-4 border-yellow-400 bg-yellow-50 px-4 py-2 text-xl">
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
              <p className={`min-h-8 text-lg font-bold ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.t}</p>
              {finishedDress && (
                <button onClick={startQuiz} className="rounded-2xl bg-red-500 px-6 py-2 text-xl text-white">
                  Weiter zum Quiz ✏️
                </button>
              )}
            </section>
          )}

          {tab === "quiz" && (
            <section className="mx-auto w-full max-w-xl text-center">
              {qi >= QUIZ.length ? (
                <div className="rounded-3xl border-4 border-sky-200 bg-white/90 p-6 text-2xl">
                  🏆 Fertig!
                  <br />
                  {score} / {QUIZ.length} ⭐
                  <p className="text-lg">{score >= 5 ? "Sehr gut!" : "Noch einmal?"}</p>
                  <button onClick={startQuiz} className="rounded-2xl bg-red-500 px-6 py-2 text-xl text-white">
                    Nochmal 🔁
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-2 text-2xl">{QUIZ.map((_, i) => (i < score ? "⭐" : "☆"))}</div>
                  <div className="rounded-3xl border-4 border-sky-200 bg-white/90 p-5 text-2xl">
                    {QUIZ[qi][0].replace("___", "____")}
                  </div>
                  <div className="mt-3 flex flex-wrap justify-center gap-3">
                    {QUIZ[qi][1].map((o) => (
                      <button
                        key={o}
                        disabled={answered}
                        onClick={() => answer(o)}
                        className="rounded-2xl border-4 border-sky-600 bg-white px-5 py-2 text-xl text-sky-700 disabled:opacity-50"
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                  <p className={`min-h-8 text-lg font-bold ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.t}</p>
                  {answered && (
                    <button onClick={next} className="rounded-2xl bg-red-500 px-6 py-2 text-xl text-white">
                      Weiter ➜
                    </button>
                  )}
                </>
              )}
            </section>
          )}

          {/* Snowman standing on the snowy hill */}
          <div className="mt-auto flex justify-center pt-3 sm:pt-4">
            <Snowman worn={snowmanWorn} svgRef={svgRef} />
          </div>
        </main>
      </div>
    </div>
  );
}
