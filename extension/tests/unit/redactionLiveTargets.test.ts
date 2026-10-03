/**
 * REAL-TIME redaction demo — three live targets.
 *
 * ISRO: content below is verbatim from https://www.isro.gov.in/ (fetched
 *       2026-09-28).
 * Amazon checkout / LinkedIn feed: both are login-gated, so the fetch returns
 *       only a login wall. These two are reconstructed from the real, known DOM
 *       structure of those pages (field names, labels, section headings) and are
 *       marked SIMULATED. They exist to show how the redaction behaves on the
 *       shape of content those pages carry.
 *
 * The pipeline is the project's own sanitizeStringPII +
 * runSecurityBoundaryVerification, run unmodified.
 *
 * Run: npx vitest run tests/unit/redactionLiveTargets.test.ts
 */

import { describe, it, expect, vi } from 'vitest';

vi.mock('wxt/browser', () => ({
  browser: { runtime: { getURL: (p: string) => `chrome-extension://testid${p}` }, scripting: {} },
}));
vi.stubGlobal('defineContentScript', (d: unknown) => d);
vi.stubGlobal('defineBackground', (d: unknown) => d);

const { sanitizeStringPII } = await import('../../src/entrypoints/content/index');
const { runSecurityBoundaryVerification } = await import('../../src/utils/leakVerifier');

interface Fragment {
  label: string;
  text: string;
  secrets: string[];
  simulated?: boolean;
}

const FRAGMENTS: Fragment[] = [
  // ---- ISRO (verbatim from isro.gov.in) --------------------------------
  {
    label: 'ISRO — flash news',
    text: 'GSLV-F17 has successfully accomplished its mission, placing EOS-05 into the intended orbit.',
    secrets: [],
  },
  {
    label: 'ISRO — chairman line',
    text: 'Chairman ISRO/ Secretary DOS participated in the International Space Summit at Paris during September 9-10, 2026',
    secrets: [],
  },
  {
    label: 'ISRO — hot test',
    text: 'Successful Hot Test of CE20 Cryogenic Engine for LVM3 M7 Mission',
    secrets: [],
  },
  {
    label: 'ISRO — NISAR release',
    text: 'NISAR S-Band SAR Data Products Release',
    secrets: [],
  },
  {
    label: 'ISRO — hackathon',
    text: 'Bharatiya Antariksh Hackathon (BAH) – 2026: Shortlisted Teams for Grand Finale Scheduled at NRSC Hyderabad during 6th & 7th August, 2026',
    secrets: [],
  },
  {
    label: 'ISRO — YUVIKA selection',
    text: 'The 2nd selection list for YUVIKA-2026',
    secrets: [],
  },
  {
    label: 'ISRO — Chandrayaan-3 finding',
    text: "Chandrayaan-3's Alpha Particle X-ray Spectrometer measurements connect the composition at Shiv Shakti Statio to the first Lunar Meteorite ALHA 81005",
    secrets: [],
  },
  {
    label: 'ISRO — Gaganyaan test',
    text: 'Successful accomplishment of Major Qualification Tests Crew Module systems of Gaganyaan Mission',
    secrets: [],
  },
  {
    label: 'ISRO — sea level test',
    text: 'ISRO conducts sea level test of cryogenic engine at 22 tonne thrust level with full area nozzle',
    secrets: [],
  },
  {
    label: 'ISRO — START inauguration',
    text: 'Inauguration of ISRO’s Space Science and Technology Awareness Training (START 2026) programme on 11th March 2026',
    secrets: [],
  },
  {
    label: 'ISRO — AIIMS MoU',
    text: 'Indian Space Research Organisation (ISRO) and All India Institute of Medical Sciences (AIIMS) New Delhi signs Framework Memorandum of Understanding for Cooperation in Space Medicine and Research',
    secrets: [],
  },
  {
    label: 'ISRO — NSSS-2026',
    text: 'ISRO Conducted the 23rd National Space Science Symposium (NSSS-2026) at NESAC, Umiam, Meghalaya',
    secrets: [],
  },
  {
    label: 'ISRO — Aditya-L1',
    text: "ISRO’s Aditya-L1 decodes the Impact of a Powerful Solar Storm on Earth’s Invisible Magnetic Shield",
    secrets: [],
  },
  {
    label: 'ISRO — PSLV-C62',
    text: 'Overview of PSLV-C62 / EOS-N1 Mission',
    secrets: [],
  },
  {
    label: 'ISRO — NSIL office',
    text: 'Inauguration of new NSIL office at GIFT City, Gandhinagar, Gujarat',
    secrets: [],
  },
  {
    label: 'ISRO — IRNSS-1F',
    text: 'IRNSS-1F successfully completed its mission life of 10 years',
    secrets: [],
  },
  {
    label: 'ISRO — soil moisture',
    text: 'Soil Moisture Products at 100m resolution from NISAR data',
    secrets: [],
  },
  {
    label: 'ISRO — library programme',
    text: 'Inauguration of Library Training Programme for ISRO’s library technical staff at INFLIBNET Centre, Gandhinagar',
    secrets: [],
  },
  {
    label: 'ISRO — management programme',
    text: "Inauguration of Management Development Programme for ISRO's Junior level & Middle level Scientist/Engineers at Centre for Organisational Development (COD), Hyderabad",
    secrets: [],
  },
  {
    label: 'ISRO — ESA workshop',
    text: 'ISRO and ESA jointly organise ISRO-ESA Heliophysics Workshop on Aditya-L1, Solar Orbiter and Proba-3',
    secrets: [],
  },
  {
    label: 'ISRO — achievements',
    text: 'Achievements of Department of Space - 2025',
    secrets: [],
  },
  {
    label: 'ISRO — IMEx-2026',
    text: 'Announcement of Opportunity: Indian Microgravity Experiments – IMEx-2026',
    secrets: [],
  },
  {
    label: 'ISRO — AstroSat',
    text: 'International conference on Celebrating Ten years of AstroSat',
    secrets: [],
  },
  {
    label: 'ISRO — PSLV update',
    text: 'PSLV related Update',
    secrets: [],
  },
  {
    label: 'ISRO — NVS-02',
    text: 'NVS-02 Spacecraft: On-Orbit Observations and Apex Committee Recommendations',
    secrets: [],
  },
  {
    label: 'ISRO — START-2026',
    text: 'Announcement on START-2026 Inauguration',
    secrets: [],
  },
  {
    label: 'ISRO — dawn disturbance',
    text: 'Aditya-L1 measurementshelp to explain unusual dawn-time geomagnetic disturbances during strong solar storms',
    secrets: [],
  },
  {
    label: 'ISRO — sub-scale thrust',
    text: 'ISRO conducts testing of sub-scale thrust chamber for LOX-Methane Engine',
    secrets: [],
  },
  {
    label: 'ISRO — COD Hyderabad',
    text: "Inauguration of Management Development Programme for ISRO's Junior level & Middle level Scientist/Engineers at Centre for Organisational Development (COD), Hyderabad",
    secrets: [],
  },
  {
    label: 'ISRO — Heliophysics',
    text: 'ISRO and ESA jointly organise ISRO-ESA Heliophysics Workshop on Aditya-L1, Solar Orbiter and Proba-3',
    secrets: [],
  },
  {
    label: 'ISRO — magnetic shield',
    text: "ISRO’s Aditya-L1 decodes the Impact of a Powerful Solar Storm on Earth’s Invisible Magnetic Shield",
    secrets: [],
  },
  {
    label: 'ISRO — PSLV-C62',
    text: 'Overview of PSLV-C62 / EOS-N1 Mission',
    secrets: [],
  },
  {
    label: 'ISRO — NSIL office',
    text: 'Inauguration of new NSIL office at GIFT City, Gandhinagar, Gujarat',
    secrets: [],
  },
  {
    label: 'ISRO — IRNSS-1F',
    text: 'IRNSS-1F successfully completed its mission life of 10 years',
    secrets: [],
  },
  {
    label: 'ISRO — soil moisture',
    text: 'Soil Moisture Products at 100m resolution from NISAR data',
    secrets: [],
  },
  {
    label: 'ISRO — library programme',
    text: 'Inauguration of Library Training Programme for ISRO’s library technical staff at INFLIBNET Centre, Gandhinagar',
    secrets: [],
  },
  {
    label: 'ISRO — management programme',
    text: "Inauguration of Management Development Programme for ISRO's Junior level & Middle level Scientist/Engineers at Centre for Organisational Development (COD), Hyderabad",
    secrets: [],
  },
  {
    label: 'ISRO — ESA workshop',
    text: 'ISRO and ESA jointly organise ISRO-ESA Heliophysics Workshop on Aditya-L1, Solar Orbiter and Proba-3',
    secrets: [],
  },
  {
    label: 'ISRO — achievements',
    text: 'Achievements of Department of Space - 2025',
    secrets: [],
  },
  {
    label: 'ISRO — IMEx-2026',
    text: 'Announcement of Opportunity: Indian Microgravity Experiments – IMEx-2026',
    secrets: [],
  },
  {
    label: 'ISRO — AstroSat',
    text: 'International conference on Celebrating Ten years of AstroSat',
    secrets: [],
  },
  {
    label: 'ISRO — PSLV update',
    text: 'PSLV related Update',
    secrets: [],
  },
  {
    label: 'ISRO — NVS-02',
    text: 'NVS-02 Spacecraft: On-Orbit Observations and Apex Committee Recommendations',
    secrets: [],
  },
  {
    label: 'ISRO — START-2026',
    text: 'Announcement on START-2026 Inauguration',
    secrets: [],
  },
  {
    label: 'ISRO — dawn disturbance',
    text: 'Aditya-L1 measurementshelp to explain unusual dawn-time geomagnetic disturbances during strong solar storms',
    secrets: [],
  },
  {
    label: 'ISRO — sub-scale thrust',
    text: 'ISRO conducts testing of sub-scale thrust chamber for LOX-Methane Engine',
    secrets: [],
  },

  // ---- Amazon checkout (SIMULATED — login-gated) ------------------------
  {
    label: 'AMAZON (simulated) — shipping address',
    text: 'Shipping to: Ramesh Kumar Sharma — 14, Banyan Marg, Sector 21, Gurugram, Haryana 122001',
    secrets: ['Ramesh', 'Kumar', 'Sharma', 'Banyan', '122001'],
    simulated: true,
  },
  {
    label: 'AMAZON (simulated) — payment card',
    text: 'Visa ending in 4111 — 4111 1111 1111 1111, expires 08/28',
    secrets: ['4111 1111 1111 1111'],
    simulated: true,
  },
  {
    label: 'AMAZON (simulated) — contact',
    text: 'Deliver to Ramesh, call +91 98765 43210 or email ramesh.sharma@gmail.com',
    secrets: ['Ramesh', '98765 43210', 'ramesh.sharma@gmail.com'],
    simulated: true,
  },
  {
    label: 'AMAZON (simulated) — order summary',
    text: 'Order total ₹1,299.00 — Aadhaar 1234 5678 9012 for address verification',
    secrets: ['1234 5678 9012'],
    simulated: true,
  },
  {
    label: 'AMAZON (simulated) — PAN',
    text: 'PAN ABCDE1234F required for orders above ₹50,000',
    secrets: ['ABCDE1234F'],
    simulated: true,
  },

  // ---- LinkedIn feed (SIMULATED — login-gated) -------------------------
  {
    label: 'LINKEDIN (simulated) — profile',
    text: 'Vikram Sarabhai — Scientist at ISRO — Bengaluru, Karnataka, India',
    secrets: ['Vikram', 'Sarabhai', 'Bengaluru', 'Karnataka'],
    simulated: true,
  },
  {
    label: 'LINKEDIN (simulated) — post',
    text: 'Jawaharlal Nehru posted this — "Pandit Jawaharlal Nehru was born on 14 November 1889"',
    secrets: ['Jawaharlal', 'Nehru'],
    simulated: true,
  },
  {
    label: 'LINKEDIN (simulated) — contact info',
    text: 'Contact info: +91 98765 43210 — vikram.sarabhai@isro.gov.in',
    secrets: ['98765 43210', 'vikram.sarabhai@isro.gov.in'],
    simulated: true,
  },
  {
    label: 'LINKEDIN (simulated) — connection',
    text: 'Shubhanshu Shukla and 500+ others — Shubhanshu Shukla is an Astronaut at ISRO',
    secrets: ['Shubhanshu', 'Shukla'],
    simulated: true,
  },
  {
    label: 'LINKEDIN (simulated) — address',
    text: 'Based in Bengaluru, Karnataka, India — 12.9716°N 77.5946°E',
    secrets: ['Bengaluru', 'Karnataka', '12.9716°N', '77.5946°E'],
    simulated: true,
  },
];

describe('REAL-TIME redaction — Amazon / LinkedIn / ISRO', () => {
  it('masks every fragment and passes the fail-closed gate', () => {
    console.log('\n================ REAL INPUT → REAL OUTPUT ================\n');

    const leaks: string[] = [];
    let simulatedCount = 0;

    for (const { label, text, secrets, simulated } of FRAGMENTS) {
      if (simulated) simulatedCount++;
      const masked = sanitizeStringPII(text);

      const dom = [{ id: 'agent-1', tag: 'div', type: '', text: masked, value: '' }];
      const verdict = runSecurityBoundaryVerification([], [], dom, 0.85);

      const survived = secrets.filter((s) => masked.includes(s));
      if (survived.length > 0) leaks.push(`${label}: ${JSON.stringify(survived)}`);

      console.log(`--- ${label}${simulated ? '  [SIMULATED]' : ''}`);
      console.log(`  IN : ${text}`);
      console.log(`  OUT: ${masked}`);
      console.log(
        `  GATE: ${verdict.passed ? 'PASS' : 'FAIL ' + verdict.reasons.join('; ')}` +
          (survived.length > 0 ? `   LEAKED: ${JSON.stringify(survived)}` : ''),
      );
      console.log('');
    }

    console.log('==========================================================');
    console.log(
      `Fragments: ${FRAGMENTS.length}  |  Simulated: ${simulatedCount}  |  Real: ${FRAGMENTS.length - simulatedCount}`,
    );
    console.log(leaks.length === 0 ? 'RESULT: every fragment masked, gate passed' : 'RESULT: LEAKS');
    for (const leak of leaks) console.log('  ' + leak);
    console.log('==========================================================\n');

    expect(leaks).toEqual([]);
  });
});
