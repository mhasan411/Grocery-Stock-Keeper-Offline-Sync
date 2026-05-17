import { TopBar } from "@/shared/TopBar";
import { useAppStore } from "@/store/AppStore";
import { useT, useLang } from "@/i18n/useT";
import { fmtRelative } from "@/lib/format";
import { IconWifi, IconPhone, IconCheck } from "@/shared/icons";

export function SyncPage() {
  const t = useT();
  const lang = useLang();
  const { devices, isHost, setIsHost, syncState, products, movements } = useAppStore();
  const onlineCount = devices.filter((d) => d.online).length;

  return (
    <>
      <TopBar title={t("syncTitle")} />
      <main className="app-main">
        <div
          className="card"
          style={{
            background: isHost
              ? "linear-gradient(135deg, var(--primary-soft), var(--bg-elev-1))"
              : undefined,
            borderColor: isHost ? "var(--primary)" : undefined
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: isHost ? "var(--primary)" : "var(--bg-elev-3)",
                color: isHost ? "#03201d" : "var(--text)",
                display: "grid",
                placeItems: "center"
              }}
            >
              {isHost ? <IconWifi /> : <IconPhone />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>
                {isHost ? t("syncHostBadge") : t("syncClientBadge")}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-mute)" }}>
                {isHost
                  ? lang === "bn"
                    ? "অন্যান্য ডিভাইস এই ফোনে কানেক্ট করবে"
                    : "Other devices will connect to this phone"
                  : lang === "bn"
                  ? "ম্যানেজার ফোনের সাথে কানেক্টেড"
                  : "Connected to manager's phone"}
              </div>
            </div>
          </div>

          {isHost && (
            <>
              <hr className="divider" />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 12, color: "var(--text-mute)" }}>{t("syncShareCode")}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 4, fontFamily: "monospace" }}>
                    482-913
                  </div>
                </div>
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 8,
                    background: "#fff",
                    display: "grid",
                    placeItems: "center",
                    color: "#000",
                    fontSize: 9,
                    textAlign: "center"
                  }}
                >
                  ▦▦ QR ▦▦
                </div>
              </div>
              <div className="banner info" style={{ marginTop: 10 }}>
                {lang === "bn"
                  ? "অন্যরা এই কোড স্ক্যান করে যোগ দেবে"
                  : "Others scan this code to join"}
              </div>
            </>
          )}
        </div>

        {/* Sync status */}
        <div className="section-title">
          <span className="grow">{t("syncStatus")}</span>
        </div>
        <div className="card">
          <div className="kv">
            <span className="k">{t("syncStatus")}</span>
            <span className="v" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {syncState === "synced" && <><IconCheck style={{ width: 16, height: 16, color: "var(--ok)" }} /> {t("syncStateSynced")}</>}
              {syncState === "syncing" && t("syncStateSyncing")}
              {syncState === "offline" && t("syncStateOffline")}
            </span>
          </div>
          <div className="kv">
            <span className="k">{t("syncDevicesOnline")}</span>
            <span className="v">{onlineCount} / {devices.length}</span>
          </div>
          <div className="kv">
            <span className="k">{lang === "bn" ? "সিঙ্ক্রোনাইজড পণ্য" : "Synced products"}</span>
            <span className="v">{products.length}</span>
          </div>
          <div className="kv">
            <span className="k">{lang === "bn" ? "সিঙ্ক্রোনাইজড লেনদেন" : "Synced movements"}</span>
            <span className="v">{movements.length}</span>
          </div>
        </div>

        {/* Devices */}
        <div className="section-title">
          <span className="grow">{lang === "bn" ? "সংযুক্ত ডিভাইস" : "Connected devices"}</span>
        </div>
        <div className="row-list">
          {devices.map((d) => (
            <div
              key={d.id}
              className={`device-tile ${d.role === "host" ? "host" : ""} ${!d.online ? "offline" : ""}`}
            >
              <span className="dot" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-mute)" }}>
                  {d.user} · {d.online ? (lang === "bn" ? "অনলাইন" : "online") : fmtRelative(d.lastSeenAt, lang)}
                </div>
              </div>
              <span className={`pill ${d.role === "host" ? "primary" : ""}`}>
                {d.role === "host" ? (lang === "bn" ? "হোস্ট" : "host") : (lang === "bn" ? "ক্লায়েন্ট" : "client")}
              </span>
            </div>
          ))}
        </div>

        {/* Toggle host mode */}
        <div className="section-title" />
        <div
          className="card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            cursor: "pointer"
          }}
          onClick={() => setIsHost(!isHost)}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{t("setHostMode")}</div>
            <div style={{ fontSize: 12, color: "var(--text-mute)" }}>{t("setHostHint")}</div>
          </div>
          <div className={`switch ${isHost ? "on" : ""}`} />
        </div>
      </main>
    </>
  );
}
