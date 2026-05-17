import { useEffect, useMemo, useRef, useState } from "react";
import { TopBar } from "@/shared/TopBar";
import { useT, useLang } from "@/i18n/useT";
import { useAppStore } from "@/store/AppStore";
import { searchProducts, trendingQueries } from "@/lib/search";
import { ProductRow } from "@/shared/ProductRow";
import { IconMic, IconSearch } from "@/shared/icons";

// Voice input support detection (demo only — no real Whisper)
function getSpeechRecognition(): (new () => SpeechRecognition) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function SearchPage() {
  const t = useT();
  const lang = useLang();
  const { products } = useAppStore();
  const [q, setQ] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"bn-BD" | "en-US">(lang === "bn" ? "bn-BD" : "en-US");
  const recogRef = useRef<SpeechRecognition | null>(null);

  const results = useMemo(() => searchProducts(q, products, 30), [q, products]);

  const startVoice = () => {
    const SR = getSpeechRecognition();
    if (!SR) {
      alert(lang === "bn" ? "এই ব্রাউজারে ভয়েস সমর্থিত নয়" : "Voice not supported in this browser");
      return;
    }
    const r = new SR();
    r.lang = voiceLang;
    r.interimResults = true;
    r.continuous = false;
    r.onresult = (e: SpeechRecognitionEvent) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setQ(transcript);
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    r.start();
    recogRef.current = r;
    setListening(true);
  };

  const stopVoice = () => {
    recogRef.current?.stop();
    setListening(false);
  };

  useEffect(() => () => recogRef.current?.stop(), []);

  return (
    <>
      <TopBar title={t("searchTitle")} subtitle={t("searchHint")} />
      <main className="app-main">
        <div className="search-bar">
          <IconSearch />
          <input
            autoFocus
            placeholder={t("searchPlaceholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button
            className={`voice-btn ${listening ? "listening" : ""}`}
            onClick={listening ? stopVoice : startVoice}
            aria-label="voice search"
          >
            <IconMic style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {listening && (
          <div className="banner info" style={{ marginTop: 10 }}>
            🎙️ {t("searchListening")}
          </div>
        )}

        <div className="chip-row" style={{ marginTop: 6 }}>
          <button
            className={`chip ${voiceLang === "bn-BD" ? "active" : ""}`}
            onClick={() => setVoiceLang("bn-BD")}
          >
            🎙️ বাংলা
          </button>
          <button
            className={`chip ${voiceLang === "en-US" ? "active" : ""}`}
            onClick={() => setVoiceLang("en-US")}
          >
            🎙️ English
          </button>
        </div>

        {!q.trim() && (
          <>
            <div className="section-title">
              <span className="grow">{t("searchTryThese")}</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {trendingQueries.map((tq) => (
                <button
                  key={tq.q}
                  className="pill"
                  style={{ height: 36, padding: "0 14px" }}
                  onClick={() => setQ(tq.q)}
                >
                  {tq.q}
                </button>
              ))}
            </div>

            <div className="card" style={{ marginTop: 18 }}>
              <div className="card-title">
                {lang === "bn" ? "সার্চ যেভাবে কাজ করে" : "How search works"}
              </div>
              <ul style={{ margin: 0, padding: "0 0 0 18px", color: "var(--text-dim)", fontSize: 13, lineHeight: 1.7 }}>
                <li>{lang === "bn" ? "বাংলা / English / Banglish — সবই" : "Bangla / English / Banglish all work"}</li>
                <li>{lang === "bn" ? "ভুল বানানে / typo তেও খুঁজে পাবে" : "Typos and misspellings tolerated"}</li>
                <li>{lang === "bn" ? "অর্থ বুঝে খুঁজে — semantic search" : "Understands meaning — semantic search"}</li>
                <li>{lang === "bn" ? "ভয়েস ইনপুট সাপোর্টেড" : "Voice input supported"}</li>
              </ul>
            </div>
          </>
        )}

        {q.trim() && results.length === 0 && (
          <div className="empty">
            <div className="icon">🔍</div>
            <div>{t("searchNoResults")}</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>
              {t("searchDidYouMean")}? <span className="bn" style={{ color: "var(--primary)" }}>চাল</span>, <span style={{ color: "var(--primary)" }}>kacca moris</span>
            </div>
          </div>
        )}

        {results.length > 0 && (
          <>
            <div className="section-title">
              <span className="grow">
                {lang === "bn" ? "ফলাফল" : "Results"} · {results.length}
              </span>
            </div>
            <div className="row-list">
              {results.map((r) => (
                <ProductRow key={r.product.id} product={r.product} sources={r.sources} score={r.score} />
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
