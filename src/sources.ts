import type { CitationInput } from './components/Citation';

// Titles, document numbers, years, and URLs were checked against the live
// documents on 4 December 2026. Prefer the DOI or RFC Editor URL.

/** NIST SP 800-57 Part 1 Rev. 5, final 4 May 2020. */
export const SOURCE_SP_800_57_PT1_R5 = {
  title: 'Recommendation for Key Management: Part 1 – General',
  body: 'NIST',
  docNumber: 'SP 800-57 Part 1 Rev. 5',
  year: 2020,
  url: 'https://doi.org/10.6028/NIST.SP.800-57pt1r5',
} as const satisfies CitationInput;

/** NIST FIPS 197, originally 26 November 2001, editorial update 9 May 2023. */
export const SOURCE_FIPS_197 = {
  title: 'Advanced Encryption Standard (AES)',
  body: 'NIST',
  docNumber: 'FIPS 197-upd1',
  year: 2023,
  url: 'https://doi.org/10.6028/NIST.FIPS.197-upd1',
} as const satisfies CitationInput;

/** IETF RFC 4949, August 2007. Informational; not an Internet Standard. */
export const SOURCE_RFC_4949 = {
  title: 'Internet Security Glossary, Version 2',
  body: 'IETF',
  docNumber: 'RFC 4949',
  year: 2007,
  url: 'https://www.rfc-editor.org/rfc/rfc4949',
} as const satisfies CitationInput;

/** IETF RFC 4648, October 2006. */
export const SOURCE_RFC_4648 = {
  title: 'The Base16, Base32, and Base64 Data Encodings',
  body: 'IETF',
  docNumber: 'RFC 4648',
  year: 2006,
  url: 'https://www.rfc-editor.org/rfc/rfc4648',
} as const satisfies CitationInput;

/**
 * NIST SP 800-38D, final 28 November 2007. NIST announced a revision in March
 * 2024 and issued a Rev. 1 pre-draft call in June 2026; the 2007 publication
 * is still the current final.
 */
export const SOURCE_SP_800_38D = {
  title: 'Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC',
  body: 'NIST',
  docNumber: 'SP 800-38D',
  year: 2007,
  url: 'https://doi.org/10.6028/NIST.SP.800-38D',
} as const satisfies CitationInput;

export const HOW_ENCRYPTION_WORKS_SOURCES = [
  SOURCE_RFC_4949,
  SOURCE_SP_800_57_PT1_R5,
  SOURCE_FIPS_197,
  SOURCE_RFC_4648,
  SOURCE_SP_800_38D,
] as const satisfies readonly CitationInput[];
