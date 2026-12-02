import { Platform, Share } from "react-native";
import { currentLang, translate } from "./i18n";
import type { OracleCast } from "./oracle";
export type OracleCardOptions = {
  closing?: boolean;
  includePersonalQuote?: boolean;
};
const esc = (s: string) =>
  s.replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
/** Crisp public-safe one-sentence quote for the card preview, clipboard, and 9:16 Story export. */
export function hexagramQuote(cast: OracleCast): string {
  if (!cast.basis) return "";
  const language = currentLang();
  const meaning = translate(language, cast.basis.primary.meaning).trim();
  const match = meaning.match(/^.+?[.!?。！？](?=\s|$)/);
  return (match ? match[0] : meaning).trim();
}
/** Only approved public fields enter the export; questions, notes and context are excluded. */
export function oracleCardSvg(
  cast: OracleCast,
  options: OracleCardOptions = {},
): string {
  if (!cast.basis) return "";
  if (options.closing) return closingCardSvg(cast, options);
  const source = cast.basis.primary;
  const shift = cast.basis.transformation;
  const language = currentLang();
  const h = {
    ...source,
    name: translate(language, source.name),
    keyword: translate(language, source.keyword),
    meaning: hexagramQuote(cast),
  };
  const lines = [...h.bits]
    .map((b, i) => {
      const y = 760 - i * 52;
      const isMoving = cast.basis!.moving.includes(i + 1);
      const fill = isMoving ? "#F3D9A4" : "#E8C8A0";
      return b === "1"
        ? '<rect x="340" y="' + y + '" width="400" height="18" rx="4" fill="' + fill + '"/>'
        : '<rect x="340" y="' +
            y +
            '" width="170" height="18" rx="4" fill="' +
            fill +
            '"/><rect x="570" y="' +
            y +
            '" width="170" height="18" rx="4" fill="' +
            fill +
            '"/>';
    })
    .join("");
  const quoteText = `“${h.meaning}”`;
  const chinese = /[\u3400-\u9FFF]/.test(quoteText);
  const words = chinese ? Array.from(quoteText) : quoteText.split(" ");
  const rows: string[] = [];
  let line = "";
  const separator = chinese ? "" : " ";
  for (const word of words) {
    const next = line + (line ? separator : "") + word;
    if (line && next.length > (chinese ? 20 : 34)) {
      rows.push(line);
      line = word;
    } else line = next;
  }
  if (line) rows.push(line);
  const shiftBadge = shift
    ? ` · ${translate(language, "SHIFTING TO")} ${String(shift.number).padStart(2, "0")}`
    : "";
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">' +
    '<defs><radialGradient id="g" cx="50%" cy="32%" r="72%"><stop offset="0%" stop-color="#352349"/><stop offset="100%" stop-color="#110C1A"/></radialGradient></defs>' +
    '<rect width="1080" height="1920" fill="url(#g)"/><rect x="55" y="55" width="970" height="1810" rx="28" stroke="#71536F" stroke-opacity="0.7" fill="none"/><circle cx="540" cy="630" r="330" fill="none" stroke="#E8C8A0" stroke-opacity="0.32"/><circle cx="540" cy="630" r="385" fill="none" stroke="#71536F" stroke-opacity="0.45"/><text x="540" y="185" text-anchor="middle" fill="#E8C8A0" font-family="Georgia" font-size="34" letter-spacing="9">ORACLE ONE</text>' +
    lines +
    '<text x="540" y="1065" text-anchor="middle" fill="#C1B5CF" font-family="sans-serif" font-size="23" letter-spacing="6">' +
    translate(language, "HEXAGRAM") +
    " " +
    String(h.number).padStart(2, "0") +
    esc(shiftBadge) +
    '</text><text x="540" y="1172" text-anchor="middle" fill="#FAF1FA" font-family="Georgia" font-size="66">' +
    esc(h.name) +
    '</text><text x="540" y="1240" text-anchor="middle" fill="#E8C8A0" font-family="Georgia" font-size="32" letter-spacing="3">' +
    esc(h.keyword.toUpperCase()) +
    "</text>" +
    '<line x1="460" y1="1296" x2="620" y2="1296" stroke="#71536F" stroke-width="2"/>' +
    rows
      .map(
        (r, i) =>
          '<text x="540" y="' +
          (1385 + i * 54) +
          '" text-anchor="middle" fill="#FAF1FA" font-family="Georgia" font-style="italic" font-size="36">' +
          esc(r) +
          "</text>",
      )
      .join("") +
    '<text x="540" y="1725" text-anchor="middle" fill="#E8C8A0" font-family="sans-serif" font-size="20" letter-spacing="5">' +
    esc(translate(language, "AN ANCIENT DECISION RITUAL")) +
    '</text><text x="540" y="1770" text-anchor="middle" fill="#C1B5CF" font-family="sans-serif" font-size="18">' +
    translate(
      language,
      "For adults 18+. Entertainment and personal reflection.",
    ) +
    "</text></svg>";
  return svg;
}
export async function shareOracle(
  cast: OracleCast,
  nativePng?: () => Promise<string>,
  options: OracleCardOptions = {},
) {
  if (!cast.basis) return;
  const h = cast.basis.primary;
  if (Platform.OS !== "web") {
    if (!nativePng) {
      await Share.share({
        message: "ORACLE ONE · " + h.name + "\n" + h.meaning,
      });
      return;
    }
    const FileSystem = await import("expo-file-system/legacy");
    const Sharing = await import("expo-sharing");
    if (!(await Sharing.isAvailableAsync()))
      throw new Error("Sharing is not available on this device.");
    if (!FileSystem.cacheDirectory)
      throw new Error("Image storage is not available on this device.");
    const uri = FileSystem.cacheDirectory + "oracle-one-" + h.number + ".png";
    await FileSystem.writeAsStringAsync(uri, await nativePng(), {
      encoding: FileSystem.EncodingType.Base64,
    });
    try {
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        UTI: "public.png",
        dialogTitle: "Share your oracle card",
      });
    } finally {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    }
    return;
  }
  const svg = oracleCardSvg(cast, options);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () =>
        reject(new Error("Image export failed. Please try again."));
    });
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser does not support image export.");
    ctx.drawImage(img, 0, 0);
    const png = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.download = "oracle-one-" + h.number + ".png";
    a.href = png;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Closing cards use public editorial words unless the user explicitly includes the personal prompt. */
function closingCardSvg(cast: OracleCast, options: OracleCardOptions) {
  const h = cast.basis!.primary;
  const lang = currentLang();
  const t = (text: string) => esc(translate(lang, text));
  const accent = cast.topic === "love" ? "#EAC3D9" : "#EBD3AA";
  const quote =
    options.includePersonalQuote && cast.premium
      ? cast.premium.reflection
      : translate(lang, h.meaning);
  const chinese = /[\u3400-\u9FFF]/.test(quote);
  const rows: string[] = [];
  let line = "";
  for (const word of chinese
    ? Array.from(quote)
    : quote
        .split(/\s+/)
        .flatMap((w) => (w.length > 40 ? w.match(/.{1,40}/gu)! : [w]))) {
    const next = line + (line && !chinese ? " " : "") + word;
    if (line && next.length > (chinese ? 24 : 43)) {
      rows.push(line);
      line = word;
    } else line = next;
  }
  if (line) rows.push(line);
  const lines = [...h.bits]
    .map((b, i) => {
      const y = 764 - i * 47;
      return b === "1"
        ? `<rect x="383" y="${y}" width="314" height="13" rx="2" fill="${accent}"/>`
        : `<rect x="383" y="${y}" width="132" height="13" rx="2" fill="${accent}"/><rect x="565" y="${y}" width="132" height="13" rx="2" fill="${accent}"/>`;
    })
    .join("");
  const date = new Date(cast.createdAt).toLocaleDateString(lang, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const lineStep = Math.min(37, Math.floor(365 / Math.max(rows.length, 1)));
  const quoteSize = Math.min(27, lineStep * 0.8);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><radialGradient id="sky"><stop stop-color="#4A315A"/><stop offset="1" stop-color="#160F23"/></radialGradient><radialGradient id="pearl" cx="30%" cy="22%" r="82%"><stop stop-color="#FFF9E9"/><stop offset=".3" stop-color="#DDCEE7"/><stop offset=".65" stop-color="#8C78A0"/><stop offset="1" stop-color="#382743"/></radialGradient></defs>
  <rect width="1080" height="1920" fill="url(#sky)"/><rect x="44" y="44" width="992" height="1832" rx="45" stroke="${accent}" stroke-opacity=".32" fill="none"/>
  <text x="540" y="169" text-anchor="middle" fill="${accent}" font-family="Georgia" font-size="31" letter-spacing="9">ORACLE ONE</text>
  <text x="540" y="236" text-anchor="middle" fill="#CDBED7" font-family="sans-serif" font-size="23">${t("THE RETURNING LIGHT")}</text>
  <circle cx="540" cy="646" r="343" fill="none" stroke="${accent}" stroke-opacity=".22"/><circle cx="540" cy="646" r="317" fill="none" stroke="${accent}" stroke-opacity=".6"/>
  <ellipse cx="540" cy="646" rx="377" ry="123" transform="rotate(-28 540 646)" fill="none" stroke="${accent}" stroke-opacity=".3"/>
  <circle cx="540" cy="646" r="267" fill="url(#pearl)" stroke="${accent}" stroke-width="2"/><circle cx="540" cy="646" r="191" fill="#271A38" fill-opacity=".77" stroke="${accent}" stroke-opacity=".5"/>${lines}
  <path d="M540 284 546 300 540 316 534 300Z M540 976 546 992 540 1008 534 992Z" fill="${accent}"/>
  <text x="540" y="1085" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="23">${t("HEXAGRAM")} ${h.number.toString().padStart(2, "0")}</text>
  <text x="540" y="1173" text-anchor="middle" fill="#FFF5F5" font-family="Georgia" font-size="61">${t(h.name)}</text>
  <text x="540" y="1237" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="24">${t(cast.topic === "love" ? "Love & Connection" : "Wealth & Career")} · ${esc(date)}</text>
  ${rows
    .map(
      (row, i) =>
        `<text x="540" y="${1340 + i * lineStep}" text-anchor="middle" fill="#E4D8E9" font-family="sans-serif" font-size="${quoteSize}">${esc(row)}</text>`,
    )
    .join("")}
  <text x="540" y="1785" text-anchor="middle" fill="${accent}" font-family="Georgia" font-size="26">${t("The next step is yours.")}</text>
  <text x="540" y="1830" text-anchor="middle" fill="#B9A8C6" font-family="sans-serif" font-size="16">${t("For adults 18+. Entertainment and personal reflection.")}</text></svg>`;
}
