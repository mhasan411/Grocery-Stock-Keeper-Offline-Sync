import { useState } from "react";
import { TopBar } from "@/shared/TopBar";
import { useAppStore } from "@/store/AppStore";
import { useT, useLang } from "@/i18n/useT";
import { classNames } from "@/lib/format";

export function SettingsPage() {
  const t = useT();
  const lang = useLang();
  const { lang: cur, setLang, isHost, setIsHost, products, movements } = useAppStore();
  const [voiceOn, setVoiceOn] = useState(true);

  // Demo "storage" approximation
  const storageUsed = ((products.length * 0.6 + movements.length * 0.2) / 1024).toFixed(2);

  return (
    <>
      <TopBar title={t("setTitle")} />
      <main className="app-main">
        {/* Language */}
        <div className="section-title"><span className="grow">{t("setLanguage")}</span></div>
        <div className="card">
          <div className="tabs">
            <button className={classNames(cur === "bn" && "active")} onClick={() => setLang("bn")}>বাংলা</button>
            <button className={classNames(cur === "en" && "active")} onClick={() => setLang("en")}>English</button>
          </div>
        </div>

        {/* Device role */}
        <div className="section-title"><span className="grow">{t("setDeviceRole")}</span></div>
        <div
          className="card"
          style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
          onClick={() => setIsHost(!isHost)}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{t("setHostMode")}</div>
            <div style={{ fontSize: 12, color: "var(--text-mute)" }}>{t("setHostHint")}</div>
          </div>
          <div className={`switch ${isHost ? "on" : ""}`} />
        </div>

        {/* Voice */}
        <div className="section-title"><span className="grow">{t("setVoice")}</span></div>
        <div
          className="card"
          style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
          onClick={() => setVoiceOn(!voiceOn)}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{lang === "bn" ? "ভয়েস সার্চ" : "Voice search"}</div>
            <div style={{ fontSize: 12, color: "var(--text-mute)" }}>
              {lang === "bn"
                ? "মাইক্রোফোন দিয়ে পণ্য খুঁজুন"
                : "Find products using your microphone"}
            </div>
          </div>
          <div className={`switch ${voiceOn ? "on" : ""}`} />
        </div>

        {/* Storage */}
        <div className="section-title"><span className="grow">{t("setStorage")}</span></div>
        <div className="card">
          <div className="kv">
            <span className="k">{lang === "bn" ? "পণ্য" : "Products"}</span>
            <span className="v">{products.length}</span>
          </div>
          <div className="kv">
            <span className="k">{lang === "bn" ? "লেনদেন" : "Movements"}</span>
            <span className="v">{movements.length}</span>
          </div>
          <div className="kv">
            <span className="k">{lang === "bn" ? "ব্যবহৃত স্টোরেজ" : "Storage used"}</span>
            <span className="v">{storageUsed} MB</span>
          </div>
          <div className="confidence-bar"><div style={{ width: "12%" }} /></div>
          <div style={{ fontSize: 11, color: "var(--text-mute)", marginTop: 6 }}>
            {lang === "bn" ? "ডিভাইসের ৫০ MB এর মধ্যে" : "of allocated 50 MB"}
          </div>
        </div>

        {/* About */}
        <div className="section-title"><span className="grow">{t("setAbout")}</span></div>
        <div className="card">
          <div className="kv">
            <span className="k">{lang === "bn" ? "অ্যাপ" : "App"}</span>
            <span className="v">Grocery Stock Keeper</span>
          </div>
          <div className="kv">
            <span className="k">{lang === "bn" ? "ভার্সন" : "Version"}</span>
            <span className="v">0.0.1 (demo)</span>
          </div>
          <div className="kv">
            <span className="k">{lang === "bn" ? "মোড" : "Mode"}</span>
            <span className="v">{lang === "bn" ? "ডেমো (mock data)" : "Demo (mock data)"}</span>
          </div>
        </div>

        <div className="banner info" style={{ marginTop: 14 }}>
          {lang === "bn"
            ? "এটি একটি UI প্রিভিউ। আসল sync, offline storage, ও AI search পরবর্তী ধাপে যুক্ত হবে।"
            : "This is a UI preview. Real sync, offline storage, and AI search land in the next phase."}
        </div>
      </main>
    </>
  );
}
