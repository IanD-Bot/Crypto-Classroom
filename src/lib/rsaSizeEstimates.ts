import type { CitationInput } from '../components/Citation';
import {
  SOURCE_BOS_2009,
  SOURCE_KLEINJUNG_2010,
  SOURCE_LENSTRA_2013,
  SOURCE_SP_800_131A_R2,
  SOURCE_SP_800_57_PT1_R5,
  SOURCE_IR_8547,
} from '../sources';

export type EstimateKind = 'estimate' | 'status' | 'not-published';

export interface CitedFigure {
  readonly kind: EstimateKind;
  /** Visible label for estimates, for example "Estimate". Status rows use a different label. */
  readonly label: string;
  readonly text: string;
  readonly sources: readonly CitationInput[];
}

export interface RsaSizeRow {
  readonly bits: 1024 | 2048 | 3072 | 4096;
  readonly securityStrength: CitedFigure;
  readonly approvalStatus: CitedFigure;
  readonly workEstimate: CitedFigure;
}

/**
 * Published figures only. Time and work-factor cells are labeled as estimates
 * (or as "not published" when the cited sources do not give a figure). This
 * module does not invent a "years to crack" number.
 */
export const RSA_SIZE_ROWS: readonly RsaSizeRow[] = [
  {
    bits: 1024,
    securityStrength: {
      kind: 'estimate',
      label: 'Estimate',
      text: 'At most 80 bits of security strength. A strength of 80 bits is no longer considered sufficiently secure, and sizes estimated below 112 bits are no longer approved for applying cryptographic protection.',
      sources: [SOURCE_SP_800_57_PT1_R5],
    },
    approvalStatus: {
      kind: 'status',
      label: 'Current NIST status',
      text: 'Disallowed for applying cryptographic protection, including generating a signature and RSA key agreement or key transport. Signature verification with a modulus of at least 1024 bits and less than 2048 bits is allowed only as legacy use. 1024-bit RSA must not be used for new keys.',
      sources: [SOURCE_SP_800_131A_R2],
    },
    workEstimate: {
      kind: 'estimate',
      label: 'Estimate',
      text: 'A 2009 paper extrapolated sieving time for a 1024-bit modulus to 2 to 4 million then-current core-years. A 2013 note, using a similar extrapolation from the 768-bit record, put the effort within two million 2 GHz core-years. These are estimates, not measurements, they depend on then-current hardware, and they are dated.',
      sources: [SOURCE_BOS_2009, SOURCE_LENSTRA_2013, SOURCE_KLEINJUNG_2010],
    },
  },
  {
    bits: 2048,
    securityStrength: {
      kind: 'estimate',
      label: 'Estimate',
      text: '112 bits of security strength, comparable in that table to a 224- to 255-bit elliptic curve.',
      sources: [SOURCE_SP_800_57_PT1_R5],
    },
    approvalStatus: {
      kind: 'status',
      label: 'Current NIST status',
      text: 'Acceptable under the current final transition recommendation (SP 800-131A Rev. 2) for signatures and for SP 800-56B key agreement and key transport, because the modulus is at least 2048 bits. A later page covers the separate, current plan to move away from quantum-vulnerable public-key algorithms.',
      sources: [SOURCE_SP_800_131A_R2, SOURCE_IR_8547],
    },
    workEstimate: {
      kind: 'estimate',
      label: 'Estimate',
      text: 'The same 2013 note says further extrapolation is trickier, but that it is reasonable to estimate that 2048-bit RSA moduli are a billion times harder to factor than 1024-bit ones. That is an estimate, not a measurement, and it is dated.',
      sources: [SOURCE_LENSTRA_2013],
    },
  },
  {
    bits: 3072,
    securityStrength: {
      kind: 'estimate',
      label: 'Estimate',
      text: '128 bits of security strength, comparable in that table to AES-128 and to a 256- to 383-bit elliptic curve.',
      sources: [SOURCE_SP_800_57_PT1_R5],
    },
    approvalStatus: {
      kind: 'status',
      label: 'Current NIST status',
      text: 'Acceptable under SP 800-131A Rev. 2, because the modulus is at least 2048 bits.',
      sources: [SOURCE_SP_800_131A_R2],
    },
    workEstimate: {
      kind: 'not-published',
      label: 'No published time estimate in the sources cited here',
      text: 'The sources on this page do not give a core-year or calendar-year figure for factoring a 3072-bit RSA modulus. This cell does not invent one. NIST’s published estimate for this size is the 128-bit security strength in SP 800-57 Part 1, Table 2.',
      sources: [SOURCE_SP_800_57_PT1_R5],
    },
  },
  {
    bits: 4096,
    securityStrength: {
      kind: 'not-published',
      label: 'Not listed in the NIST table',
      text: 'SP 800-57 Part 1, Table 2 has no row for a 4096-bit modulus. The table jumps from 3072 bits (estimated at 128 bits of security) to 7680 bits (estimated at 192 bits). This page does not invent a bit strength for 4096.',
      sources: [SOURCE_SP_800_57_PT1_R5],
    },
    approvalStatus: {
      kind: 'status',
      label: 'Current NIST status',
      text: 'Acceptable under SP 800-131A Rev. 2, because the modulus is at least 2048 bits. Additional lengths above 2048 that are not listed in SP 800-56B may be used; this page does not compute a homemade security strength for them.',
      sources: [SOURCE_SP_800_131A_R2],
    },
    workEstimate: {
      kind: 'not-published',
      label: 'No published time estimate in the sources cited here',
      text: 'The sources on this page do not give a core-year or calendar-year figure for factoring a 4096-bit RSA modulus. This cell does not invent one.',
      sources: [SOURCE_SP_800_57_PT1_R5],
    },
  },
];

export function assertEstimateTableIntegrity(rows: readonly RsaSizeRow[] = RSA_SIZE_ROWS): void {
  if (rows.length !== 4)
    throw new Error('The estimate table must cover 1024, 2048, 3072, and 4096.');
  const bits = rows.map((row) => row.bits);
  if (bits.join(',') !== '1024,2048,3072,4096') {
    throw new Error('The estimate table must list 1024, 2048, 3072, and 4096 in that order.');
  }
  for (const row of rows) {
    for (const figure of [row.securityStrength, row.approvalStatus, row.workEstimate]) {
      if (!figure.label.trim()) throw new Error(`A ${row.bits}-bit cell is missing its label.`);
      if (!figure.text.trim()) throw new Error(`A ${row.bits}-bit cell is missing its text.`);
      if (figure.sources.length === 0) {
        throw new Error(`A ${row.bits}-bit cell is missing a citation.`);
      }
      if (figure.kind === 'estimate' && figure.label !== 'Estimate') {
        throw new Error(`A ${row.bits}-bit estimate cell must be labeled "Estimate".`);
      }
      for (const source of figure.sources) {
        if (!source.url.startsWith('https://')) {
          throw new Error(`A ${row.bits}-bit citation is not an https URL.`);
        }
      }
    }
  }
}
