import { CitationList } from '../components/Citation';
import { GoDeeper } from '../components/GoDeeper';
import { ML_DSA_SOURCES } from '../sources';

const TITLE = 'ML-DSA, ML-KEM, and SLH-DSA';

export function MlDsa() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        ML-DSA is a digital signature standard from NIST’s post-quantum competition. It is derived
        from CRYSTALS-Dilithium and was published as FIPS 204 on 13 August 2024. That document is
        still the current final standard. New signatures matter because today’s widely used schemes
        would not stay safe against a cryptanalytically relevant quantum computer. The process that
        produced ML-DSA, and its companions ML-KEM and SLH-DSA, was designed to be public and
        inspectable: a multi-year global competition, open analysis, and published parameters with
        no hidden constants.
      </p>

      <h2>What ML-DSA is</h2>
      <p>
        A digital signature lets a reader check that a message or file has not been altered and that
        it came from the holder of a particular private key. FIPS 204 specifies ML-DSA, a
        lattice-based signature algorithm that NIST believes is secure even against an adversary
        with a large-scale quantum computer. The standard is derived from the CRYSTALS-Dilithium
        submission to NIST’s Post-Quantum Cryptography Standardization project. It includes three
        approved parameter sets, named ML-DSA-44, ML-DSA-65, and ML-DSA-87, which offer different
        trade-offs between security strength and size or speed. FIPS 204 says the security of ML-DSA
        is based on the Module Learning with Errors (MLWE) problem together with a nonstandard
        variant of the Module Short Integer Solution problem that it calls SelfTargetMSIS.
      </p>
      <p>
        As of 5 December 2026, the 13 August 2024 finals of FIPS 203, 204, and 205 remain the
        current standards. NIST’s publication pages for FIPS 203 and FIPS 204 also list errata —
        minor issues that NIST says will be corrected in a future update or revision. Those lists do
        not withdraw the 2024 standards, and this page cites the current finals.
      </p>

      <h2>Why new signatures matter</h2>
      <p>
        The signature schemes in wide use today, including those approved in FIPS 186-5, rest on
        factoring or discrete logarithms. A cryptanalytically relevant quantum computer could break
        those schemes. If that happened, an attacker could forge signatures: they could impersonate
        a software publisher, a certificate authority, or anyone else whose public key is trusted
        for authentication. Software updates, website certificates, and other signed records would
        no longer be reliable on their own.
      </p>
      <p>
        Harvest now, decrypt later is mainly a confidentiality problem, as the previous page
        explained. NIST IR 8547 describes that threat in terms of encrypted data and key
        establishment, and says the algorithm used for authentication may be transitioned at a
        different time. The next sentence is this page’s own explanation, not NIST’s wording: a
        signature protects authenticity rather than secrecy, so an attacker has nothing to decrypt
        later, and a later break of an old signature scheme does not go back and rewrite what was
        already verified. The transition is still urgent. When a suitable quantum computer exists,
        new forgeries become possible, and replacing certificates, signing keys, and verification
        software across a large system takes years, not days.
      </p>

      <h2>Why this process is designed to be trustworthy</h2>
      <p>
        NIST chose these algorithms through a public, multi-year, competition-like process. The
        first-round candidates were announced in December 2017, after the November 2017 submission
        deadline. Teams around the world submitted complete, public designs. Researchers analyzed
        them in the open, and NIST published status reports of the later rounds. In July 2022, NIST
        announced the selections from the third round, including CRYSTALS-Dilithium as the primary
        signature algorithm to implement, along with CRYSTALS-KYBER for key establishment and
        SPHINCS+ as a hash-based signature.
      </p>
      <p>
        The resulting standards publish their algorithms and parameter sets in full. Anyone can read
        the constants and the steps. There are no hidden parameters that only the designers can
        check. That openness is part of how the process is meant to earn trust: the claims can be
        inspected, criticized, and, if needed, corrected in public.
      </p>

      <h2>A contrast: Dual_EC_DRBG</h2>
      <p>
        Dual_EC_DRBG was a deterministic random bit generator that NIST once recommended. It was
        specified in NIST SP 800-90, published in June 2006 and replaced by a revised edition in
        March 2007. The structural issue is easy to state without a courtroom finding: the generator
        used two elliptic-curve points, P and Q, and the standard did not say how Q was derived. If
        someone knew a secret relationship between those two points, they could predict future
        output. At the Crypto conference in August 2007, Dan Shumow and Niels Ferguson of Microsoft
        presented this possibility in a short talk, and their last slide said they were not claiming
        that NIST intentionally put a back door in the generator. Hidden or unexplained constants
        are a problem because testers cannot rule that kind of weakness out.
      </p>
      <p>
        In September 2013, news reports prompted public concern about the generator. NIST
        immediately recommended against using it and reissued SP 800-90A for public comment. In
        April 2014, after the comment period, NIST removed Dual_EC_DRBG from the draft revision of
        its random-bit-generator recommendation, citing its own evaluation and a lack of public
        confidence, and recommended that current users move to one of the three remaining approved
        generators. In June 2015, NIST published SP 800-90A Revision 1, which omits Dual_EC_DRBG and
        keeps the other approved generators. Dual_EC_DRBG had also reached real products:
        researchers who studied RSA’s BSAFE library at USENIX Security 2014 reported that the
        library used it by default. This page does not claim a legal finding about who designed that
        weakness, or whether it was inserted on purpose. The lesson for later standards is the one
        above: published, inspectable parameters and no unexplained constants.
      </p>

      <h2>ML-KEM, the key-encapsulation companion</h2>
      <p>
        FIPS 203 specifies ML-KEM, a key-encapsulation mechanism derived from CRYSTALS-KYBER. A KEM
        lets two parties establish a shared secret key over a public channel. That secret can then
        be used with symmetric algorithms such as AES. This is the post-quantum companion to the
        key-establishment role that RSA and Diffie–Hellman have played. FIPS 203 approves three
        parameter sets, in order of increasing security strength and decreasing performance:
        ML-KEM-512, ML-KEM-768, and ML-KEM-1024. NIST describes the security of ML-KEM as related to
        the difficulty of the Module Learning with Errors problem, and says that at present ML-KEM
        is believed to be secure even against an adversary who has a quantum computer.
      </p>

      <h2>SLH-DSA, a hash-based alternative</h2>
      <p>
        FIPS 205 specifies SLH-DSA, a stateless hash-based digital signature algorithm based on
        SPHINCS+, which was also selected in the same competition. NIST included a hash-based
        signature so that the signature portfolio would not rest only on lattices. SLH-DSA uses
        approved hash functions, and its security is meant to follow from those hashes rather than
        from module-lattice problems. “Stateless” means the signer does not have to remember how
        many signatures it has already created, unlike the earlier stateful hash-based schemes in SP
        800-208. In the third-round report, NIST recommended Dilithium as the primary signature to
        implement and included SPHINCS+ so the signature portfolio would not rest only on lattices.
        SLH-DSA is that conservative, hash-based alternative.
      </p>

      <GoDeeper>
        <h2>Module-LWE, module-SIS, and hash-based signatures</h2>
        <p>
          This is a high-level sketch, not a complete definition, and it is not a recipe for an
          implementation. Nothing in this section should be treated as a substitute for FIPS 203,
          204, or 205.
        </p>
        <p>
          Learning with Errors, introduced in the mid-2000s, is a problem that starts from linear
          equations over a finite set of numbers and adds a little random noise. Recovering the
          secret from those noisy equations is believed to be hard, including for a quantum
          computer, at the sizes used in these standards. Module Learning with Errors, or
          module-LWE, is a structured variant of that problem. FIPS 203 relates the security of
          ML-KEM to module-LWE. FIPS 204 bases ML-DSA on module-LWE together with SelfTargetMSIS, a
          nonstandard variant of the module form of the short integer solution problem (module-SIS,
          or MSIS). The plain MSIS problem asks for a short non-zero solution to a system of linear
          equations.
        </p>
        <p>
          Hash-based signatures work differently. SLH-DSA builds a signature out of ordinary hash
          function calls, using one-time signatures and trees of hashes so that a single public key
          can cover many messages. Because the construction uses hash functions rather than a
          lattice problem, it is a hedge if a serious weakness were ever found in module-LWE or
          module-SIS. That is a design reason for having both families, not a claim that such a
          weakness is known.
        </p>
        <h2>Standards that are still being written</h2>
        <p>
          FALCON was also selected in July 2022. NIST has said it is developing a separate FIPS,
          later identified on the project page as FIPS 206, for a signature derived from FALCON.
          That standard is still in development and is not cited here as a finished FIPS. In March
          2025, NIST IR 8545 reported that HQC was selected as the only fourth-round
          key-establishment algorithm to standardize, to add a non-lattice option alongside ML-KEM.
          A FIPS for HQC has not been published as of 5 December 2026. This page covers the three
          current finals: FIPS 203, 204, and 205.
        </p>
      </GoDeeper>

      <CitationList sources={ML_DSA_SOURCES} />
    </>
  );
}
