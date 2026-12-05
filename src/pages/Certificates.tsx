import { CitationList } from '../components/Citation';
import { ChainOfTrustIllustration } from '../components/FlowDiagram';
import { GoDeeper } from '../components/GoDeeper';
import { CERTIFICATES_SOURCES } from '../sources';

const TITLE = 'Certificate authorities';

export function Certificates() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        When a browser connects to a website, it needs to know that the public key it is about to
        use really belongs to that site. A certificate is a signed statement that binds a name to a
        public key. You do not have to trust that one site by itself. You follow a short chain of
        signatures that ends at a root certificate already stored on your device.
      </p>

      <h2>The chain of trust</h2>
      <p>
        A typical public website certificate is signed by an intermediate certificate authority, not
        by a root. That intermediate is itself signed by a root. The root is already in a list on
        your device or in your browser, called a root store. If each signature checks out, and if
        the names and dates are in order, the browser treats the site certificate as trusted. That
        path from the site certificate up to a trusted root is the chain of trust. RFC 5280 is the
        current Internet profile for these certificates and for how a relying party walks the path.
      </p>

      <ChainOfTrustIllustration />

      <p>
        The names in the diagram are invented for this page. The site is shop.example.test, a name
        reserved for documentation, and the two authorities are teaching labels only. This page does
        not include real certificates or any private keys.
      </p>

      <h2>Why roots are kept isolated</h2>
      <p>
        The root private key is the most valuable secret in the chain. If it is stolen, an attacker
        can sign new intermediates, and those would look trusted to any device that already has that
        root. Roots are therefore used rarely. Under the CA/Browser Forum Baseline Requirements, a
        root private key must not be used to sign ordinary website certificates. It may sign a
        certificate that represents the root itself, certificates for subordinate (intermediate)
        authorities, a few infrastructure certificates, and certificates used to verify OCSP
        responses.
      </p>
      <p>
        The current Network and Certificate System Security Requirements, Version 2.0.6 (13 November
        2026), require Root CA Systems to sit on physically separate networks from the rest of the
        CA infrastructure, and they require multi-party physical access control. The same document
        defines an air-gapped system as one that is physically and logically disconnected from all
        other systems, and it refers to both air-gapped and other Root CA Systems. Many operators
        keep root systems offline except when they are brought up, under tightly controlled
        procedures, to sign a new intermediate. The reason is the same in every case: reduce the
        chance that the root private key is ever exposed.
      </p>

      <h2>What a root store is</h2>
      <p>
        A root store, sometimes called a trust store, is the list of root certificates that a
        browser or operating system trusts by default. Chrome ships the Chrome Root Store and, on
        most platforms, verifies certificates against it with the Chrome Certificate Verifier. Other
        vendors, including Apple, Microsoft, and Mozilla, also maintain root stores. A website
        certificate is only as trusted as the root it chains to, and as the rules the vendor uses to
        admit or remove that root.
      </p>

      <h2>Revocation, and why it is not perfect</h2>
      <p>
        A certificate can be revoked before it expires: the key may have been stolen, the
        certificate may have been issued by mistake, or the site may no longer be entitled to the
        name. Certificate revocation lists (CRLs), profiled in RFC 5280, are signed lists of revoked
        serial numbers. The Online Certificate Status Protocol (OCSP), profiled in RFC 6960, lets
        software ask an authority about one certificate. Both exist so a relying party can find out
        that a still-unexpired certificate should no longer be trusted.
      </p>
      <p>
        In practice, revocation on the public web is not a complete guarantee. Checking a CRL or
        asking an OCSP server in real time can be slow, and a live OCSP request reveals to the
        responder, and often to anyone on the path, which site you are about to visit. For a long
        time many clients treated a failed check as a soft failure and connected anyway, which
        undermines the protection. The CA/Browser Forum still requires CAs to publish CRLs. OCSP is
        optional: a subscriber certificate may include an OCSP URL, but it does not have to, and a
        short-lived certificate (seven days or less, for certificates issued on or after 15 March
        2026) does not even have to include a CRL pointer.
      </p>
      <p>
        Browsers have moved toward pushing revocation data out to the client, and they do not all do
        the same thing. Chrome, by default, does not generally perform online OCSP or CRL checks. It
        uses CRLSets, which always block revoked CA certificates trusted in Chrome, and which also
        block some server certificates, currently those revoked for key compromise or privilege
        withdrawn. That is not every revoked leaf certificate. Firefox, starting with desktop
        Firefox 137, uses CRLite: a compact, regularly updated encoding of revoked certificates that
        appear in Certificate Transparency logs, queried locally so the visit is not revealed to an
        OCSP server. Firefox 142 also disabled the OCSP fallback for domain-validated certificates
        that the user’s CRLite data does not cover, according to a comment on Mozilla’s CRLite issue
        tracker. Apple devices are periodically updated with an aggregated list of revoked and
        constrained certificates drawn from CRLs; if a CA has too many revocations to list
        individually, a trust evaluation may require a live OCSP response and fail if that response
        is not available. Those designs improve on a blind soft-fail, but they still differ in
        coverage, freshness, and failure behavior. This page does not claim that revocation always
        works, or that every revoked certificate is caught in every browser.
      </p>

      <h2>Certificate Transparency</h2>
      <p>
        Certificate Transparency is a system of public, append-only logs of issued certificates. The
        logs do not stop a bad certificate from being issued. They are meant to make issuance
        visible, so that a domain owner, a browser vendor, or anyone else can notice a suspect
        certificate and seek to have it revoked or otherwise handled. RFC 9162, Certificate
        Transparency Version 2.0 (December 2021, Experimental), is the current IETF document; it
        obsoletes RFC 6962. Much of today&apos;s deployment still uses the RFC 6962 submission
        interface and signed certificate timestamps, and the Baseline Requirements still describe
        the timestamp list in terms of RFC 6962. Chrome requires publicly trusted TLS certificates
        to be accompanied by signed timestamps that satisfy the Chrome Certificate Transparency
        Policy, except in some enterprise configurations.
      </p>

      <h2>Why certificate lifetimes have been getting shorter</h2>
      <p>
        A shorter lifetime shrinks the window in which a stolen key or a bad certificate can be
        used, including in cases where revocation is late, incomplete, or not checked. The current
        CA/Browser Forum Baseline Requirements, Version 2.3.2 (3 December 2026), cap the validity of
        a newly issued publicly trusted TLS subscriber certificate at 200 days for certificates
        issued on or after 15 March 2026 and before 15 March 2027. The same schedule tightens that
        cap to 100 days from 15 March 2027, and to 47 days from 15 March 2029. Those later steps are
        already in the current requirements; they are not guesses. Certificates issued before each
        date keep their original expiry. The rules apply to publicly trusted TLS certificates, not
        to a private internal CA.
      </p>

      <GoDeeper>
        <h3>Walking a sample chain</h3>
        <p>
          Imagine a visitor opening https://shop.example.test. The server presents a site
          certificate whose subject alternative name includes shop.example.test, signed by
          &quot;Teaching Intermediate CA.&quot; The server also presents that intermediate
          certificate, signed by &quot;Teaching Root CA.&quot; The visitor&apos;s browser already
          has Teaching Root CA in its root store. Checking the chain means verifying each signature,
          checking that the names link (each certificate&apos;s issuer matches the subject of the
          next certificate up), checking validity dates, and applying the path validation rules in
          RFC 5280, together with any policy the browser adds, such as required Certificate
          Transparency timestamps. This walk-through uses invented names only. No real certificate,
          and no private key, appears on this page or in this repository.
        </p>
        <p>
          The root key would not have signed the site certificate directly. Section 6.1.7 of the
          Baseline Requirements forbids using a root private key to sign subscriber certificates.
          The intermediate exists so that the root can stay isolated, and so that an intermediate
          can be replaced without replacing the root in every device.
        </p>

        <h3>Relevant rules and RFCs</h3>
        <p>
          RFC 5280 (May 2008) remains the current Proposed Standard for the Internet profile of
          X.509 version 3 certificates, version 2 CRLs, and certification path validation. It has
          been updated by later RFCs, including RFC 10007 in June 2026, but it has not been
          replaced. RFC 6960 (June 2013) is the current Proposed Standard for OCSP; it obsoletes RFC
          2560 and RFC 6277. The OCSP nonce extension is specified in RFC 9654 (August 2024), which
          updates RFC 6960 and obsoletes RFC 8954.
        </p>
        <p>
          The CA/Browser Forum Baseline Requirements, Version 2.3.2, are the current TLS server
          certificate policy adopted by the Forum as of 3 December 2026. Besides the lifetime
          schedule in section 6.3.2 and the root-signing limits in section 6.1.7, they require CAs
          to publish CRLs (section 4.9.7) and set out when OCSP, if offered, must be available
          (section 4.9.9). CA private keys must be protected in a module that meets at least FIPS
          140-2 level 3, FIPS 140-3 level 3, or a comparable Common Criteria target (section 6.2.7).
          The companion Network and Certificate System Security Requirements, Version 2.0.6, are the
          current Forum rules for how CA systems, including Root CA Systems, must be isolated and
          accessed.
        </p>
      </GoDeeper>

      <CitationList sources={CERTIFICATES_SOURCES} />
    </>
  );
}
