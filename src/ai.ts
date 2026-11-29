// Optional AI tutor (Claude). The app works fully without it, on book answers alone.
// The key is the user's own, kept only on this device, and used directly from the browser.
import Anthropic from '@anthropic-ai/sdk';
import { get, set } from 'idb-keyval';
import { CFG } from './config';
import { getState } from './store';

export const aiOn = () => { const s = getState().settings; return s.ai && !!s.apiKey; };

const RULES = `You are the tutor inside a personal math-practice app. The learner is an adult relearning math to stay sharp.
Rules:
- Stay grounded in the OpenStax section given. Use its methods, vocabulary and notation.
- Never give a full solution before the learner has attempted the problem, unless the request explicitly says they asked for it.
- Be clear and encouraging without gushing. Plain words, short sentences.
- Write math as plain text a phone can show (for example 3/4, x^2, sqrt(5), <=). No LaTeX, no markdown.`;

function htmlToText(h: string): string {
  const d = document.createElement('div');
  d.innerHTML = h.replace(/<br>/g, '\n').replace(/<\/p>/g, '\n');
  d.querySelectorAll('img').forEach((i) => i.replaceWith(`[image: ${i.alt}]`));
  d.querySelectorAll('mfrac').forEach((m) => { const [a, b] = [...m.children]; m.replaceWith(`(${a?.textContent})/(${b?.textContent})`); });
  d.querySelectorAll('msup').forEach((m) => { const [a, b] = [...m.children]; m.replaceWith(`${a?.textContent}^(${b?.textContent})`); });
  d.querySelectorAll('msqrt').forEach((m) => m.replaceWith(`sqrt(${m.textContent})`));
  return (d.textContent ?? '').replace(/[ \t]+/g, ' ').trim();
}

export type Ctx = { section: string; skill: string; question: string; instruction?: string; bookAnswer?: string };
const describe = (c: Ctx) =>
  `OpenStax section: ${c.section}\nSkill: ${c.skill}\n${c.instruction ? `Instruction: ${htmlToText(c.instruction)}\n` : ''}Problem: ${htmlToText(c.question)}${c.bookAnswer ? `\nBook answer: ${htmlToText(c.bookAnswer)}` : ''}`;

type Schema = Record<string, unknown>;
async function ask<T>(prompt: string, schema: Schema, image?: { data: string; type: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' }): Promise<T> {
  const client = new Anthropic({ apiKey: getState().settings.apiKey, dangerouslyAllowBrowser: true });
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (image) content.push({ type: 'image', source: { type: 'base64', media_type: image.type, data: image.data } });
  content.push({ type: 'text', text: prompt });
  const res = await client.beta.messages.create({
    model: CFG.aiModel,
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: RULES,
    output_config: { effort: 'low', format: { type: 'json_schema', schema } },
    messages: [{ role: 'user', content }],
  });
  if (res.stop_reason === 'refusal') throw new Error('The tutor declined to answer this one.');
  if (res.stop_reason === 'max_tokens') throw new Error('The tutor’s answer was cut off. Try again.');
  const text = res.content.find((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')?.text;
  if (!text) throw new Error('The tutor returned nothing.');
  return JSON.parse(text) as T;
}

export function aiError(e: unknown): string {
  if (e instanceof Anthropic.AuthenticationError) return 'The API key was not accepted. Check it in Settings.';
  if (e instanceof Anthropic.RateLimitError) return 'The tutor is busy (rate limit). Try again in a minute.';
  if (e instanceof Anthropic.APIConnectionError) return 'Could not reach the tutor. Check your connection.';
  if (e instanceof Anthropic.APIError) return `The tutor had a problem (${e.status ?? 'error'}).`;
  return e instanceof Error ? e.message : 'The tutor had a problem.';
}

async function cached<T>(key: string, make: () => Promise<T>): Promise<T> {
  const hit = await get<T>(`ai:${key}`).catch(() => undefined);
  if (hit) return hit;
  const v = await make();
  set(`ai:${key}`, v).catch(() => {});
  return v;
}

const obj = (properties: Schema, required: string[]): Schema => ({ type: 'object', properties, required, additionalProperties: false });
const str = { type: 'string' };

export type AiStep = { step: string; why: string };
/** Step-by-step solution for this exact problem, each step with a "Why:" line. Shown one step at a time. */
export const solutionSteps = (id: string, c: Ctx) => cached(`steps:${id}`, async () =>
  (await ask<{ steps: AiStep[] }>(
    `${describe(c)}\n\nThe learner has attempted this and asked to see steps. Write the solution as 2 to 7 short steps in the method this section teaches. For each step give "step" (what is done, with the resulting math) and "why" (one sentence on why that move is valid or useful).`,
    obj({ steps: { type: 'array', items: obj({ step: str, why: str }, ['step', 'why']) } }, ['steps']),
  )).steps);

/** A "Why:" line for each step of a book worked example. */
export const whyLines = (id: string, c: Ctx, steps: string[]) => cached(`why:${id}`, async () =>
  (await ask<{ why: string[] }>(
    `${describe(c)}\n\nThis is a worked example from the book. Its steps:\n${steps.map((s, i) => `${i + 1}. ${htmlToText(s)}`).join('\n')}\n\nFor each step, write one sentence saying why that step is valid or why it is the useful move. Return exactly ${steps.length} sentences, in order.`,
    obj({ why: { type: 'array', items: str } }, ['why']),
  )).why);

/** A ladder of hints, from a gentle nudge to the first concrete step. Never the answer. */
export const hintLadder = (id: string, c: Ctx) => cached(`hints:${id}`, async () =>
  (await ask<{ hints: string[] }>(
    `${describe(c)}\n\nWrite a ladder of 3 hints for this problem: first a nudge about what kind of problem it is, then which idea to use, then the first concrete step. Do not reveal the final answer.`,
    obj({ hints: { type: 'array', items: str } }, ['hints']),
  )).hints);

export type Check = { correct: boolean; feedback: string };
/** Grade a typed answer or a photo of handwritten work; explain the first mistake found. */
export const checkWork = (c: Ctx, typed: string, image?: { data: string; type: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' }) =>
  ask<Check>(
    `${describe(c)}\n\n${image ? 'The image is a photo of the learner’s handwritten work.' : ''}${typed ? ` The learner’s typed answer: ${typed}` : ''}\n\nDecide whether the final answer is correct${c.bookAnswer ? ' (equivalent forms of the book answer count)' : ''}. In "feedback": if it is correct, say so in one sentence. If not, explain the first mistake you find and point toward the next step, without giving the final answer.`,
    obj({ correct: { type: 'boolean' }, feedback: str }, ['correct', 'feedback']), image);

/** Feedback on a one-sentence explanation. */
export const explainFeedback = (c: Ctx, concept: string, answer: string) =>
  ask<Check>(
    `OpenStax section: ${c.section}\nSkill: ${c.skill}\nKey idea from the book: ${htmlToText(concept)}\n\nThe learner was asked to explain this idea in one sentence and wrote: "${answer}"\n\nSet "correct" to true if the explanation shows the idea is understood, even if informal. Give two sentences of feedback at most: what is right, and what to sharpen.`,
    obj({ correct: { type: 'boolean' }, feedback: str }, ['correct', 'feedback']));

export type Applied = { domain: string; problem: string; answer: string; solution: string };
/** One real-world problem from the learner's world: IT, music or money. */
export const applyProblem = (id: string, c: Ctx) => cached(`apply:${id}:${new Date().toISOString().slice(0, 7)}`, () =>
  ask<Applied>(
    `${describe(c)}\n\nWrite one real-world problem that uses exactly this skill, set in one of: IT work (networks, storage, uptime, scripts), music (tempo, intervals, rhythm, gear), or money (budgets, interest, prices). Keep the numbers friendly. Give "domain", the "problem", the final "answer" in a form the learner could type, and a short "solution".`,
    obj({ domain: str, problem: str, answer: str, solution: str }, ['domain', 'problem', 'answer', 'solution'])));

export const testKey = () => ask<{ ok: boolean }>('Reply with ok set to true.', obj({ ok: { type: 'boolean' } }, ['ok']));

export async function fileToImage(file: File): Promise<{ data: string; type: 'image/jpeg' }> {
  // downscale so a phone photo stays small
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height);
  return { data: cv.toDataURL('image/jpeg', 0.85).split(',')[1], type: 'image/jpeg' };
}
