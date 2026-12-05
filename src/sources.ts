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
 * 2024. An initial preliminary draft of Rev. 1 was published on 6 January 2025
 * (comments closed 14 March 2025), and a second preliminary draft replaced it
 * on 1 June 2026; see https://csrc.nist.gov/pubs/sp/800/38/d/r1/iprd. The 2007
 * publication is still the current final.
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

/**
 * IETF RFC 8446, August 2018. Obsoleted by RFC 9846 (July 2026), which is the
 * current TLS 1.3 standard. Kept only as a historical pointer.
 */
export const SOURCE_RFC_8446 = {
  title: 'The Transport Layer Security (TLS) Protocol Version 1.3',
  body: 'IETF',
  docNumber: 'RFC 8446',
  year: 2018,
  url: 'https://www.rfc-editor.org/rfc/rfc8446',
} as const satisfies CitationInput;

/** IETF RFC 9846, July 2026. Standards Track. Obsoletes RFC 8446. */
export const SOURCE_RFC_9846 = {
  title: 'The Transport Layer Security (TLS) Protocol Version 1.3',
  body: 'IETF',
  docNumber: 'RFC 9846',
  year: 2026,
  url: 'https://www.rfc-editor.org/rfc/rfc9846',
} as const satisfies CitationInput;

/** IETF RFC 8551, April 2019. */
export const SOURCE_RFC_8551 = {
  title: 'Secure/Multipurpose Internet Mail Extensions (S/MIME) Version 4.0 Message Specification',
  body: 'IETF',
  docNumber: 'RFC 8551',
  year: 2019,
  url: 'https://www.rfc-editor.org/rfc/rfc8551',
} as const satisfies CitationInput;

/** NIST FIPS 180-4, final 4 August 2015. NIST decided in March 2023 to revise it; no revised final has been issued. */
export const SOURCE_FIPS_180_4 = {
  title: 'Secure Hash Standard (SHS)',
  body: 'NIST',
  docNumber: 'FIPS 180-4',
  year: 2015,
  url: 'https://doi.org/10.6028/NIST.FIPS.180-4',
} as const satisfies CitationInput;

/** IETF RFC 5116, January 2008. */
export const SOURCE_RFC_5116 = {
  title: 'An Interface and Algorithms for Authenticated Encryption',
  body: 'IETF',
  docNumber: 'RFC 5116',
  year: 2008,
  url: 'https://www.rfc-editor.org/rfc/rfc5116',
} as const satisfies CitationInput;

/** IETF RFC 8018, January 2017. Informational; obsoletes RFC 2898. */
export const SOURCE_RFC_8018 = {
  title: 'PKCS #5: Password-Based Cryptography Specification Version 2.1',
  body: 'IETF',
  docNumber: 'RFC 8018',
  year: 2017,
  url: 'https://www.rfc-editor.org/rfc/rfc8018',
} as const satisfies CitationInput;

/**
 * NIST SP 800-132, final 22 December 2010. NIST announced a revision in May
 * 2023; as of December 2026 the 2010 publication is still the current final.
 */
export const SOURCE_SP_800_132 = {
  title: 'Recommendation for Password-Based Key Derivation: Part 1: Storage Applications',
  body: 'NIST',
  docNumber: 'SP 800-132',
  year: 2010,
  url: 'https://doi.org/10.6028/NIST.SP.800-132',
} as const satisfies CitationInput;

/**
 * OWASP Password Storage Cheat Sheet. Living document; wording and figures
 * were checked against the live page on 5 December 2026.
 */
export const SOURCE_OWASP_PASSWORD_STORAGE = {
  title: 'Password Storage Cheat Sheet',
  body: 'OWASP',
  docNumber: 'Password Storage Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
} as const satisfies CitationInput;

export const TYPES_AND_USES_SOURCES = [
  SOURCE_SP_800_57_PT1_R5,
  SOURCE_FIPS_197,
  SOURCE_FIPS_180_4,
  SOURCE_SP_800_38D,
  SOURCE_RFC_5116,
  SOURCE_RFC_8018,
  SOURCE_SP_800_132,
  SOURCE_OWASP_PASSWORD_STORAGE,
  SOURCE_RFC_4648,
  SOURCE_RFC_9846,
  SOURCE_RFC_8551,
] as const satisfies readonly CitationInput[];

/**
 * NIST FIPS 186-5, final 3 February 2023. A 12 May 2025 CSRC planning note
 * recorded issues to be corrected in a future update or revision; as of
 * December 2026 the February 2023 publication is still the current final.
 */
export const SOURCE_FIPS_186_5 = {
  title: 'Digital Signature Standard (DSS)',
  body: 'NIST',
  docNumber: 'FIPS 186-5',
  year: 2023,
  url: 'https://doi.org/10.6028/NIST.FIPS.186-5',
} as const satisfies CitationInput;

/** IETF RFC 8017, November 2016. Informational; obsoletes RFC 3447. */
export const SOURCE_RFC_8017 = {
  title: 'PKCS #1: RSA Cryptography Specifications Version 2.2',
  body: 'IETF',
  docNumber: 'RFC 8017',
  year: 2016,
  url: 'https://www.rfc-editor.org/rfc/rfc8017',
} as const satisfies CitationInput;

/**
 * NIST SP 800-56B Rev. 2, final March 2019. Reaffirmed as current on 6 January
 * 2026; see the CSRC publication record. The 2019 publication is still the
 * current final.
 */
export const SOURCE_SP_800_56B_R2 = {
  title: 'Recommendation for Pair-Wise Key-Establishment Using Integer Factorization Cryptography',
  body: 'NIST',
  docNumber: 'SP 800-56B Rev. 2',
  year: 2019,
  url: 'https://doi.org/10.6028/NIST.SP.800-56Br2',
} as const satisfies CitationInput;

/**
 * NIST SP 800-186, final 3 February 2023. A 17 April 2023 CSRC planning note
 * recorded an issue in Section 3.2.2.1 to be corrected in a later revision;
 * as of December 2026 the February 2023 publication is still the current final.
 */
export const SOURCE_SP_800_186 = {
  title:
    'Recommendations for Discrete Logarithm-based Cryptography: Elliptic Curve Domain Parameters',
  body: 'NIST',
  docNumber: 'SP 800-186',
  year: 2023,
  url: 'https://doi.org/10.6028/NIST.SP.800-186',
} as const satisfies CitationInput;

export const PUBLIC_AND_PRIVATE_KEYS_SOURCES = [
  SOURCE_SP_800_57_PT1_R5,
  SOURCE_RFC_8017,
  SOURCE_SP_800_56B_R2,
  SOURCE_FIPS_186_5,
  SOURCE_SP_800_186,
] as const satisfies readonly CitationInput[];

/** NIST SP 800-131A Rev. 2, final 21 March 2019. Current final as of December 2026. */
export const SOURCE_SP_800_131A_R2 = {
  title: 'Transitioning the Use of Cryptographic Algorithms and Key Lengths',
  body: 'NIST',
  docNumber: 'SP 800-131A Rev. 2',
  year: 2019,
  url: 'https://doi.org/10.6028/NIST.SP.800-131Ar2',
} as const satisfies CitationInput;

/**
 * NIST IR 8547, final 27 October 2026. An initial public draft dated 12 November
 * 2024 was withdrawn when the final was issued. This report describes NIST's
 * approach to transitioning away from quantum-vulnerable public-key algorithms;
 * SP 800-131A Rev. 2 remains the current final algorithm-transition recommendation.
 */
export const SOURCE_IR_8547 = {
  title: 'Transition to Post-Quantum Cryptography Standards',
  body: 'NIST',
  docNumber: 'IR 8547',
  year: 2026,
  url: 'https://doi.org/10.6028/NIST.IR.8547',
} as const satisfies CitationInput;

/**
 * IACR Cryptology ePrint Archive 2009/389, version 2.1 dated 1 September 2009.
 * Title taken from the live ePrint record on 5 December 2026.
 */
export const SOURCE_BOS_2009 = {
  title: 'On the Security of 1024-bit RSA and 160-bit Elliptic Curve Cryptography',
  body: 'IACR Cryptology ePrint Archive',
  docNumber: '2009/389',
  year: 2009,
  url: 'https://eprint.iacr.org/2009/389',
} as const satisfies CitationInput;

/**
 * IACR Cryptology ePrint Archive 2010/006. Reports the 12 December 2009
 * factorization of the 768-bit RSA Challenge modulus RSA-768.
 */
export const SOURCE_KLEINJUNG_2010 = {
  title: 'Factorization of a 768-bit RSA modulus',
  body: 'IACR Cryptology ePrint Archive',
  docNumber: '2010/006',
  year: 2010,
  url: 'https://eprint.iacr.org/2010/006',
} as const satisfies CitationInput;

/**
 * IACR Cryptology ePrint Archive 2013/635. Title taken from the live ePrint
 * record on 5 December 2026.
 */
export const SOURCE_LENSTRA_2013 = {
  title: 'Universal security; from bits and mips to pools, lakes -- and beyond',
  body: 'IACR Cryptology ePrint Archive',
  docNumber: '2013/635',
  year: 2013,
  url: 'https://eprint.iacr.org/2013/635',
} as const satisfies CitationInput;

/**
 * CARAMBA team announcement of the RSA-240 factorization (795 bits),
 * December 2019. Checked on 5 December 2026.
 */
export const SOURCE_RSA_240 = {
  title: '795-bit factoring and discrete logarithms',
  body: 'CARAMBA, Inria',
  year: 2019,
  url: 'https://caramba.loria.fr/dlp240-rsa240.txt',
} as const satisfies CitationInput;

/**
 * CARAMBA team announcement of the RSA-250 factorization, 28 February 2020.
 * Checked on 5 December 2026.
 */
export const SOURCE_RSA_250 = {
  title: 'Factorization of RSA-250',
  body: 'CARAMBA, Inria',
  year: 2020,
  url: 'https://caramba.inria.fr/rsa250.txt',
} as const satisfies CitationInput;

export const RSA_KEY_SIZES_SOURCES = [
  SOURCE_SP_800_57_PT1_R5,
  SOURCE_SP_800_131A_R2,
  SOURCE_IR_8547,
  SOURCE_KLEINJUNG_2010,
  SOURCE_BOS_2009,
  SOURCE_LENSTRA_2013,
  SOURCE_RSA_240,
  SOURCE_RSA_250,
] as const satisfies readonly CitationInput[];

/** RFC 5280, May 2008, still the current Proposed Standard (updated, not replaced). */
export const SOURCE_RFC_5280 = {
  title:
    'Internet X.509 Public Key Infrastructure Certificate and Certificate Revocation List (CRL) Profile',
  body: 'IETF',
  docNumber: 'RFC 5280',
  year: 2008,
  url: 'https://www.rfc-editor.org/rfc/rfc5280',
} as const satisfies CitationInput;

/** RFC 6960, June 2013, current Proposed Standard for OCSP; obsoletes RFC 2560 and RFC 6277. */
export const SOURCE_RFC_6960 = {
  title: 'X.509 Internet Public Key Infrastructure Online Certificate Status Protocol - OCSP',
  body: 'IETF',
  docNumber: 'RFC 6960',
  year: 2013,
  url: 'https://www.rfc-editor.org/rfc/rfc6960',
} as const satisfies CitationInput;

/**
 * IETF RFC 9654, August 2024. Standards Track. Obsoletes RFC 8954 and updates
 * RFC 6960. Checked on 5 December 2026.
 */
export const SOURCE_RFC_9654 = {
  title: 'Online Certificate Status Protocol (OCSP) Nonce Extension',
  body: 'IETF',
  docNumber: 'RFC 9654',
  year: 2024,
  url: 'https://www.rfc-editor.org/rfc/rfc9654',
} as const satisfies CitationInput;

/**
 * RFC 9162, December 2021, Experimental. Obsoletes RFC 6962. Checked live on
 * 5 December 2026; it had not itself been obsoleted.
 */
export const SOURCE_RFC_9162 = {
  title: 'Certificate Transparency Version 2.0',
  body: 'IETF',
  docNumber: 'RFC 9162',
  year: 2021,
  url: 'https://www.rfc-editor.org/rfc/rfc9162',
} as const satisfies CitationInput;

/**
 * CA/Browser Forum Baseline Requirements Version 2.3.2, dated 3 December 2026,
 * confirmed as the latest text on the Forum's requirements page on 5 December 2026.
 */
export const SOURCE_CABF_TLS_BR_2_3_2 = {
  title:
    'Baseline Requirements for the Issuance and Management of Publicly-Trusted TLS Server Certificates',
  body: 'CA/Browser Forum',
  docNumber: 'Version 2.3.2',
  year: 2026,
  url: 'https://cabforum.org/working-groups/server/baseline-requirements/requirements/',
} as const satisfies CitationInput;

/**
 * CA/Browser Forum Network and Certificate System Security Requirements
 * Version 2.0.6, dated 13 November 2026, confirmed on the Forum's page on
 * 5 December 2026.
 */
export const SOURCE_CABF_NSR_2_0_6 = {
  title: 'Network and Certificate System Security Requirements',
  body: 'CA/Browser Forum',
  docNumber: 'Version 2.0.6',
  year: 2026,
  url: 'https://cabforum.org/working-groups/netsec/requirements/',
} as const satisfies CitationInput;

/**
 * Chrome Root Store FAQ, page heading "Frequently Asked Questions", last
 * updated 14 November 2025, checked on 5 December 2026.
 */
export const SOURCE_CHROME_ROOT_STORE_FAQ = {
  title: 'Chrome Root Store Frequently Asked Questions',
  body: 'Chromium',
  year: 2025,
  url: 'https://chromium.googlesource.com/chromium/src/net/+/HEAD/data/ssl/chrome_root_store/faq.md',
} as const satisfies CitationInput;

/** Chromium documentation of CRLSets, checked on 5 December 2026. */
export const SOURCE_CHROME_CRLSETS = {
  title: 'CRLSets',
  body: 'Chromium',
  docNumber: 'CRLSets',
  url: 'https://www.chromium.org/Home/chromium-security/crlsets/',
} as const satisfies CitationInput;

/** Chrome Certificate Transparency Policy, checked on 5 December 2026. */
export const SOURCE_CHROME_CT_POLICY = {
  title: 'Chrome Certificate Transparency Policy',
  body: 'Chrome',
  docNumber: 'Chrome CT Policy',
  url: 'https://googlechrome.github.io/CertificateTransparency/ct_policy.html',
} as const satisfies CitationInput;

/**
 * Apple Platform Security guide, "TLS security", published 28 January 2026,
 * checked on 5 December 2026.
 */
export const SOURCE_APPLE_TLS_SECURITY = {
  title: 'TLS security',
  body: 'Apple Platform Security',
  year: 2026,
  url: 'https://support.apple.com/guide/security/tls-security-sec100a75d12/web',
} as const satisfies CitationInput;

/**
 * Mozilla Hacks announcement of CRLite in Firefox desktop, 19 August 2025,
 * checked on 5 December 2026.
 */
export const SOURCE_MOZILLA_CRLITE_2025 = {
  title: 'CRLite: Fast, private, and comprehensive certificate revocation checking in Firefox',
  body: 'Mozilla Hacks',
  year: 2025,
  url: 'https://hacks.mozilla.org/2025/08/crlite-fast-private-and-comprehensive-certificate-revocation-checking-in-firefox/',
} as const satisfies CitationInput;

export const CERTIFICATES_SOURCES = [
  SOURCE_RFC_5280,
  SOURCE_RFC_6960,
  SOURCE_RFC_9654,
  SOURCE_RFC_9162,
  SOURCE_CABF_TLS_BR_2_3_2,
  SOURCE_CABF_NSR_2_0_6,
  SOURCE_CHROME_ROOT_STORE_FAQ,
  SOURCE_CHROME_CRLSETS,
  SOURCE_CHROME_CT_POLICY,
  SOURCE_APPLE_TLS_SECURITY,
  SOURCE_MOZILLA_CRLITE_2025,
] as const satisfies readonly CitationInput[];

/** IETF RFC 2246, January 1999. Historic. */
export const SOURCE_RFC_2246 = {
  title: 'The TLS Protocol Version 1.0',
  body: 'IETF',
  docNumber: 'RFC 2246',
  year: 1999,
  url: 'https://www.rfc-editor.org/rfc/rfc2246',
} as const satisfies CitationInput;

/** IETF RFC 4346, April 2006. Historic. */
export const SOURCE_RFC_4346 = {
  title: 'The Transport Layer Security (TLS) Protocol Version 1.1',
  body: 'IETF',
  docNumber: 'RFC 4346',
  year: 2006,
  url: 'https://www.rfc-editor.org/rfc/rfc4346',
} as const satisfies CitationInput;

/** IETF RFC 5246, August 2008. Obsoleted by RFC 8446 and RFC 9846. */
export const SOURCE_RFC_5246 = {
  title: 'The Transport Layer Security (TLS) Protocol Version 1.2',
  body: 'IETF',
  docNumber: 'RFC 5246',
  year: 2008,
  url: 'https://www.rfc-editor.org/rfc/rfc5246',
} as const satisfies CitationInput;

/** IETF RFC 6176, March 2011. */
export const SOURCE_RFC_6176 = {
  title: 'Prohibiting Secure Sockets Layer (SSL) Version 2.0',
  body: 'IETF',
  docNumber: 'RFC 6176',
  year: 2011,
  url: 'https://www.rfc-editor.org/rfc/rfc6176',
} as const satisfies CitationInput;

/** IETF RFC 7568, June 2015. */
export const SOURCE_RFC_7568 = {
  title: 'Deprecating Secure Sockets Layer Version 3.0',
  body: 'IETF',
  docNumber: 'RFC 7568',
  year: 2015,
  url: 'https://www.rfc-editor.org/rfc/rfc7568',
} as const satisfies CitationInput;

/** IETF RFC 8996, March 2021. Best Current Practice. */
export const SOURCE_RFC_8996 = {
  title: 'Deprecating TLS 1.0 and TLS 1.1',
  body: 'IETF',
  docNumber: 'RFC 8996',
  year: 2021,
  url: 'https://www.rfc-editor.org/rfc/rfc8996',
} as const satisfies CitationInput;

/**
 * IETF RFC 9954, July 2026. Informational. Design discussion for hybrid
 * key exchange in TLS 1.3. The standardized hybrid groups are in RFC 10024.
 */
export const SOURCE_RFC_9954 = {
  title: 'Hybrid Key Exchange in TLS 1.3',
  body: 'IETF',
  docNumber: 'RFC 9954',
  year: 2026,
  url: 'https://www.rfc-editor.org/rfc/rfc9954',
} as const satisfies CitationInput;

/**
 * IETF RFC 10024, August 2026. Proposed Standard. Defines X25519MLKEM768,
 * SecP256r1MLKEM768, and SecP384r1MLKEM1024. Checked on 5 December 2026.
 */
export const SOURCE_RFC_10024 = {
  title: 'Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3',
  body: 'IETF',
  docNumber: 'RFC 10024',
  year: 2026,
  url: 'https://www.rfc-editor.org/rfc/rfc10024',
} as const satisfies CitationInput;

/**
 * Google Online Security Blog, 13 September 2024. Announces Chrome 131
 * switching the TLS 1.3 hybrid from the experimental X25519Kyber768
 * code point to the ML-KEM hybrid at 0x11EC. Checked on 5 December 2026.
 */
export const SOURCE_CHROME_MLKEM_2024 = {
  title: 'A new path for Kyber on the web',
  body: 'Google Online Security Blog',
  year: 2024,
  url: 'https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html',
} as const satisfies CitationInput;

/**
 * Firefox 132.0 release notes, 29 October 2024. Added support for the
 * TLS 1.3 post-quantum key exchange named mlkem768x25519, which is the
 * X25519MLKEM768 group later standardized in RFC 10024. Checked on
 * 5 December 2026.
 */
export const SOURCE_FIREFOX_132_NOTES = {
  title: 'Firefox 132.0 Release Notes',
  body: 'Mozilla',
  year: 2024,
  url: 'https://www.firefox.com/en-US/firefox/132.0/releasenotes/',
} as const satisfies CitationInput;

/**
 * Mozilla Firefox administrator reference for the
 * PostQuantumKeyAgreementEnabled policy. The live page, last updated
 * 4 December 2026 and checked on 5 December 2026, says Firefox offers
 * hybrid X25519 + ML-KEM-768 key agreement by default.
 */
export const SOURCE_FIREFOX_PQ_POLICY = {
  title: 'PostQuantumKeyAgreementEnabled',
  body: 'Firefox administrator reference',
  year: 2026,
  url: 'https://firefox-admin-docs.mozilla.org/reference/policies/postquantumkeyagreementenabled/',
} as const satisfies CitationInput;

/**
 * RFC 8446 is the original TLS 1.3 publication, now obsoleted. It is linked
 * from the TLS history page prose rather than this list, because it shares
 * its official title with RFC 9846, the current standard.
 */
export const TLS_HISTORY_SOURCES = [
  SOURCE_RFC_6176,
  SOURCE_RFC_7568,
  SOURCE_RFC_2246,
  SOURCE_RFC_4346,
  SOURCE_RFC_5246,
  SOURCE_RFC_8996,
  SOURCE_RFC_9846,
  SOURCE_RFC_9954,
  SOURCE_RFC_10024,
  SOURCE_CHROME_MLKEM_2024,
  SOURCE_FIREFOX_132_NOTES,
  SOURCE_FIREFOX_PQ_POLICY,
  SOURCE_APPLE_TLS_SECURITY,
] as const satisfies readonly CitationInput[];

/** Peter W. Shor, SIAM Journal on Computing 26(5), 1484–1509, October 1997. */
export const SOURCE_SHOR_1997 = {
  title:
    'Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer',
  body: 'SIAM Journal on Computing',
  year: 1997,
  url: 'https://doi.org/10.1137/S0097539795293172',
} as const satisfies CitationInput;

/**
 * NIST public explainer “What Is Post-Quantum Cryptography?”, created 13 August
 * 2024 and updated 27 February 2026. Checked on 5 December 2026. It states that
 * no one knows when a cryptographically relevant quantum computer will appear,
 * and that experts’ estimates range from a few years to a few decades.
 */
export const SOURCE_NIST_PQC_EXPLAINER = {
  title: 'What Is Post-Quantum Cryptography?',
  body: 'NIST',
  year: 2026,
  url: 'https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography',
} as const satisfies CitationInput;

/**
 * Joint CISA, NSA, and NIST fact sheet, announced 21 August 2023. Checked on
 * 5 December 2026.
 */
export const SOURCE_CISA_QUANTUM_READINESS_2023 = {
  title: 'Quantum-Readiness: Migration to Post-Quantum Cryptography',
  body: 'CISA, NSA, and NIST',
  year: 2023,
  url: 'https://www.cisa.gov/sites/default/files/2023-08/Quantum-Readiness%20-%20Migration%20to%20Post-Quantum%20Cryptography_508c.pdf',
} as const satisfies CitationInput;

/**
 * NSA public explainer “Post-Quantum Cryptography: A Digital Armor,”
 * 1 October 2026. Checked on 5 December 2026.
 */
export const SOURCE_NSA_PQC_ARMOR_2026 = {
  title: 'Post-Quantum Cryptography: A Digital Armor',
  body: 'National Security Agency',
  year: 2026,
  url: 'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4616296/post-quantum-cryptography-a-digital-armor/',
} as const satisfies CitationInput;

export const POST_QUANTUM_SOURCES = [
  SOURCE_SHOR_1997,
  SOURCE_IR_8547,
  SOURCE_NIST_PQC_EXPLAINER,
  SOURCE_CISA_QUANTUM_READINESS_2023,
  SOURCE_NSA_PQC_ARMOR_2026,
] as const satisfies readonly CitationInput[];

/** NIST FIPS 203, final 13 August 2024. Checked on 5 December 2026; still the current final. */
export const SOURCE_FIPS_203 = {
  title: 'Module-Lattice-Based Key-Encapsulation Mechanism Standard',
  body: 'NIST',
  docNumber: 'FIPS 203',
  year: 2024,
  url: 'https://doi.org/10.6028/NIST.FIPS.203',
} as const satisfies CitationInput;

/** NIST FIPS 204, final 13 August 2024. Checked on 5 December 2026; still the current final. */
export const SOURCE_FIPS_204 = {
  title: 'Module-Lattice-Based Digital Signature Standard',
  body: 'NIST',
  docNumber: 'FIPS 204',
  year: 2024,
  url: 'https://doi.org/10.6028/NIST.FIPS.204',
} as const satisfies CitationInput;

/** NIST FIPS 205, final 13 August 2024. Checked on 5 December 2026; still the current final. */
export const SOURCE_FIPS_205 = {
  title: 'Stateless Hash-Based Digital Signature Standard',
  body: 'NIST',
  docNumber: 'FIPS 205',
  year: 2024,
  url: 'https://doi.org/10.6028/NIST.FIPS.205',
} as const satisfies CitationInput;

/**
 * NIST news announcement that the Secretary of Commerce approved FIPS 203, 204,
 * and 205, 13 August 2024. Checked on 5 December 2026.
 */
export const SOURCE_NIST_PQC_FIPS_ANNOUNCEMENT_2024 = {
  title:
    'Announcing Approval of Three Federal Information Processing Standards (FIPS) for Post-Quantum Cryptography',
  body: 'NIST',
  year: 2024,
  url: 'https://www.nist.gov/news-events/news/2024/08/announcing-approval-three-federal-information-processing-standards-fips',
} as const satisfies CitationInput;

/**
 * NIST IR 8413-upd1, July 2022, including updates as of 26 September 2022.
 * This errata update supersedes the original IR 8413 of 5 July 2022. Checked
 * on 5 December 2026.
 */
export const SOURCE_IR_8413_UPD1 = {
  title:
    'Status Report on the Third Round of the NIST Post-Quantum Cryptography Standardization Process',
  body: 'NIST',
  docNumber: 'IR 8413-upd1',
  year: 2022,
  url: 'https://doi.org/10.6028/NIST.IR.8413-upd1',
} as const satisfies CitationInput;

/**
 * NIST IR 8545, final 11 March 2025. Records the selection of HQC for a future
 * key-establishment standard. Checked on 5 December 2026.
 */
export const SOURCE_IR_8545 = {
  title:
    'Status Report on the Fourth Round of the NIST Post-Quantum Cryptography Standardization Process',
  body: 'NIST',
  docNumber: 'IR 8545',
  year: 2025,
  url: 'https://doi.org/10.6028/NIST.IR.8545',
} as const satisfies CitationInput;

/** NIST SP 800-90A Rev. 1, June 2015. Removes Dual_EC_DRBG. Checked on 5 December 2026. */
export const SOURCE_SP_800_90A_R1 = {
  title: 'Recommendation for Random Number Generation Using Deterministic Random Bit Generators',
  body: 'NIST',
  docNumber: 'SP 800-90A Rev. 1',
  year: 2015,
  url: 'https://doi.org/10.6028/NIST.SP.800-90Ar1',
} as const satisfies CitationInput;

/**
 * NIST news announcement, 21 April 2014, that Dual_EC_DRBG was removed from the
 * draft revision of SP 800-90A and that current users should transition. Checked
 * on 5 December 2026.
 */
export const SOURCE_NIST_DUAL_EC_REMOVAL_2014 = {
  title: 'NIST Removes Cryptography Algorithm from Random Number Generator Recommendations',
  body: 'NIST',
  year: 2014,
  url: 'https://www.nist.gov/news-events/news/2014/04/nist-removes-cryptography-algorithm-from-random-number-generator-recommendations',
} as const satisfies CitationInput;

export const ML_DSA_SOURCES = [
  SOURCE_FIPS_204,
  SOURCE_FIPS_203,
  SOURCE_FIPS_205,
  SOURCE_NIST_PQC_FIPS_ANNOUNCEMENT_2024,
  SOURCE_IR_8413_UPD1,
  SOURCE_IR_8545,
  SOURCE_IR_8547,
  SOURCE_SP_800_90A_R1,
  SOURCE_NIST_DUAL_EC_REMOVAL_2014,
] as const satisfies readonly CitationInput[];
