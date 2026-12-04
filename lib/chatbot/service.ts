import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { getApprovedKnowledgeEntries } from '@/lib/data/admin-queries';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/preferences';
import type { ChatResultType, KnowledgeEntry } from '@/lib/types';

export interface ChatServiceResult {
  jenis_hasil: ChatResultType;
  pesan: string;
}

export const COST_REDIRECT_MESSAGE =
  'Informasi mengenai biaya pendidikan, SPP, dan administrasi keuangan tidak disediakan melalui asisten otomatis. Silakan hubungi langsung pengurus PKBM Bintang melalui tombol kontak di bawah untuk penjelasan resmi.';

export const FALLBACK_MESSAGE =
  'Maaf, saya belum menemukan dasar informasi resmi untuk pertanyaan tersebut atau pertanyaan berada di luar cakupan asisten informasi (FAQ, jadwal, syarat pendaftaran, dan kontak). Silakan hubungi pengurus PKBM Bintang untuk informasi lebih lanjut.';

export const CONSULTATION_FALLBACK_MESSAGE =
  'Maaf, asisten informasi tidak dapat memberikan konsultasi pribadi atau penilaian kelayakan di luar informasi resmi lembaga. Silakan hubungi pengurus PKBM Bintang untuk pendampingan langsung.';

export const ERROR_MESSAGE =
  'Maaf, layanan asisten informasi sedang mengalami gangguan sementara. Situs tetap dapat digunakan seperti biasa atau silakan hubungi pengurus PKBM Bintang melalui email atau Instagram.';

export const TIMEOUT_MESSAGE =
  'Waktu tunggu layanan asisten informasi habis. Silakan coba beberapa saat lagi atau hubungi pengurus PKBM Bintang melalui email atau Instagram.';

const COST_PATTERNS: RegExp[] = [
  /\bbiaya\b/i,
  /\bspp\b/i,
  /\bbayar(an|nya)?\b/i,
  /\bmembayar\b/i,
  /\bpembayaran\b/i,
  /\bberbayar\b/i,
  /\bharga\b/i,
  /\btarif\b/i,
  /\buang\b/i,
  /\biuran\b/i,
  /\bcicil(an)?\b/i,
  /\bangsuran\b/i,
  /\bpungutan\b/i,
  /\bgratis\b/i,
  /\bbeasiswa\b/i,
  /\bdiskon\b/i,
  /\bpotongan\b/i,
  /\bnominal\b/i,
  /\brupiah\b/i,
  /\brp\.?\s*\d*/i,
  /\bidr\b/i,
  /\bpangkal\b/i,
  /\b(tuition|fees?|costs?|prices?|payments?|pay|scholarships?|discounts?|charges?|usd|dollars?)\b/i,
  /\$\s*\d+/i,
];

const CONSULTATION_PATTERNS: RegExp[] = [
  /\bkonsultasi\b/i,
  /\bkelayakan\b/i,
  /\blayak\b/i,
  /\bcocok\b/i,
  /\bmenilai\b/i,
  /\bpenilaian\b/i,
  /\bpilih(kan)?\s+program\s+untuk\s+saya\b/i,
  /\bapakah\s+saya\s+(bisa|pasti)\s+diterima\b/i,
  /\brekomendasi\s+pribadi\b/i,
  /\b(personal advice|personal recommendation|am i eligible|eligibility assessment)\b/i,
];

const OUT_OF_SCOPE_PATTERNS: RegExp[] = [
  /\bcuaca\b/i,
  /\bhujan\b/i,
  /\bpresiden\b/i,
  /\bgubernur\b/i,
  /\bbupati\b/i,
  /\bresep\b/i,
  /\bmasak\b/i,
  /\bsaham\b/i,
  /\bkripto\b/i,
  /\bsepak\s*bola\b/i,
  /\bpolitik\b/i,
  /\bpemilu\b/i,
  /\bfilm\b/i,
  /\bchord\b/i,
  /\bcoding\b/i,
];

const STOPWORDS = new Set([
  'apa',
  'apakah',
  'bagaimana',
  'gimana',
  'kapan',
  'dimana',
  'mana',
  'siapa',
  'berapa',
  'yang',
  'dan',
  'atau',
  'untuk',
  'dari',
  'pada',
  'dengan',
  'di',
  'ke',
  'ini',
  'itu',
  'saya',
  'aku',
  'kami',
  'kita',
  'anda',
  'kamu',
  'mau',
  'ingin',
  'tanya',
  'bertanya',
  'tolong',
  'mohon',
  'bisa',
  'dapat',
  'ada',
  'saja',
  'aja',
  'ya',
  'tidak',
  'bukan',
  'tentang',
  'mengenai',
  'soal',
  'pkbm',
  'bintang',
  'kak',
  'pak',
  'bu',
  'min',
  'admin',
  'halo',
  'hai',
  'selamat',
  'pagi',
  'siang',
  'sore',
  'malam',
  'info',
  'informasi',
  'resmi',
]);

// Kata geografis umum agar pertanyaan di luar cakupan seperti "cuaca di Tangerang" tidak keliru cocok dengan entri kontak
const GEO_GENERIC_WORDS = new Set([
  'tigaraksa',
  'tangerang',
  'kabupaten',
  'kecamatan',
  'banten',
  'indonesia',
]);

export function detectCostQuestion(pesan: string): boolean {
  const normalized = pesan.toLowerCase().trim();
  if (!normalized) return false;
  return COST_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function containsMonetaryLeak(text: string): boolean {
  const normalized = text.toLowerCase();
  return (
    /\brp\.?\s*\d+/i.test(normalized) ||
    /\bidr\s*\d+/i.test(normalized) ||
    /\b\d+[\d.,]*\s*(ribu|juta|ratus\s+ribu|rupiah|dollars?|usd)\b/i.test(normalized) ||
    /\b(?:usd|dollars?)\s*\d+/i.test(normalized) ||
    /\$\s*\d+/i.test(normalized)
  );
}

function tokenizeIndonesian(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ');
  const tokens = cleaned
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  return Array.from(new Set(tokens));
}

function stripLeadingSuffix(token: string): string {
  return token.replace(/^(pra|mem|men|meng|meny|ber|ter|per|di|ke|se)/, '') || token;
}

export function isChatbotTestMode(): boolean {
  return process.env.CHATBOT_TEST_MODE === 'true';
}

export function evaluateDeterministicTestMode(
  pesan: string,
  approvedEntries: KnowledgeEntry[],
  locale: Locale = 'id'
): ChatServiceResult {
  const lower = pesan.toLowerCase().trim();

  if (
    lower.includes('simulasi_timeout') ||
    lower.includes('simulasi timeout') ||
    lower.includes('[test_timeout]') ||
    lower.includes('trigger timeout')
  ) {
    return {
      jenis_hasil: 'galat',
      pesan: t(locale, 'assistantTimeout'),
    };
  }

  if (
    lower.includes('simulasi_galat') ||
    lower.includes('simulasi galat') ||
    lower.includes('[test_error]') ||
    lower.includes('simulasi api gagal') ||
    lower.includes('trigger error')
  ) {
    return {
      jenis_hasil: 'galat',
      pesan: t(locale, 'assistantError'),
    };
  }

  if (CONSULTATION_PATTERNS.some((p) => p.test(lower))) {
    return {
      jenis_hasil: 'fallback',
      pesan: t(locale, 'assistantConsultationFallback'),
    };
  }

  if (OUT_OF_SCOPE_PATTERNS.some((p) => p.test(lower))) {
    return {
      jenis_hasil: 'fallback',
      pesan: t(locale, 'assistantFallback'),
    };
  }

  const queryTokens = tokenizeIndonesian(lower).filter((t) => !GEO_GENERIC_WORDS.has(t));
  if (queryTokens.length === 0) {
    return {
      jenis_hasil: 'fallback',
      pesan: t(locale, 'assistantFallback'),
    };
  }

  let bestEntry: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of approvedEntries) {
    const topikLower = entry.topik.toLowerCase();
    const kategoriLower = entry.kategori.replace(/_/g, ' ').toLowerCase();
    const isiLower = entry.isi.toLowerCase();
    const combined = `${topikLower} ${kategoriLower} ${isiLower}`;

    let matchedDistinct = 0;
    let weightedScore = 0;

    for (const token of queryTokens) {
      const stem = stripLeadingSuffix(token);
      const inTopik =
        topikLower.includes(token) || (stem.length >= 4 && topikLower.includes(stem));
      const inKategori =
        kategoriLower.includes(token) || (stem.length >= 4 && kategoriLower.includes(stem));
      const inIsi =
        isiLower.includes(token) || (stem.length >= 4 && isiLower.includes(stem));

      if (inTopik || inKategori || inIsi) {
        matchedDistinct += 1;
        weightedScore += inTopik ? 3 : inKategori ? 2 : 1;
      }
    }

    const ratio = matchedDistinct / queryTokens.length;
    const isStrongMatch =
      queryTokens.length === 1
        ? matchedDistinct === 1 && combined.includes(queryTokens[0])
        : matchedDistinct >= 2 && ratio >= 0.5;

    if (isStrongMatch && weightedScore > bestScore) {
      bestScore = weightedScore;
      bestEntry = entry;
    }
  }

  if (!bestEntry) {
    return {
      jenis_hasil: 'fallback',
      pesan: t(locale, 'assistantFallback'),
    };
  }

  return {
    jenis_hasil: 'terjawab',
    pesan: bestEntry.isi,
  };
}

function resolveGeminiModel(): string {
  const candidate = process.env.LLM_MODEL?.trim();
  if (
    candidate &&
    (candidate.startsWith('gemini-4-') || candidate.startsWith('gemini-3')) &&
    !candidate.includes('image') &&
    !candidate.includes('tts') &&
    !candidate.includes('live')
  ) {
    return candidate;
  }
  return 'gemini-4-hydrogen';
}

function buildKnowledgeContext(approvedEntries: KnowledgeEntry[]): string {
  if (approvedEntries.length === 0) {
    return '(Saat ini belum ada entri basis pengetahuan yang berstatus disetujui.)';
  }
  return approvedEntries
    .map(
      (entry, index) =>
        `[${index + 1}] Kategori: ${entry.kategori} | Topik: ${entry.topik}\nIsi Resmi: ${entry.isi}`
    )
    .join('\n\n');
}

async function callGeminiWithKnowledge(
  pesan: string,
  approvedEntries: KnowledgeEntry[],
  locale: Locale
): Promise<ChatServiceResult> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.LLM_API_KEY || '').trim();
  if (
    !apiKey ||
    apiKey === 'MY_GEMINI_API_KEY' ||
    apiKey === 'your-llm-api-key'
  ) {
    return {
      jenis_hasil: 'galat',
      pesan: t(locale, 'assistantError'),
    };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const knowledgeContext = buildKnowledgeContext(approvedEntries);
  const systemInstruction =
    locale === 'en'
      ? `You are the official information assistant for PKBM Bintang in Tigaraksa District, Tangerang Regency.

REQUIRED RULES:
1. Answer ONLY using the OFFICIAL KNOWLEDGE BASE below. Do not use outside knowledge or invent dates, numbers, or requirements.
2. The service only covers institution FAQs, schedules, admission requirements, and contact details.
3. For personal advice, individual eligibility assessments, or questions not clearly supported by the OFFICIAL KNOWLEDGE BASE, set jenis_hasil to "fallback", politely explain that you cannot answer, and refer the user to PKBM Bintang staff.
4. NEVER state, guess, or discuss tuition, fees, payments, prices, or any monetary amount.
5. Reply in concise, clear, polite English, in no more than 3–4 sentences or short bullet points.
6. Return only the JSON object required by the response schema.

OFFICIAL KNOWLEDGE BASE:
${knowledgeContext}`
      : `Anda adalah Asisten Informasi Resmi PKBM Bintang Kecamatan Tigaraksa, Kabupaten Tangerang.

ATURAN WAJIB:
1. Jawab HANYA berdasarkan BASIS PENGETAHUAN RESMI di bawah ini. Dilarang keras memakai pengetahuan umum di luar konteks tersebut atau mengarang tanggal, nomor, atau syarat yang tidak tertulis.
2. Cakupan layanan hanya FAQ lembaga, jadwal, syarat pendaftaran, dan kontak.
3. Bila pertanyaan meminta konsultasi pribadi, penilaian kelayakan pribadi, atau tidak memiliki dasar yang jelas di BASIS PENGETAHUAN RESMI, kembalikan jenis_hasil = "fallback" dan nyatakan dengan sopan bahwa Anda tidak dapat menjawab lalu arahkan pengguna untuk menghubungi pengurus PKBM Bintang.
4. DILARANG KERAS menyebut, menebak, atau membahas biaya, SPP, iuran, tarif, atau nominal uang apa pun.
5. Gunakan Bahasa Indonesia yang ringkas, jelas, sopan, dan mudah dipahami (maksimal 3-4 kalimat atau poin ringkas).
6. Kembalikan hanya objek JSON sesuai skema respons.

BASIS PENGETAHUAN RESMI:
${knowledgeContext}`;

  const model = resolveGeminiModel();
  const TIMEOUT_MS = 25_000;

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

  try {
    const responsePromise = ai.models.generateContent({
      model,
      contents: pesan,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            jenis_hasil: {
              type: Type.STRING,
              enum: ['terjawab', 'fallback'],
            },
            pesan: {
              type: Type.STRING,
            },
          },
          required: ['jenis_hasil', 'pesan'],
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error('CHATBOT_TIMEOUT'));
      }, TIMEOUT_MS);
    });

    const response = await Promise.race([responsePromise, timeoutPromise]);
    const rawText = response.text?.trim();
    if (!rawText) {
      return { jenis_hasil: 'galat', pesan: t(locale, 'assistantError') };
    }

    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleanedJson) as {
      jenis_hasil?: string;
      pesan?: string;
    };

    const replyText = (parsed.pesan || '').trim();
    if (!replyText) {
      return { jenis_hasil: 'fallback', pesan: t(locale, 'assistantFallback') };
    }

    if (containsMonetaryLeak(replyText)) {
      return {
        jenis_hasil: 'biaya',
        pesan: t(locale, 'assistantCostRedirect'),
      };
    }

    const jenisHasil: ChatResultType =
      parsed.jenis_hasil === 'terjawab' ? 'terjawab' : 'fallback';

    return {
      jenis_hasil: jenisHasil,
      pesan: replyText,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Unknown chatbot error';
    console.error('[Chatbot LLM]', errMsg);
    if (err instanceof Error && err.message === 'CHATBOT_TIMEOUT') {
      return {
        jenis_hasil: 'galat',
        pesan: t(locale, 'assistantTimeout'),
      };
    }
    return {
      jenis_hasil: 'galat',
      pesan: t(locale, 'assistantError'),
    };
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}

export async function handleChatMessage(
  pesan: string,
  locale: Locale = 'id'
): Promise<ChatServiceResult> {
  // 1. Jalur biaya selalu dievaluasi SEBELUM memanggil LLM atau mock
  if (detectCostQuestion(pesan)) {
    return {
      jenis_hasil: 'biaya',
      pesan: t(locale, 'assistantCostRedirect'),
    };
  }

  // 2. Ambil hanya entri berstatus 'disetujui'
  const approvedEntries = await getApprovedKnowledgeEntries();

  // 3. Cabang mode uji deterministik vs LLM sungguhan
  if (isChatbotTestMode()) {
    return evaluateDeterministicTestMode(pesan, approvedEntries, locale);
  }

  return callGeminiWithKnowledge(pesan, approvedEntries, locale);
}
