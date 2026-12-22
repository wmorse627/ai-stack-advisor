import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

// Each half of the image has about 440px for a name once the "vs" mark and
// the margins are taken out, so longer names are set smaller.
function nameSize(name: string) {
  if (name.length <= 7) return 104;
  if (name.length <= 9) return 86;
  if (name.length <= 12) return 68;
  if (name.length <= 16) return 52;
  return 42;
}

type Font = { name: string; data: Buffer; weight: 500 | 800; style: "normal" };

/** The site's display typeface, read from node_modules when the images are built. */
function loadFonts(): Font[] {
  const dir = path.join(process.cwd(), "node_modules", "@fontsource", "bricolage-grotesque", "files");
  const fonts: Font[] = [];
  for (const weight of [500, 800] as const) {
    try {
      fonts.push({
        name: "Bricolage Grotesque",
        data: fs.readFileSync(path.join(dir, `bricolage-grotesque-latin-${weight}-normal.woff`)),
        weight,
        style: "normal",
      });
    } catch {
      // Fall back to the built-in font rather than fail the build.
    }
  }
  return fonts;
}

/**
 * The share image for a comparison: the site's two-sided "matchup" panel,
 * drawn at build time. Used by link previews on X, LinkedIn, Slack and so on.
 */
export function matchupImage(tool: string, competitor: string, footer: string) {
  const fonts = loadFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#f5f6f8",
          fontFamily: fonts.length ? "Bricolage Grotesque" : undefined,
          fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", flex: 1, position: "relative" }}>
          <div
            style={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 90px 0 70px",
              background: "#1a3f95",
              color: "#ffffff",
            }}
          >
            <div style={{ fontSize: 28, opacity: 0.75 }}>Reviewed</div>
            <div style={{ fontSize: nameSize(tool), fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, marginTop: 8 }}>{tool}</div>
          </div>
          <div
            style={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-end",
              padding: "0 70px 0 90px",
              background: "#eceef2",
              color: "#4a5568",
            }}
          >
            <div style={{ fontSize: 28, opacity: 0.8 }}>Compared against</div>
            <div style={{ fontSize: nameSize(competitor), fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, marginTop: 8, textAlign: "right" }}>
              {competitor}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 540,
              top: 195,
              width: 120,
              height: 120,
              borderRadius: 60,
              background: "#f5b82e",
              border: "8px solid #ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
              color: "#161b26",
            }}
          >
            vs
          </div>
        </div>
        <div
          style={{
            height: 120,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 70px",
            background: "#ffffff",
            borderTop: "2px solid #d7dbe3",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 800, color: "#0f2a66" }}>
            <div style={{ display: "flex", width: 40, height: 40, borderRadius: 8, overflow: "hidden", marginRight: 16 }}>
              <div style={{ width: 20, height: 40, background: "#1a3f95" }} />
              <div style={{ width: 20, height: 40, background: "#4a5568" }} />
            </div>
            {SITE_NAME}
          </div>
          <div style={{ fontSize: 28, color: "#5b6472" }}>{footer}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, ...(fonts.length ? { fonts } : {}) },
  );
}
