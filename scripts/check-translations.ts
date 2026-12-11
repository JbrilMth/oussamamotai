import { BRAND_NAME } from "../lib/i18n/config";
import { enMessages } from "../lib/i18n/messages/en";
import { zhCnMessages } from "../lib/i18n/messages/zh-CN";

function flatten(
  obj: unknown,
  prefix = "",
  out: Record<string, string> = {}
): Record<string, string> {
  if (typeof obj === "string") {
    out[prefix] = obj;
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => flatten(item, `${prefix}[${idx}]`, out));
    return out;
  }
  if (obj && typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      const next = prefix ? `${prefix}.${key}` : key;
      flatten(val, next, out);
    }
  }
  return out;
}

function extractPlaceholders(str: string): string[] {
  const matches = str.match(/\{[a-zA-Z0-9_]+\}/g) || [];
  return [...new Set(matches)].sort();
}

const enFlat = flatten(enMessages);
const zhFlat = flatten(zhCnMessages);

const errors: string[] = [];

const enKeys = Object.keys(enFlat).sort();
const zhKeys = Object.keys(zhFlat).sort();

for (const key of enKeys) {
  if (!(key in zhFlat)) {
    errors.push(`Missing zh-CN key: ${key}`);
  }
}
for (const key of zhKeys) {
  if (!(key in enFlat)) {
    errors.push(`Extra zh-CN key not in en: ${key}`);
  }
}

for (const key of enKeys) {
  const enVal = enFlat[key] ?? "";
  const zhVal = zhFlat[key] ?? "";
  if (enVal.trim().length === 0) {
    errors.push(`Empty en value at: ${key}`);
  }
  if (zhVal.trim().length === 0) {
    errors.push(`Empty zh-CN value at: ${key}`);
  }

  const enPh = extractPlaceholders(enVal);
  const zhPh = extractPlaceholders(zhVal);
  if (enPh.join(",") !== zhPh.join(",")) {
    errors.push(
      `Placeholder mismatch at ${key}: en=${enPh.join(",")} vs zh-CN=${zhPh.join(",")}`
    );
  }
}

// Verify brand name preservation in metadata & bio
if (!enMessages.meta.siteTitle.includes(BRAND_NAME)) {
  errors.push(`en meta.siteTitle must include ${BRAND_NAME}`);
}
if (!zhCnMessages.meta.siteTitle.includes(BRAND_NAME)) {
  errors.push(`zh-CN meta.siteTitle must include ${BRAND_NAME}`);
}
if (!zhCnMessages.about.bio.includes(BRAND_NAME)) {
  errors.push(`zh-CN about.bio must include ${BRAND_NAME}`);
}

if (errors.length > 0) {
  console.error("Translation parity check FAILED:");
  for (const err of errors) {
    console.error(" -", err);
  }
  process.exit(1);
}

console.log(
  `Translation parity check PASSED: ${enKeys.length} keys verified across en and zh-CN.`
);
