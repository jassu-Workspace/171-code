/**
 * examAlgorithm.ts — MCQ Radio-Question Binder & Palette Navigator.
 *
 * Specializes in academic portals, online examinations, and quiz LMS systems:
 * 1. Pairs radio button choices directly with the question statement and question number.
 * 2. Indexes question palette/sidebar navigation buttons.
 */

export interface McqQuestionCluster {
  questionNumber?: string;
  questionText?: string;
  optionLabel?: string;
  marks?: string;
}

export function extractMcqContext(el: Element): McqQuestionCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  const isRadioOrCheck =
    el.tagName.toLowerCase() === 'input' &&
    ['radio', 'checkbox'].includes((el as HTMLInputElement).type?.toLowerCase());

  const container = el.closest(
    '.question, .quiz-question, .question-card, [class*="question-item" i], fieldset, [data-question-id]'
  );

  if (!container && !isRadioOrCheck) return null;

  let questionNumber: string | undefined;
  let questionText: string | undefined;
  let optionLabel: string | undefined;
  let marks: string | undefined;

  if (container) {
    // 1. Question Number & Marks
    const qNumEl = container.querySelector(
      '.q-number, .question-num, [class*="question-no" i], [class*="q-no" i]'
    );
    if (qNumEl) {
      questionNumber = (qNumEl.textContent || '').trim().slice(0, 15);
    }

    const marksEl = container.querySelector('.marks, .points, [class*="marks" i]');
    if (marksEl) {
      marks = (marksEl.textContent || '').trim().slice(0, 15);
    }

    // 2. Question Text
    const qTextEl = container.querySelector(
      '.question-text, .q-text, legend, .statement, [class*="question-title" i], p'
    );
    if (qTextEl) {
      questionText = (qTextEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 150);
    }
  }

  // 3. Option Choice Text
  if (isRadioOrCheck) {
    const parentLabel = el.closest('label');
    if (parentLabel) {
      optionLabel = (parentLabel.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    } else if (el.nextElementSibling) {
      optionLabel = (el.nextElementSibling.textContent || '').trim().slice(0, 80);
    }
  }

  if (questionText || optionLabel || marks || questionNumber) {
    return {
      questionNumber: questionNumber || undefined,
      questionText: questionText || undefined,
      optionLabel: optionLabel || undefined,
      marks: marks || undefined,
    };
  }

  return null;
}

export function extractQuestionPalette(root: Document | Element = document): string[] {
  if (!root || typeof root.querySelectorAll !== 'function') return [];

  const buttons = root.querySelectorAll(
    '.question-palette button, .q-palette a, [class*="palette" i] button, .question-nav button'
  );

  const palette: string[] = [];
  buttons.forEach((b, idx) => {
    if (idx < 50) {
      const txt = (b.textContent || '').trim();
      if (txt) palette.push(txt);
    }
  });

  return palette;
}
