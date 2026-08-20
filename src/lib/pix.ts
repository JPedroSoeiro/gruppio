// Builds a static Pix "Copia e Cola" payload following the BR Code / EMV QRCPS spec
// used by the Brazilian Central Bank (Bacen) for Pix QR codes.

function tlv(id: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${id}${length}${value}`;
}

// NFD-normalizing first splits accented letters into base + combining mark,
// so the alphanumeric filter below drops the accent and keeps the plain letter.
function sanitizeAscii(value: string, maxLength: number, fallback: string): string {
  const normalized = value
    .normalize("NFD")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .toUpperCase()
    .trim();
  return (normalized || fallback).slice(0, maxLength);
}

function sanitizeTxid(value: string): string {
  const normalized = value.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "");
  return (normalized || "***").slice(0, 25);
}

// CRC16/CCITT-FALSE (poly 0x1021, init 0xFFFF) as required by the Pix BR Code spec.
function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export interface BuildPixPayloadInput {
  pixKey: string;
  amount?: number;
  merchantName?: string;
  merchantCity?: string;
  txid?: string;
}

export function buildPixPayload({
  pixKey,
  amount,
  merchantName = "GRUPPIO",
  merchantCity = "SAO PAULO",
  txid = "***",
}: BuildPixPayloadInput): string {
  const merchantAccountInfo = tlv("00", "BR.GOV.BCB.PIX") + tlv("01", pixKey);
  const additionalData = tlv("05", sanitizeTxid(txid));

  const fields = [
    tlv("00", "01"),
    tlv("26", merchantAccountInfo),
    tlv("52", "0000"),
    tlv("53", "986"),
    amount && amount > 0 ? tlv("54", amount.toFixed(2)) : "",
    tlv("58", "BR"),
    tlv("59", sanitizeAscii(merchantName, 25, "GRUPPIO")),
    tlv("60", sanitizeAscii(merchantCity, 15, "SAO PAULO")),
    tlv("62", additionalData),
  ].join("");

  const payloadWithCrcPlaceholder = `${fields}6304`;
  return `${payloadWithCrcPlaceholder}${crc16(payloadWithCrcPlaceholder)}`;
}
