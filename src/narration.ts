// Narration: picks the most natural voice on the device, fixes how tech terms are pronounced,
// speaks sentence by sentence (smoother pauses, and avoids long-utterance cut-offs in some
// browsers), and plays pre-recorded audio instead when a lesson ships it.

/** Spoken forms for terms speech engines get wrong. Whole words, case-sensitive unless noted. */
const LEXICON: [RegExp, string][] = [
  [/\bk8s\b/gi, 'kubernetes'],
  [/\bkubectl\b/g, 'cube control'],
  [/\bnginx\b/gi, 'engine X'],
  [/\bOAuth\b/g, 'oh auth'],
  [/\bPKCE\b/g, 'pixie'],
  [/\bJSON\b/g, 'jason'],
  [/\bYAML\b/g, 'yammel'],
  [/\bSQL\b/g, 'sequel'],
  [/\bNoSQL\b/g, 'no sequel'],
  [/\bLLMs\b/g, 'L L Ms'],
  [/\bLLM\b/g, 'L L M'],
  [/\bQLoRA\b/g, 'Q lora'],
  [/\bLoRA\b/g, 'lora'],
  [/\bRLHF\b/g, 'R L H F'],
  [/\bDPO\b/g, 'D P O'],
  [/\bMCP\b/g, 'M C P'],
  [/\bRAG\b/g, 'rag'],
  [/\bAKS\b/g, 'A K S'],
  [/\bTTL\b/g, 'T T L'],
  [/\bCI\/CD\b/g, 'C I C D'],
  [/\bCRUD\b/g, 'crud'],
  [/\bGUID\b/g, 'goo-id'],
  [/\bUUID\b/g, 'U U I D'],
  [/\bRU\/s\b/g, 'request units per second'],
  [/\bRUs\b/g, 'request units'],
  [/\bp(50|90|95|99)\b/g, 'p $1'],
  [/(\d)\s?ms\b/g, '$1 milliseconds'],
  [/(\d(?:\.\d+)?)k\b/g, '$1 thousand'],
  [/(\d)\s?×/g, '$1 times'],
  [/→/g, ' to '],
  [/\be\.g\./g, 'for example'],
  [/\bi\.e\./g, 'that is'],
  [/\bvs\.?\b/g, 'versus'],
  [/\bGitOps\b/g, 'git ops'],
  [/\bDevOps\b/g, 'dev ops'],
  [/\bMLOps\b/g, 'M L ops'],
  [/\bAIOps\b/g, 'A I ops'],
  [/\bSaaS\b/g, 'sass'],
  [/\bHTTPS\b/g, 'H T T P S'],
  [/\b0-RTT\b/g, 'zero R T T'],
  [/\b1-RTT\b/g, 'one R T T'],
];

/** The text a speech engine should say for a narration line. */
export function spokenForm(text: string) {
  let out = text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
  for (const [re, say] of LEXICON) out = out.replace(re, say);
  return out.replace(/\s{2,}/g, ' ').trim();
}

/** Splits narration into sentences so each utterance is short and pauses fall naturally. */
export function sentences(text: string) {
  return text.match(/[^.!?]+(?:[.!?]+["”’)]*|$)/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
}

/** Ranks the device's voices: natural/neural/premium English voices first. */
export function rankVoices(voices: SpeechSynthesisVoice[], prefix = 'en') {
  const score = (v: SpeechSynthesisVoice) => {
    let sc = 0;
    if (!v.lang.toLowerCase().startsWith(prefix)) return -100;
    if (/natural|neural|premium|enhanced/i.test(v.name)) sc += 40;
    if (/online/i.test(v.name)) sc += 15;
    if (/google/i.test(v.name)) sc += 12;
    if (/samantha|daniel|serena|karen|moira|ava|allison|aria|jenny|guy|sonia|ryan/i.test(v.name)) sc += 10;
    if (/^en-(us|gb)/i.test(v.lang)) sc += 5;
    if (/compact|espeak|robot/i.test(v.name)) sc -= 30;
    return sc;
  };
  return [...voices].sort((a, b) => score(b) - score(a));
}

/**
 * Speaks text through the browser, sentence by sentence. Resolves when done or cancelled.
 * `isCurrent` lets the caller stop the remaining sentences when the scene changes.
 */
export function speakSentences(text: string, opts: { voice?: SpeechSynthesisVoice; rate: number; isCurrent: () => boolean }): Promise<void> {
  const parts = sentences(spokenForm(text));
  return parts.reduce<Promise<void>>((prev, part) => prev.then(() => new Promise<void>((resolve) => {
    if (!opts.isCurrent()) return resolve();
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    const u = new SpeechSynthesisUtterance(part);
    u.lang = opts.voice?.lang ?? 'en-US';
    if (opts.voice) u.voice = opts.voice;
    u.rate = Math.min(2, opts.rate);
    u.pitch = 1;
    u.onend = finish;
    u.onerror = finish;
    speechSynthesis.speak(u);
    const words = part.split(/\s+/).length;
    setTimeout(finish, ((words / 150) * 60000) / opts.rate * 2.5 + 3000); // some browsers never fire onend
  })), Promise.resolve());
}

/** Plays a pre-recorded narration file. Resolves on end, error or when cancelled. */
export function playRecording(url: string, opts: { rate: number; isCurrent: () => boolean; onAudio: (a: HTMLAudioElement | null) => void }): Promise<boolean> {
  return new Promise((resolve) => {
    const a = new Audio(url);
    a.playbackRate = opts.rate;
    opts.onAudio(a);
    const end = (ok: boolean) => {
      opts.onAudio(null);
      resolve(ok);
    };
    a.onended = () => end(true);
    a.onerror = () => end(false);
    a.play().catch(() => end(false));
    const timer = setInterval(() => {
      if (!opts.isCurrent()) {
        a.pause();
        clearInterval(timer);
        end(true);
      }
      if (a.ended || a.error) clearInterval(timer);
    }, 200);
  });
}
