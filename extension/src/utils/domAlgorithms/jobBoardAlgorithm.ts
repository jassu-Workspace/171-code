/**
 * jobBoardAlgorithm.ts — Job Boards, ATS & Recruitment Portals.
 *
 * Specializes in careers and job search platforms (Indeed, LinkedIn Jobs, Greenhouse, Lever):
 * 1. Clusters job title, company name, location, and estimated salary.
 * 2. Correlates split-pane search listings with the active job detail description pane.
 * 3. Identifies "Easy Apply" triggers and resume upload inputs.
 */

export interface JobListingCluster {
  jobTitle?: string;
  companyName?: string;
  location?: string;
  salary?: string;
  isEasyApply?: boolean;
}

export function extractJobContext(el: Element): JobListingCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  const card = el.closest(
    '[data-testid="job-card"], .job-card, .jobsearch-JobComponent, [class*="jobCard" i], [class*="job-item" i], li.job'
  );

  if (!card) return null;

  // 1. Job Title
  const titleEl = card.querySelector('h2, h3, [class*="job-title" i], [class*="title" i], a[data-jk]');
  const jobTitle = (titleEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);

  // 2. Company Name
  const compEl = card.querySelector('[data-testid*="company"], [class*="companyName" i], .company, span.employer');
  const companyName = (compEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);

  // 3. Location
  const locEl = card.querySelector('[data-testid*="location"], [class*="companyLocation" i], .location');
  const location = (locEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);

  // 4. Salary
  const salEl = card.querySelector('[data-testid*="salary"], [class*="salary-snippet" i], .salaryText');
  const salary = (salEl?.textContent || '').trim().slice(0, 30);

  // 5. Easy Apply Detection
  const text = (el.textContent || card.textContent || '').toLowerCase();
  const isEasyApply = text.includes('easy apply') || text.includes('quick apply');

  if (jobTitle || companyName) {
    return {
      jobTitle: jobTitle || undefined,
      companyName: companyName || undefined,
      location: location || undefined,
      salary: salary || undefined,
      isEasyApply,
    };
  }

  return null;
}

export function formatJobDescriptor(j: JobListingCluster): string {
  const parts = [j.jobTitle, j.companyName, j.location, j.salary].filter(Boolean);
  if (j.isEasyApply) parts.push('(Easy Apply)');
  return parts.join(' — ');
}
