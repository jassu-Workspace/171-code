/**
 * codingAlgorithm.ts — Code Editor Bridge, Testcase Rails & Verdict Monitor.
 *
 * Specializes in technical assessment and IDE portals (LeetCode, HackerRank, CodeChef):
 * 1. Interfaces with Monaco, CodeMirror, and Ace editor runtimes.
 * 2. Extracts sample test cases, constraints, and problem descriptions.
 * 3. Captures execution verdicts (Accepted, Wrong Answer, TLE, Compilation Error).
 */

export interface CodingContextReport {
  hasEditor: boolean;
  editorType?: 'monaco' | 'codemirror' | 'ace';
  verdict?: string;
  testcases: string[];
  problemSnippet?: string;
}

export function extractCodingContext(root: Document | Element = document): CodingContextReport {
  const report: CodingContextReport = {
    hasEditor: false,
    testcases: [],
  };

  if (!root || typeof root.querySelector !== 'function') return report;

  // 1. Identify Editor Instance
  const monaco = root.querySelector('.monaco-editor');
  const cm = root.querySelector('.cm-editor, .CodeMirror');
  const ace = root.querySelector('.ace_editor');

  if (monaco) {
    report.hasEditor = true;
    report.editorType = 'monaco';
  } else if (cm) {
    report.hasEditor = true;
    report.editorType = 'codemirror';
  } else if (ace) {
    report.hasEditor = true;
    report.editorType = 'ace';
  }

  // 2. Extract Verdict Signals
  const verdictSelectors = [
    '.verdict',
    '[data-testid*="verdict" i]',
    '.result-message',
    '[class*="success-toast" i]',
    '[class*="error-toast" i]',
    '.status-accepted',
    '.status-wrong-answer',
  ];

  for (const sel of verdictSelectors) {
    const vEl = root.querySelector(sel);
    if (vEl && vEl.textContent) {
      report.verdict = vEl.textContent.trim().replace(/\s+/g, ' ').slice(0, 100);
      break;
    }
  }

  // 3. Extract Sample Test Cases & Inputs/Outputs
  const testcaseEls = root.querySelectorAll(
    '[class*="testcase" i], [class*="sample-test" i], .test-case-item, pre.example'
  );
  testcaseEls.forEach((tc, idx) => {
    if (idx < 5) {
      const text = (tc.textContent || '').trim().replace(/\s+/g, ' ');
      if (text && text.length > 5 && text.length < 200) {
        report.testcases.push(text);
      }
    }
  });

  // 4. Extract Problem Statement Heading
  const probEl = root.querySelector(
    '.problem-statement, .question-content, [data-testid="problem-description"], [class*="question-title" i]'
  );
  if (probEl) {
    report.problemSnippet = (probEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 250);
  }

  return report;
}
