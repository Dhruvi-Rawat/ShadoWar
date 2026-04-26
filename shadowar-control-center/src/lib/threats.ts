export type ThreatType = "Phishing" | "Malware" | "Suspicious" | "Safe";

export interface Threat {
  id: string;
  url: string;
  type: ThreatType;
  riskScore: number; // 0-100
  timestamp: number;
  reason: string;
  category: string;
  domain: string;
}

const SAMPLE_DOMAINS = [
  "paypa1-secure.com", "g00gle-login.net", "amaz0n-verify.io", "micros0ft-update.org",
  "bank-of-arnerica.com", "netf1ix-billing.co", "app1eid-confirm.net", "instagrarn-help.com",
  "secure-payment-gateway.xyz", "drop-box-share.cc", "linkedin-jobs.top", "fedex-tracking.click",
  "dhl-delivery-status.info", "wallet-connect-eth.app", "support-helpdesk-ms.com", "cloudfIare-cdn.net",
];

const TYPES: ThreatType[] = ["Phishing", "Malware", "Suspicious"];
const REASONS = [
  "Domain age < 24h, mimics known brand",
  "Hosted on flagged ASN, suspicious TLS cert",
  "Detected credential harvesting form",
  "JavaScript obfuscation matches known kit",
  "Redirect chain through 4 unsafe hops",
  "Typosquatting brand name detected",
  "Drops executable payload on visit",
  "Listed in 3 threat intel feeds",
];
const CATEGORIES = ["Banking", "Social", "Email", "Crypto", "E-commerce", "Cloud", "Government"];

export const randomThreat = (): Threat => {
  const domain = SAMPLE_DOMAINS[Math.floor(Math.random() * SAMPLE_DOMAINS.length)];
  const type = TYPES[Math.floor(Math.random() * TYPES.length)];
  const score = Math.floor(Math.random() * 100);
  return {
    id: Math.random().toString(36).slice(2, 10),
    url: `https://${domain}/${Math.random().toString(36).slice(2, 8)}`,
    domain,
    type,
    riskScore: score,
    timestamp: Date.now(),
    reason: REASONS[Math.floor(Math.random() * REASONS.length)],
    category: CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)],
  };
};

export const initialThreats = (n = 12): Threat[] =>
  Array.from({ length: n }, () => {
    const t = randomThreat();
    t.timestamp = Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24);
    return t;
  }).sort((a, b) => b.timestamp - a.timestamp);

export const riskColor = (score: number) => {
  if (score >= 80) return "hsl(var(--destructive))";
  if (score >= 50) return "hsl(var(--warning))";
  return "hsl(var(--primary))";
};

export const riskLabel = (score: number) => {
  if (score >= 80) return "CRITICAL";
  if (score >= 50) return "HIGH";
  if (score >= 25) return "MEDIUM";
  return "LOW";
};
