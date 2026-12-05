import { CitationList } from '../components/Citation';
import { GoDeeper } from '../components/GoDeeper';
import { TlsHandshakeDemo } from '../components/TlsHandshakeDemo';
import { SOURCE_RFC_8446, TLS_HISTORY_SOURCES } from '../sources';

const TITLE = 'From SSL and TLS 1.0 to TLS 1.3';

export function TlsHistory() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        TLS is the protocol a browser uses to set up a private, authenticated connection over HTTPS.
        The initials once stood for Transport Layer Security, and the protocol grew out of an older
        design called SSL, or Secure Sockets Layer. This page is a plain-language story of what
        changed from SSL and TLS 1.0 through TLS 1.3, and why the later design matters: RSA key
        exchange was removed, public-key key exchange now provides forward secrecy, the handshake
        usually finishes in one round trip, weak ciphers were dropped, more of the handshake is
        encrypted, and browsers now offer a hybrid post-quantum key exchange such as X25519MLKEM768.
      </p>

      <h2>From SSL to TLS 1.3</h2>
      <p>
        SSL 2.0 is prohibited by RFC 6176, and SSL 3.0 is deprecated by RFC 7568. TLS 1.0 was
        published as RFC 2246 in 1999, and TLS 1.1 as RFC 4346 in 2006. RFC 8996, a Best Current
        Practice from 2021, deprecates both TLS 1.0 and TLS 1.1. TLS 1.2, published as RFC 5246 in
        2008, is still widely used, but it is no longer the current version of the protocol.
      </p>
      <p>
        TLS 1.3 was first published as <a href={SOURCE_RFC_8446.url}>RFC 8446</a> in August 2018.
        The current TLS 1.3 standard is RFC 9846, published in July 2026. RFC 9846 is a
        backward-compatible maintenance revision: it keeps the same TLS version number as RFC 8446
        and obsoletes that document. The major design differences from TLS 1.2 that this page
        describes were already in RFC 8446 and are restated in RFC 9846.
      </p>

      <h2>What changed in TLS 1.3, and why it matters</h2>
      <p>
        RFC 9846, section 1.3, states that static RSA and Diffie–Hellman cipher suites have been
        removed, and that all public-key based key exchange mechanisms now provide forward secrecy.
        In the older RSA key exchange, the client encrypted a secret to the server’s long-term
        certificate key. If that private key was stolen later, recorded traffic could be decrypted.
        Forward secrecy means a later theft of the certificate key is not enough, by itself, to
        decrypt old sessions, because each session’s secret came from an ephemeral key agreement
        rather than from encrypting to a long-term key.
      </p>
      <p>
        The handshake also got shorter. A typical TLS 1.2 handshake takes two round trips before
        application data can flow. A typical TLS 1.3 handshake takes one round trip, because the
        client sends a key share in its first message. TLS 1.3 also defines a 0-RTT mode that can
        send application data even earlier; this page does not walk through 0-RTT, because that mode
        has different replay properties and would need its own explanation.
      </p>
      <p>
        The remaining symmetric algorithms in TLS 1.3 are all authenticated encryption with
        associated data (AEAD). Legacy stream and block-cipher constructions that TLS 1.2 still
        allowed are gone from the new version. And more of the handshake itself is private: all
        handshake messages after ServerHello are encrypted, so the server certificate is no longer
        sent in the clear the way it is in TLS 1.2.
      </p>
      <p>
        A later standard, RFC 10024, adds hybrid post-quantum key agreement to TLS 1.3. The group
        named X25519MLKEM768 combines ML-KEM-768 with X25519, so the shared secret holds if either
        algorithm remains unbroken. That is key exchange only; this page does not claim that
        certificates or signatures are post-quantum. A browser that offers the group by default will
        use it only when the server also agrees to it. Google announced in September 2024 that
        Chrome 131 would switch to this standardized hybrid (code point 0x11EC). Chrome’s security
        team later reported that ML-KEM was enabled by default as of Chrome 131, which reached the
        stable channel on 12 November 2024. Firefox 132 added support the same year, under the
        earlier name mlkem768x25519; Mozilla’s administrator documentation, last updated 4 December
        2026, says Firefox offers hybrid X25519 + ML-KEM-768 key agreement by default. Apple
        Platform Security, published 28 January 2026, says X25519MLKEM768 is enabled by default for
        URLSession and the Network framework on iOS 26, iPadOS 26, and later.
      </p>

      <TlsHandshakeDemo />

      <GoDeeper>
        <h2>How this maps to the RFCs</h2>
        <p>
          The TLS 1.2 column follows the classic full handshake in RFC 5246, without a client
          certificate: ClientHello; ServerHello, Certificate, and ServerHelloDone;
          ClientKeyExchange, ChangeCipherSpec, and Finished; then the server ChangeCipherSpec and
          Finished. In static RSA key exchange, ServerKeyExchange is omitted because the client
          encrypts the premaster secret to the server’s RSA certificate key. If the same TLS 1.2
          connection had used ephemeral (EC)DHE, a ServerKeyExchange message would have carried the
          server’s ephemeral share, and that path would provide forward secrecy. The demo uses the
          RSA path so the removal in TLS 1.3 is visible.
        </p>
        <p>
          The TLS 1.3 column follows RFC 9846, Figure 1: ClientHello with a key_share; ServerHello
          with a key_share, still in the clear; then EncryptedExtensions, Certificate,
          CertificateVerify, and Finished under handshake encryption; then the client Finished, also
          encrypted. RFC 9846, section 1.3, is the source for the claims that static RSA and
          Diffie–Hellman cipher suites were removed, that public-key key exchange now provides
          forward secrecy, that a 0-RTT mode was added, and that handshake messages after
          ServerHello are encrypted. RFC 8446 first published those TLS 1.3 design changes in 2018.
          RFC 9846 section 1.2 lists the modest technical changes in the 2026 revision, such as
          forbidding KeyShare reuse, forbidding negotiation of TLS 1.0 and 1.1 to match RFC 8996,
          and adopting “main secret” terminology.
        </p>
        <p>
          Two simplifications in the walk-through are worth stating. First, some TLS 1.3
          implementations still send a ChangeCipherSpec record so older middleboxes do not break;
          RFC 9846 treats that as compatibility behavior, not as a real handshake message, so the
          TLS 1.3 column omits it. Second, the demo does not show HelloRetryRequest, pre-shared
          keys, session tickets, client certificates, or 0-RTT.
        </p>

        <h2>Hybrid post-quantum key exchange</h2>
        <p>
          RFC 9954 describes the idea of a post-quantum / traditional hybrid key exchange in TLS
          1.3. RFC 10024 is the Proposed Standard that defines the groups, including X25519MLKEM768,
          SecP256r1MLKEM768, and SecP384r1MLKEM1024. RFC 10024 notes that the name X25519MLKEM768
          does not follow the usual naming order in RFC 9954, for historical reasons: the client
          share is the ML-KEM-768 encapsulation key followed by the X25519 share. A client offering
          the group, even by default, does not mean every connection uses it; the server has to
          select it.
        </p>
      </GoDeeper>

      <CitationList sources={TLS_HISTORY_SOURCES} />
    </>
  );
}
