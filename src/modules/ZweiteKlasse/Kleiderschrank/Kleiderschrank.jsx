import { useEffect, useRef, useState } from "react";
import wardrobeImg from "../../../assets/wardrobe.png";

/* خليها true عشان تشوفي مربعات الأماكن وتظبطيها */
const DEBUG = false;

/* الإحداثيات بالنسبة لأبعاد الصورة (1200 x 1200): x, y, w, h */
const WORDS = [
  {
    k: "schal",
    de: "der Schal",
    ask: "Wo ist der Schal?",
    found: "Das ist der Schal.",
    hits: [{ x: 112, y: 430, w: 162, h: 222 }],
  },
  {
    k: "hausschuhe",
    de: "die Hausschuhe",
    ask: "Wo sind die Hausschuhe?",
    found: "Das sind die Hausschuhe.",
    hits: [{ x: 130, y: 668, w: 155, h: 140 }],
  },
  {
    k: "stiefel",
    de: "die Stiefel",
    ask: "Wo sind die Stiefel?",
    found: "Das sind die Stiefel.",
    hits: [
      { x: 352, y: 783, w: 92, h: 145 },
      { x: 432, y: 813, w: 85, h: 115 },
      { x: 670, y: 813, w: 85, h: 115 },
      { x: 775, y: 758, w: 85, h: 172 },
    ],
  },
  {
    k: "pullover",
    de: "der Pullover",
    ask: "Wo ist der Pullover?",
    found: "Das ist der Pullover.",
    hits: [
      { x: 330, y: 440, w: 55, h: 260 },
      { x: 418, y: 435, w: 85, h: 325 },
      { x: 546, y: 440, w: 42, h: 260 },
      { x: 765, y: 428, w: 70, h: 292 },
      { x: 818, y: 435, w: 48, h: 255 },
    ],
  },
  {
    k: "jacke",
    de: "die Jacke",
    ask: "Wo ist die Jacke?",
    found: "Das ist die Jacke.",
    hits: [
      { x: 640, y: 436, w: 88, h: 282 },
      { x: 728, y: 436, w: 38, h: 284 },
    ],
  },
  {
    k: "kleid",
    de: "das Kleid",
    ask: "Wo ist das Kleid?",
    found: "Das ist das Kleid.",
    hits: [{ x: 590, y: 452, w: 100, h: 312 }],
  },
  {
    k: "korb",
    de: "der Korb",
    ask: "Wo ist der Korb?",
    found: "Das ist der Korb.",
    hits: [
      { x: 655, y: 15, w: 195, h: 148 },
      { x: 148, y: 810, w: 110, h: 128 },
    ],
  },
];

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

export default function Kleiderschrank() {
  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState(() => shuffle(WORDS));
  const [i, setI] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const [locked, setLocked] = useState(false);
  const [flash, setFlash] = useState(null);
  const timers = useRef([]);

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
  };

  /* مفيش scroll */
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const cur = order[i];
  const finished = open && i >= order.length;

  const openWardrobe = () => {
    if (open) return;
    setOpen(true);
    later(() => speak(order[0].ask), 700);
  };

  const hit = (w) => {
    if (locked || !cur) return;
    if (w.k === cur.k) {
      setLocked(true);
      setFlash(w.k);
      if (mistakes === 0) setScore((s) => s + 1);
      setMsg({ t: `✅ Richtig! ${w.de}`, ok: true });
      speak(`Richtig! ${w.found}`);
      later(() => {
        setFlash(null);
        setMsg({ t: "", ok: true });
        setMistakes(0);
        setLocked(false);
        const next = i + 1;
        setI(next);
        if (order[next]) later(() => speak(order[next].ask), 300);
      }, 2200);
    } else {
      setMistakes((m) => m + 1);
      setMsg({ t: `❌ Das ist ${w.de}. Suche: ${cur.de}`, ok: false });
      speak(`${w.found} Nochmal!`);
    }
  };

  const miss = () => {
    if (locked || !cur) return;
    setMistakes((m) => m + 1);
    setMsg({ t: "❌ Nochmal!", ok: false });
    speak("Nochmal!");
  };

  const restart = () => {
    timers.current.forEach(clearTimeout);
    const o = shuffle(WORDS);
    setOrder(o);
    setI(0);
    setMistakes(0);
    setScore(0);
    setMsg({ t: "", ok: true });
    setLocked(false);
    setFlash(null);
    later(() => speak(o[0].ask), 300);
  };

  const hintOn = open && cur && mistakes >= 2 && !locked;

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden bg-sky-100 text-slate-800"
      style={{ fontFamily: '"Baloo 2","Comic Sans MS","Trebuchet MS",sans-serif' }}
    >
      <style>{`
        @keyframes pulseHint { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
        .hint { animation: pulseHint 1s ease-in-out infinite; }
        @keyframes pop { 0% { transform: scale(.9); opacity: 0 } 100% { transform: scale(1); opacity: 1 } }
        .pop { animation: pop .35s ease-out; }
      `}</style>

      {/* الجزء اللي فوق: الكلمة المطلوبة */}
      <header className="flex shrink-0 flex-col items-center gap-1 px-3 py-2">
        {!open && (
          <div className="rounded-2xl border-4 border-yellow-400 bg-yellow-50 px-5 py-2 text-xl font-bold sm:text-2xl">
            Tippe auf den Schrank! ✨
          </div>
        )}

        {open && !finished && cur && (
          <>
            <div className="flex items-center gap-3 rounded-2xl border-4 border-yellow-400 bg-yellow-50 px-4 py-1 text-xl font-bold sm:text-2xl">
              <span>{cur.ask}</span>
              <button
                onClick={() => speak(cur.ask)}
                className="rounded-full bg-sky-600 px-3 py-1 text-lg text-white transition hover:scale-110"
                aria-label="Nochmal hören"
              >
                🔊
              </button>
            </div>
            <div className="text-xl sm:text-2xl">{order.map((_, n) => (n < i ? "⭐" : "☆"))}</div>
          </>
        )}

        <p className={`min-h-7 text-base font-bold sm:text-lg ${msg.ok ? "text-green-700" : "text-red-600"}`}>
          {msg.t}
        </p>
      </header>

      {/* الدولاب */}
      <main className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-2">
        <svg
          viewBox="0 0 1200 1200"
          className="h-full w-auto max-w-full rounded-3xl bg-white shadow-xl"
          role="img"
          aria-label="Kleiderschrank"
        >
          <image href={wardrobeImg} x="0" y="0" width="1200" height="1200" />

          {/* لو داس على أي مكان فاضي = غلط */}
          {open && !finished && <rect x="0" y="0" width="1200" height="1200" fill="transparent" onClick={miss} />}

          {/* أماكن الحاجات */}
          {open &&
            !finished &&
            WORDS.flatMap((w) =>
              w.hits.map((h, n) => (
                <rect
                  key={`${w.k}-${n}`}
                  x={h.x}
                  y={h.y}
                  width={h.w}
                  height={h.h}
                  rx="14"
                  fill={DEBUG ? "rgba(255,0,0,.25)" : "transparent"}
                  stroke={DEBUG ? "red" : "none"}
                  className="cursor-pointer"
                  onClick={() => hit(w)}
                />
              ))
            )}

          {/* تلميح بعد غلطتين */}
          {hintOn &&
            cur.hits.map((h, n) => (
              <rect
                key={`hint-${n}`}
                x={h.x}
                y={h.y}
                width={h.w}
                height={h.h}
                rx="14"
                fill="none"
                stroke="#facc15"
                strokeWidth="8"
                className="hint"
                pointerEvents="none"
              />
            ))}

          {/* إجابة صح */}
          {flash &&
            WORDS.find((w) => w.k === flash).hits.map((h, n) => (
              <rect
                key={`ok-${n}`}
                x={h.x}
                y={h.y}
                width={h.w}
                height={h.h}
                rx="14"
                fill="rgba(34,197,94,.18)"
                stroke="#22c55e"
                strokeWidth="10"
                pointerEvents="none"
              />
            ))}

          {/* الدولاب المقفول (بيتفتح لما الطفل يدوس) */}
          <g
            onClick={openWardrobe}
            className={open ? "" : "cursor-pointer"}
            style={{
              opacity: open ? 0 : 1,
              transition: "opacity .5s ease .55s",
              pointerEvents: open ? "none" : "auto",
            }}
          >
            <rect x="0" y="0" width="1200" height="1200" fill="#ffffff" />
            <ellipse cx="600" cy="1050" rx="360" ry="28" fill="#000" opacity=".12" />
            <rect x="300" y="990" width="60" height="70" fill="#8a4f1f" />
            <rect x="840" y="990" width="60" height="70" fill="#8a4f1f" />
            <rect x="270" y="150" width="660" height="60" rx="10" fill="#c97d35" />
            <rect x="290" y="200" width="620" height="800" rx="10" fill="#b9722f" />

            {/* الباب الشمال */}
            <g
              style={{
                transformBox: "fill-box",
                transformOrigin: "left center",
                transform: open ? "scaleX(0)" : "scaleX(1)",
                transition: "transform .6s ease",
              }}
            >
              <rect x="300" y="215" width="295" height="770" rx="8" fill="#e08d3c" stroke="#8a4f1f" strokeWidth="6" />
              <rect x="335" y="260" width="225" height="680" rx="8" fill="#eba15a" stroke="#c97d35" strokeWidth="5" />
              <circle cx="560" cy="600" r="16" fill="#f5d27a" stroke="#8a4f1f" strokeWidth="4" />
            </g>

            {/* الباب اليمين */}
            <g
              style={{
                transformBox: "fill-box",
                transformOrigin: "right center",
                transform: open ? "scaleX(0)" : "scaleX(1)",
                transition: "transform .6s ease",
              }}
            >
              <rect x="605" y="215" width="295" height="770" rx="8" fill="#e08d3c" stroke="#8a4f1f" strokeWidth="6" />
              <rect x="640" y="260" width="225" height="680" rx="8" fill="#eba15a" stroke="#c97d35" strokeWidth="5" />
              <circle cx="640" cy="600" r="16" fill="#f5d27a" stroke="#8a4f1f" strokeWidth="4" />
            </g>
          </g>
        </svg>

        {/* نهاية اللعبة */}
        {finished && (
          <div className="pop absolute inset-0 flex items-center justify-center">
            <div className="rounded-3xl border-4 border-sky-200 bg-white/95 p-6 text-center text-2xl shadow-2xl sm:text-3xl">
              🏆 Super!
              <br />
              {score} / {order.length} ⭐
              <p className="text-lg sm:text-xl">{score >= 5 ? "Sehr gut!" : "Noch einmal?"}</p>
              <button onClick={restart} className="mt-2 rounded-2xl bg-red-500 px-6 py-2 text-xl text-white">
                Nochmal 🔁
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}