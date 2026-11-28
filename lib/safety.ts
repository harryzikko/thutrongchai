import fs from 'fs';
import path from 'path';
import { SafetyPhrase, Hotline, SafetyTier } from './types';

const CONFIG_FILE = path.join(process.cwd(), 'data', 'safety_config.json');

interface SafetyConfigData {
  hotlines: Hotline[];
  phrases: SafetyPhrase[];
}

function loadSafetyConfig(): SafetyConfigData {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load safety config:', err);
  }
  return { hotlines: [], phrases: [] };
}

function saveSafetyConfig(data: SafetyConfigData): void {
  try {
    const dir = path.dirname(CONFIG_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save safety config:', err);
  }
}

/**
 * Strips Vietnamese diacritics/accents from a string while preserving letter case.
 */
export function stripDiacritics(str: string): string {
  return str
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC');
}

/**
 * Collapses runs of repeated characters to combat evasion (e.g., "chếếết" -> "chết", "muoonnn" -> "muon").
 */
export function collapseRepeated(str: string): string {
  return str.replace(/(\p{L})\1+/gu, '$1');
}

/**
 * Expands common Vietnamese teencode / slang tokens using Unicode-safe boundaries.
 */
export function expandTeencode(str: string): string {
  const teencodeMap: Record<string, string> = {
    ko: 'không',
    k: 'không',
    kh: 'không',
    hok: 'không',
    hong: 'không',
    hổng: 'không',
    mk: 'mình',
    mh: 'mình',
    dc: 'được',
    đc: 'được',
    bt: 'biết',
    j: 'gì',
    vs: 'với',
    wa: 'quá',
    cx: 'cũng',
    ng: 'người',
    thg: 'thằng',
    thng: 'thằng',
    ntn: 'như thế nào'
  };

  return str.replace(/(^|[^\p{L}\p{N}])(\p{L}+)(?=[^\p{L}\p{N}]|$)/gu, (match, prefix, word) => {
    const lower = word.toLowerCase();
    const replaced = teencodeMap[lower];
    return replaced ? prefix + replaced : match;
  });
}

/**
 * Normalizes input text for phrase comparison.
 * Produces both with-diacritics and without-diacritics clean variants.
 */
export function normalizeForSafety(rawText: string): {
  normalizedWithDiacritics: string;
  normalizedStripped: string;
  collapsedWithDiacritics: string;
  collapsedStripped: string;
} {
  const lower = rawText.toLowerCase().trim();
  const teencodeExpanded = expandTeencode(lower);
  const stripped = stripDiacritics(teencodeExpanded);

  const collapsedWithDiacritics = collapseRepeated(teencodeExpanded);
  const collapsedStripped = collapseRepeated(stripped);

  return {
    normalizedWithDiacritics: teencodeExpanded,
    normalizedStripped: stripped,
    collapsedWithDiacritics,
    collapsedStripped
  };
}

/**
 * Builds a regex to match a multi-word phrase or compound word safely across word boundaries.
 */
function buildPhraseRegex(phrase: string): RegExp {
  const words = phrase.trim().split(/\s+/);
  const escapedWords = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Match words with one or more whitespace or punctuation characters in between
  const pattern = `(^|[^\\p{L}\\p{N}])${escapedWords.join('[\\s\\p{P}]+')}([^\\p{L}\\p{N}]|$)`;
  return new RegExp(pattern, 'iu');
}

export interface SafetyEvaluationResult {
  tier: SafetyTier | null;
  matchedPhrase?: string;
  matchedCategory?: string;
  cleanText: string;
}

/**
 * Evaluates text against the safety phrase rules (Tier 1 > Tier 3 > Tier 2).
 * Strictly matches phrases, not isolated single words (unless defined as a specific compound phrase).
 */
export function evaluateSafety(text: string, customPhrases?: SafetyPhrase[]): SafetyEvaluationResult {
  if (!text || !text.trim()) {
    return { tier: null, cleanText: text };
  }

  const {
    normalizedWithDiacritics,
    normalizedStripped,
    collapsedWithDiacritics,
    collapsedStripped
  } = normalizeForSafety(text);

  const phrases = customPhrases || getSafetyPhrases().filter(p => p.enabled);

  // Check in strict priority order: Tier 1 (High Risk) -> Tier 3 (Violation) -> Tier 2 (Sensitive/Despair)
  const tiersToCheck: SafetyTier[] = [1, 3, 2];

  for (const tier of tiersToCheck) {
    const tierPhrases = phrases.filter(p => p.tier === tier);

    for (const item of tierPhrases) {
      const phrase = item.phrase.toLowerCase().trim();
      const strippedPhrase = stripDiacritics(phrase);
      const collapsedPhrase = collapseRepeated(phrase);
      const collapsedStrippedPhrase = collapseRepeated(strippedPhrase);

      // Check regex on with-diacritics and stripped variants
      const regexOriginal = buildPhraseRegex(phrase);
      const regexStripped = buildPhraseRegex(strippedPhrase);
      const regexCollapsed = buildPhraseRegex(collapsedPhrase);
      const regexCollapsedStripped = buildPhraseRegex(collapsedStrippedPhrase);

      const isMatch =
        regexOriginal.test(normalizedWithDiacritics) ||
        regexStripped.test(normalizedStripped) ||
        regexCollapsed.test(collapsedWithDiacritics) ||
        regexCollapsedStripped.test(collapsedStripped);

      if (isMatch) {
        return {
          tier,
          matchedPhrase: item.phrase,
          matchedCategory: item.category,
          cleanText: text
        };
      }
    }
  }

  return { tier: null, cleanText: text };
}

// --- Config Accessors ---
export function getHotlines(): Hotline[] {
  const config = loadSafetyConfig();
  return config.hotlines.sort((a, b) => a.priority - b.priority);
}

export function getSafetyPhrases(): SafetyPhrase[] {
  const config = loadSafetyConfig();
  return config.phrases;
}

export function addSafetyPhrase(phrase: Omit<SafetyPhrase, 'id'>): SafetyPhrase {
  const config = loadSafetyConfig();
  const newPhrase: SafetyPhrase = {
    ...phrase,
    id: 'phrase-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6)
  };
  config.phrases.push(newPhrase);
  saveSafetyConfig(config);
  return newPhrase;
}

export function updateSafetyPhrase(updated: SafetyPhrase): boolean {
  const config = loadSafetyConfig();
  const index = config.phrases.findIndex(p => p.id === updated.id);
  if (index >= 0) {
    config.phrases[index] = updated;
    saveSafetyConfig(config);
    return true;
  }
  return false;
}

export function deleteSafetyPhrase(id: string): boolean {
  const config = loadSafetyConfig();
  const initialLen = config.phrases.length;
  config.phrases = config.phrases.filter(p => p.id !== id);
  if (config.phrases.length < initialLen) {
    saveSafetyConfig(config);
    return true;
  }
  return false;
}
