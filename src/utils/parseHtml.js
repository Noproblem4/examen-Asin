// Parses the structure from prueba.html into a questions array usable by the app
// Question shape: { question: string, options: [{ text, correct }], multi: number, explanation?: string }
export function parseQuestionsFromHtml(htmlString) {
  const doc = new DOMParser().parseFromString(htmlString, 'text/html');
  const result = [];

  const detectMulti = (text) => {
    const t = (text || '').toLowerCase();
    if (/(elija|escoja).*tres/.test(t)) return 3;
    if (/(elija|escoja).*dos/.test(t)) return 2;
    return 1;
  };

  const strongs = Array.from(doc.querySelectorAll('body > p > strong'));
  for (const st of strongs) {
    const p = st.parentElement;
    if (!p || p.parentElement?.tagName !== 'BODY') continue;
    const qText = st.textContent.trim();

    // collect any images in the <p> itself and between the <p> and the following <ul>
    const images = [];
    // images inside the question paragraph
    const pImgs = p.querySelectorAll ? p.querySelectorAll('img') : [];
    pImgs && pImgs.forEach?.(img => {
      const src = img.getAttribute('src');
      if (src) images.push({ src, alt: img.getAttribute('alt') || '' });
    });

    // find the next UL with direct LIs,
    // but STOP if we encounter a new question (<p><strong>) before a UL
    let node = p.nextElementSibling;
    while (node && node.tagName !== 'UL') {
      if (node.tagName === 'P' && node.querySelector && node.querySelector('strong')) {
        node = null; // next question started; no UL for this one
        break;
      }
      node = node.nextElementSibling;
    }

    // SPECIAL CASE: Matching question (46) has no UL; build a match question
    if (!node) {
      const lower = qText.toLowerCase();
      const byNumber = /^\s*46\s*\./.test(qText);
      const looksLikeMatch = byNumber || lower.includes('una la situación') || lower.includes('una la situacion') || lower.includes('uso adecuado de los medios');
      if (looksLikeMatch) {
        // collect images until a .box (explanation) or next <p>
        let images = [];
        let walker = p.nextElementSibling;
        while (walker && !(walker.matches?.('p') || walker.classList?.contains('box'))) {
          const imgs = walker.querySelectorAll ? walker.querySelectorAll('img') : [];
          imgs && imgs.forEach?.(img => {
            const src = img.getAttribute('src');
            if (src) images.push({ src, alt: img.getAttribute('alt') || '' });
          });
          walker = walker.nextElementSibling;
        }
        // Define categories and pool based on user's specification
        const categories = [
          { name: 'Cables de cobre', items: ['Estructura de cableado horizontal', 'PC de escritorio en una oficina empresarial'] },
          { name: 'Fibra óptica', items: ['Cableado backbone en una empresa', 'Redes de largo alcance'] },
          { name: 'Acceso inalámbrico', items: ['Acceso de invitado en una cafetería', 'Salas de espera de un hospital'] },
        ];
        // Pool order exactly as requested (left list order)
        const pool = [
          'Cableado backbone en una empresa',
          'Acceso de invitado en una cafetería',
          'Estructura de cableado horizontal',
          'Salas de espera de un hospital',
          'PC de escritorio en una oficina empresarial',
          'Redes de largo alcance',
        ];
        result.push({
          question: qText,
          type: 'match',
          categories,
          pool,
          images,
        });
      }
      continue;
    }

    // Walk siblings from p.nextElementSibling up to (but not including) UL to collect images,
    // and stop if a new question (<p><strong>) is encountered
    let walker = p.nextElementSibling;
    while (walker && walker !== node) {
      if (walker.tagName === 'P' && walker.querySelector && walker.querySelector('strong')) break;
      const imgs = walker.querySelectorAll ? walker.querySelectorAll('img') : [];
      imgs && imgs.forEach?.(img => {
        const src = img.getAttribute('src');
        if (src) images.push({ src, alt: img.getAttribute('alt') || '' });
      });
      walker = walker.nextElementSibling;
    }
    const lis = Array.from(node.querySelectorAll(':scope > li'));
    const options = lis.map((li) => ({
      text: li.textContent.trim(),
      correct: li.classList.contains('correct_answer'),
    }));
    const correctCount = options.reduce((n, o) => n + (o.correct ? 1 : 0), 0);

    // explanation in a following .box
    let expNode = node.nextElementSibling;
    while (expNode && !expNode.classList?.contains('box')) expNode = expNode.nextElementSibling;
    let explanation = '';
    if (expNode) {
      const inner = expNode.querySelector('.box-inner-block') || expNode;
      explanation = inner.textContent.replace(/\s+/g, ' ').trim();
    }

    result.push({
      question: qText,
      options,
      // if the prompt doesn't state how many to choose, fall back to number of correct answers (if >1)
      multi: Math.max(detectMulti(qText), correctCount > 1 ? correctCount : 1),
      explanation,
      images,
    });
  }
  return result;
}
