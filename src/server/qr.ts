import "server-only";
import QRCode from "qrcode";

/**
 * QR codes for join links, rendered on the server so the link never goes to
 * a third-party QR service. Error correction "M" survives a printed poster
 * that gets a little crumpled.
 */

/** PNG as a data URL: shown on screen, on the poster, and offered as a download. */
export async function qrPngDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, { errorCorrectionLevel: "M", margin: 2, width: 1024 });
}
