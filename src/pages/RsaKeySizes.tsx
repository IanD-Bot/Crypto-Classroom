import { CitationList } from '../components/Citation';
import { GoDeeper } from '../components/GoDeeper';
import { RsaSizeEstimateTable } from '../components/RsaSizeEstimateTable';
import { TinyRsaDemo } from '../components/TinyRsaDemo';
import { RSA_KEY_SIZES_SOURCES } from '../sources';

const TITLE = 'RSA key sizes';

export function RsaKeySizes() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        An RSA public key includes a modulus, a large number that is the product of two secret
        primes. A longer modulus is not just a little harder to break. The work to factor it grows
        very quickly, which is why 2048 bits is not &quot;twice as strong&quot; as 1024, and why a
        few tens of bits can be factored in a browser while thousands of bits remain far out of
        reach of that kind of demonstration.
      </p>

      <h2>1024, 2048, 3072, and 4096 bits</h2>
      <p>
        Those four sizes are the ones you are most likely to see discussed for RSA. NIST estimates
        their classical security strength in SP 800-57 Part 1, Table 2, as of the 2020 publication
        of Revision 5. A 1024-bit modulus is estimated at 80 bits of security or less. A 2048-bit
        modulus is estimated at 112 bits. A 3072-bit modulus is estimated at 128 bits, comparable in
        that table to AES-128. A 4096-bit modulus is not listed; the table jumps from 3072 bits to
        7680 bits (estimated at 192 bits). Those security strengths are estimates, based on accepted
        methods at the time of publication, not stopwatch measurements.
      </p>

      <div className="callout" role="note">
        <p>
          <strong>1024-bit RSA must not be used for new keys.</strong> Under the current final NIST
          transition recommendation, SP 800-131A Rev. 2 (2019), a modulus shorter than 2048 bits is{' '}
          <em>disallowed</em> for applying cryptographic protection, including generating a digital
          signature and RSA key agreement or key transport. Verifying an old signature with a
          modulus of at least 1024 bits and less than 2048 bits is allowed only as{' '}
          <em>legacy use</em>. NIST required a classical security strength of at least 112 bits for
          applying protection after the earlier 80-bit requirement ended; 1024-bit RSA does not meet
          that bar.
        </p>
      </div>

      <p>
        Under that same 2019 recommendation, moduli of 2048 bits or more are acceptable for those
        jobs today. That is a statement about classical computers and the current final of SP
        800-131A. It is not a promise that 2048-bit RSA will stay the recommended size forever. In
        October 2026 NIST published IR 8547, which describes a separate plan to move away from
        quantum-vulnerable public-key algorithms, including RSA at approved sizes. Later pages cover
        that transition. Do not confuse it with the already-finished decision that 1024-bit RSA must
        not be used for new protection.
      </p>

      <TinyRsaDemo />

      <h2>Published estimates for larger sizes</h2>
      <p>
        The tiny demo above is a measurement of a teaching-size modulus in this browser. The table
        below is different: it collects published estimates and current NIST status for 1024, 2048,
        3072, and 4096 bits. Every extrapolated work or time figure is labeled as an estimate, not a
        measurement, and is cited. Where the sources on this page do not publish a core-year or
        calendar-year figure, the table says so instead of inventing a &quot;years to crack&quot;
        number. Some of the factoring estimates are more than a decade old, they assume then-current
        hardware, and they do not always use the same wording; the table says that too.
      </p>
      <p>
        Later measured factoring records are still far smaller than the sizes NIST allows today. The
        RSA-240 challenge, a 795-bit modulus, was factored in December 2019, and RSA-250, a
        250-decimal-digit challenge modulus, was factored on 28 February 2020, both with the number
        field sieve, as announced by Boudot, Gaudry, Guillevic, Heninger, Thomé, and Zimmermann.
        Those are measurements of specific challenge numbers, not estimates for 2048-bit keys.
        Published estimates for 2048-bit RSA differ: Lenstra, Kleinjung, and Thomé (2013) give an
        approximate security level of 106 bits, while NIST SP 800-57 Part 1, Table 2, groups
        2048-bit RSA with 112 bits of security. This page cites both figures and does not invent a
        third.
      </p>

      <RsaSizeEstimateTable />

      <GoDeeper>
        <h3>What the modulus size is</h3>
        <p>
          The bit length of an RSA key usually means the bit length of the modulus n, the product of
          two secret primes p and q. The public exponent and the private exponent are computed from
          those primes. If an attacker can factor n, they can recover the private key. The security
          of RSA against a classical attacker therefore rests, in practice, on factoring remaining
          hard for that size of n.
        </p>

        <h3>The general and special number field sieves</h3>
        <p>
          The best generally applicable classical method for factoring RSA-like moduli is the
          general number field sieve (GNFS, often just called the number field sieve). A related
          method, the special number field sieve (SNFS), is much faster, but only for integers of a
          special form. A typical RSA modulus is not of that form, so estimates for RSA use the
          general method, not the special one. Mixing the two leads to misleading comparisons.
        </p>
        <p>
          A concrete measurement, not an estimate, is the 12 December 2009 factorization of RSA-768,
          a 768-bit RSA Challenge modulus, by the number field sieve (Kleinjung and others, 2010).
          That paper said factoring a 1024-bit RSA modulus would be about a thousand times harder
          than that 768-bit record. Later papers turned similar extrapolations into core-year
          estimates; those figures appear in the table as estimates and are dated.
        </p>

        <h3>How these sizes compare to symmetric and elliptic-curve levels</h3>
        <p>
          SP 800-57 Part 1, Table 2, lists estimated comparable strengths as of May 2020, using
          then-known methods. In that table, 1024-bit RSA is grouped with an estimated maximum
          security strength of 80 bits or less, 2048-bit RSA with 112 bits (and elliptic-curve order
          sizes of 224 to 255 bits), 3072-bit RSA with 128 bits (AES-128, and elliptic-curve order
          sizes of 256 to 383 bits, which include P-256), and 7680-bit RSA with 192 bits (AES-192).
          The publication notes that these equivalences may change with new algorithms or with
          quantum computing. There is no 4096-bit row; this page does not invent one.
        </p>
        <p>
          The same publication’s Table 4 gave a long-term schedule in which applying protection at
          112 bits of security would be disallowed from 2031. IR 8547, published in October 2026,
          says those guidelines had projected that 112-bit public-key schemes would be disallowed on
          1 January 2031, but that NIST will instead deprecate quantum-vulnerable digital signature
          algorithms after 2030 and disallow their use under NIST standards and guidelines after
          2035, because of the need to migrate to quantum-resistant algorithms. SP 800-131A Rev. 3
          was still an initial public draft as of December 2026, not a final. The current final of
          SP 800-131A remains Revision 2. The post-quantum move itself is covered on later pages.
        </p>
      </GoDeeper>

      <CitationList sources={RSA_KEY_SIZES_SOURCES} />
    </>
  );
}
