/** Renders text with **bold** spans as DOM nodes (never as HTML, so lesson text can't inject markup). */
export function rich(text: string): DocumentFragment {
  const frag = document.createDocumentFragment();
  text.split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
    if (!part) return;
    if (part.startsWith('**') && part.endsWith('**')) {
      const b = document.createElement('strong');
      b.textContent = part.slice(2, -2);
      frag.append(b);
    } else {
      frag.append(part);
    }
  });
  return frag;
}

/** Text for speech synthesis: markup removed. */
export const plain = (text: string) => text.replace(/\*\*/g, '');
