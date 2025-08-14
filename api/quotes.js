
import OpenAI from 'openai';

export const config = { runtime: 'edge' };

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'; // fallback umum

export default async function handler(request) {
  try {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const { topic = '', tone = 'netral', length = 'sedang', count = 5 } = await request.json();
    const n = Math.max(1, Math.min(Number(count) || 5, 20));
    const lengthMap = { pendek: 12, sedang: 24, panjang: 36 };
    const maxWords = lengthMap[length] ?? 24;

    const systemInstructions = `
Anda adalah penulis kutipan berbahasa Indonesia.
Tulis kutipan ORISINAL (bukan menyalin atau menisbatkan ke penulis terkenal).
Setiap kutipan 1–2 kalimat, maksimum ~${maxWords} kata, tanpa emoji.
Nada: ${tone}. Topik/tema: ${topic || 'umum'}.
Hindari SARA, ujaran kebencian, atau saran berbahaya.
Jangan menyebut atau mengklaim ini kutipan tokoh nyata; cukup teks kutipannya.`;

    const userInput = `Buat ${n} kutipan berbahasa Indonesia yang orisinal. Variasikan diksi dan ritme.`;

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    // Structured Outputs — JSON Schema
    const quotesSchema = {
      name: 'quotes_response',
      strict: true,
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          quotes: {
            type: 'array',
            minItems: 1,
            maxItems: 50,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                text: { type: 'string', minLength: 3, maxLength: 280 },
                tags: { type: 'array', items: { type: 'string' }, default: [] }
              },
              required: ['text']
            }
          }
        },
        required: ['quotes']
      }
    };

    const resp = await client.responses.create({
      model: MODEL,
      instructions: systemInstructions,
      input: userInput,
      response_format: { type: 'json_schema', json_schema: quotesSchema }
    });

    const raw = resp.output_text ?? '';
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { quotes: [{ text: raw, tags: [] }] };
    }

    return new Response(
      JSON.stringify({ ...parsed, meta: { requestId: resp._request_id ?? null, model: MODEL } }),
      { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Gagal menghasilkan kutipan', details: String(err?.message || err) }),
      { status: 500, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }
    );
  }
}
