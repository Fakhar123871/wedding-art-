/**
 * Open Graph card (1200×630) for published invitation links.
 *
 * Left: the template's own preview artwork. Right: dark panel with the
 * VELLUM & VOW wordmark, invitation line, couple names in gold script, events
 * and a TAP TO OPEN pill. Rendered by next/og (Satori) — keep styles to the
 * subset Satori supports (solid colors, no gradients, no external assets).
 */

const CREAM = "#efe4cf";
const CREAM_SOFT = "rgba(239, 228, 207, 0.72)";
const GOLD = "#d9b478";
const GOLD_LINE = "#b18142";
const DARK = "#15120e";

export function OgCard({ names, events, artwork }: { names: string; events: string; artwork: string | null }) {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        flexDirection: "row",
        background: DARK,
        fontFamily: "Jost",
      }}
    >
      {/* Left: template artwork */}
      <div
        style={{
          width: 460,
          height: 630,
          display: "flex",
          position: "relative",
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          background: "#1d2c25",
        }}
      >
        {artwork ? (
          /* eslint-disable-next-line @next/next/no-img-element -- next/og (Satori) requires <img>, not next/image */
          <img
            src={artwork}
            alt=""
            width={460}
            height={630}
            style={{ objectFit: "cover", width: "460px", height: "630px" }}
          />
        ) : (
          <>
            <div
              style={{
                position: "absolute",
                top: 24,
                left: 24,
                right: 24,
                bottom: 24,
                border: "1px solid rgba(177, 129, 66, 0.55)",
                borderRadius: 6,
              }}
            />
            <div
              style={{
                fontFamily: "Cinzel",
                fontWeight: 600,
                fontSize: 72,
                letterSpacing: 8,
                color: GOLD,
              }}
            >
              V &amp; V
            </div>
          </>
        )}
      </div>

      {/* Gold divider */}
      <div style={{ width: 10, height: 630, background: GOLD_LINE }} />

      {/* Right: dark panel */}
      <div
        style={{
          width: 730,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "46px 54px",
        }}
      >
        <div
          style={{
            fontFamily: "Cinzel",
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: 9,
            color: CREAM,
          }}
        >
          VELLUM &amp; VOW
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 622 }}>
          <div style={{ fontSize: 23, lineHeight: "32px", color: CREAM_SOFT }}>
            You are invited to the wedding of
          </div>
          <div
            style={{
              fontFamily: "Great Vibes",
              fontSize: 80,
              lineHeight: "96px",
              color: GOLD,
            }}
          >
            {names}
          </div>
          {events ? (
            <div style={{ fontSize: 21, lineHeight: "30px", color: "rgba(239, 228, 207, 0.88)" }}>
              {events}
            </div>
          ) : null}
        </div>

        <div
          style={{
            alignSelf: "flex-start",
            border: "2px solid #c8a466",
            borderRadius: 999,
            padding: "13px 32px",
            fontFamily: "Cinzel",
            fontWeight: 600,
            fontSize: 19,
            letterSpacing: 5,
            color: "#e7c993",
          }}
        >
          TAP TO OPEN
        </div>
      </div>
    </div>
  );
}
