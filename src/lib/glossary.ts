import type { SITE_ROUTES } from '../routes';

// Plain-language definitions of the terms used on the topic pages. Each
// definition is one or two sentences. Technical claims here repeat claims that
// the topic pages already cite; the glossary adds no new figures.

export type TopicPath = (typeof SITE_ROUTES)[number]['path'];

export interface GlossaryEntry {
  /** The term as the pages write it. */
  readonly term: string;
  /** Other spellings or abbreviations that the pages use for the same thing. */
  readonly aka?: readonly string[];
  /** One or two plain sentences. */
  readonly definition: string;
  /** The topic pages where the term is explained, for links back. */
  readonly see: readonly TopicPath[];
}

const ENTRIES: readonly GlossaryEntry[] = [
  {
    term: 'ASCII',
    definition:
      'A long-standing standard that gives each basic letter, digit, and punctuation mark a number, so plain English text can be stored as bytes.',
    see: ['/how-encryption-works', '/types-and-uses'],
  },
  {
    term: 'Argon2id',
    definition:
      'A password-hashing algorithm built to be slow and to use a lot of memory, which makes guessing passwords harder. OWASP’s password guidance recommends it.',
    see: ['/types-and-uses'],
  },
  {
    term: 'BSAFE',
    aka: ['RSA BSAFE'],
    definition:
      'A cryptography software library from RSA, the security company. Researchers reported that the versions they studied used Dual_EC_DRBG by default.',
    see: ['/ml-dsa'],
  },
  {
    term: 'CISA',
    aka: ['NSA', 'Cybersecurity and Infrastructure Security Agency', 'National Security Agency'],
    definition:
      'The U.S. Cybersecurity and Infrastructure Security Agency (CISA) and the National Security Agency (NSA). Both publish guidance on moving to post-quantum cryptography.',
    see: ['/post-quantum'],
  },
  {
    term: 'FALCON',
    definition:
      'A lattice-based signature algorithm that NIST selected in July 2022. NIST is developing a separate standard for it, which is not a finished FIPS.',
    see: ['/ml-dsa'],
  },
  {
    term: 'HQC',
    definition:
      'A key-establishment algorithm that NIST selected for standardization in March 2025, as a non-lattice option alongside ML-KEM. A final standard for it has not been published.',
    see: ['/ml-dsa'],
  },
  {
    term: 'IACR',
    aka: ['ePrint', 'International Association for Cryptologic Research'],
    definition:
      'The International Association for Cryptologic Research, which runs the ePrint Archive where researchers post cryptography papers before or alongside formal publication.',
    see: ['/post-quantum'],
  },
  {
    term: 'ICAO',
    definition:
      'The International Civil Aviation Organization. It publishes Doc 9303, the specification for machine readable travel documents such as chip passports.',
    see: ['/types-and-uses'],
  },
  {
    term: 'IEEE',
    definition:
      'The Institute of Electrical and Electronics Engineers, a professional organization that publishes technical standards and journals.',
    see: ['/public-and-private-keys', '/post-quantum'],
  },
  {
    term: 'Key share',
    aka: ['KeyShare'],
    definition:
      'In TLS 1.3, the client’s public value for a key exchange, sent in its first message so that the handshake can usually finish in one round trip.',
    see: ['/tls'],
  },
  {
    term: 'MiB',
    aka: ['mebibyte'],
    definition: 'A mebibyte: 1,048,576 bytes.',
    see: ['/types-and-uses'],
  },
  {
    term: 'NIST IR',
    aka: ['IR', 'Interagency or Internal Report'],
    definition:
      'A NIST Interagency or Internal Report, one of NIST’s report series. NIST IR 8547 is the report on the transition to post-quantum cryptography standards.',
    see: ['/post-quantum'],
  },
  {
    term: 'OMB',
    aka: ['Office of Management and Budget'],
    definition:
      'The U.S. Office of Management and Budget, which issues memoranda that direct federal agencies. M-26-15 is one of them.',
    see: ['/post-quantum'],
  },
  {
    term: 'OpenSSL',
    definition:
      'A widely used open-source cryptography toolkit, with a command-line tool that many guides use.',
    see: ['/public-and-private-keys', '/tls'],
  },
  {
    term: 'OWASP',
    aka: ['Open Worldwide Application Security Project'],
    definition:
      'The Open Worldwide Application Security Project, a nonprofit that publishes free guidance on building secure software, including cheat sheets on password and cryptographic storage.',
    see: ['/types-and-uses', '/practices'],
  },
  {
    term: 'S/MIME',
    aka: ['MIME'],
    definition: 'A standard for encrypting and signing email, described in RFC 8551.',
    see: ['/types-and-uses'],
  },
  {
    term: 'Special Publication',
    aka: ['SP'],
    definition:
      'A document in NIST’s SP 800 series on computer security, such as SP 800-57 on key management.',
    see: ['/how-encryption-works', '/types-and-uses'],
  },
  {
    term: 'USENIX Security',
    aka: ['USENIX'],
    definition: 'An annual academic conference on computer security.',
    see: ['/ml-dsa'],
  },
  {
    term: 'X25519',
    definition:
      'A widely used elliptic-curve Diffie–Hellman key exchange. In TLS 1.3 it is often paired with ML-KEM-768 in a hybrid group.',
    see: ['/tls'],
  },
  {
    term: 'AEAD',
    aka: ['authenticated encryption', 'Authenticated Encryption with Associated Data'],
    definition:
      'Authenticated encryption with associated data: encryption that also detects tampering, and that can check a header without hiding it. AES-GCM is an AEAD algorithm.',
    see: ['/types-and-uses'],
  },
  {
    term: 'AES',
    aka: ['Advanced Encryption Standard', 'AES-128', 'AES-192'],
    definition:
      'The Advanced Encryption Standard, a symmetric block cipher specified in FIPS 197. It works on 128-bit blocks and uses a key of 128, 192, or 256 bits.',
    see: ['/how-encryption-works', '/types-and-uses'],
  },
  {
    term: 'AES-GCM',
    aka: ['GCM', 'Galois/Counter Mode'],
    definition:
      'AES in Galois/Counter Mode, an authenticated encryption mode. It hides the plaintext and detects changes to the ciphertext, and it needs a nonce that is never reused with the same key.',
    see: ['/types-and-uses'],
  },
  {
    term: 'API',
    aka: ['application programming interface'],
    definition:
      'An application programming interface: the set of functions one piece of software offers to another. In the browser, the Web Crypto API offers cryptographic functions to web pages.',
    see: ['/types-and-uses', '/practices'],
  },
  {
    term: 'ASN.1',
    aka: ['DER', 'ASN.1 DER'],
    definition:
      'Abstract Syntax Notation One is a way to describe structured data, and DER is a strict binary encoding of it. Many certificate and key files, and some signature formats, use DER.',
    see: ['/public-and-private-keys'],
  },
  {
    term: 'Asymmetric cryptography',
    aka: ['asymmetric', 'public-key cryptography'],
    definition:
      'Cryptography that uses a pair of related keys, a public key and a private key, instead of one shared secret. RSA and ECDSA are examples.',
    see: ['/types-and-uses', '/public-and-private-keys'],
  },
  {
    term: 'Base64',
    aka: ['encoding'],
    definition:
      'A way to write bytes using ordinary text characters. It is an encoding, not encryption: anyone can reverse it without a key.',
    see: ['/how-encryption-works'],
  },
  {
    term: 'Baseline Requirements',
    aka: ['CA/Browser Forum'],
    definition:
      'Rules that certificate authorities agree to follow, published by the CA/Browser Forum, a group of certificate authorities and browser makers. They cover how publicly trusted website certificates are issued and managed.',
    see: ['/certificates'],
  },
  {
    term: 'Certificate',
    aka: ['digital certificate', 'X.509', 'certificates'],
    definition:
      'A signed digital document that ties a name, such as a website’s domain, to a public key. X.509 is the standard format used on the web.',
    see: ['/certificates', '/tls'],
  },
  {
    term: 'Certificate authority',
    aka: ['CA', 'CAs', 'certificate authorities'],
    definition:
      'An organization that issues certificates and vouches for them with its own signature. Browsers and operating systems decide which authorities to trust.',
    see: ['/certificates'],
  },
  {
    term: 'Certificate Transparency',
    aka: ['CT', 'SCT', 'signed certificate timestamp'],
    definition:
      'A system of public, append-only logs of issued certificates, so that a wrongly issued certificate can be noticed. A signed certificate timestamp (SCT) is a log’s signed promise to add a certificate to the log.',
    see: ['/certificates'],
  },
  {
    term: 'Chain of trust',
    aka: ['certificate chain'],
    definition:
      'The series of certificates that links a website’s certificate, through one or more intermediates, to a root that the device already trusts. Each certificate is signed by the one above it.',
    see: ['/certificates'],
  },
  {
    term: 'Cipher suite',
    definition:
      'A named set of algorithms that the two ends of a TLS connection agree to use to protect it.',
    see: ['/tls'],
  },
  {
    term: 'Ciphertext',
    definition:
      'The locked, scrambled form of a message. Without the key it should not be readable.',
    see: ['/how-encryption-works'],
  },
  {
    term: 'CRL',
    aka: ['CRLs', 'certificate revocation list'],
    definition:
      'A certificate revocation list: a list, published by a certificate authority, of certificates that it has revoked before their expiry date.',
    see: ['/certificates'],
  },
  {
    term: 'CRLite',
    definition:
      'A compact, regularly updated encoding of revoked certificates that Firefox checks on the device, so that a visit is not revealed to an OCSP server.',
    see: ['/certificates'],
  },
  {
    term: 'CRLSets',
    aka: ['CRLSet'],
    definition:
      'Chrome’s browser-delivered list of certificates to block. It always includes revoked CA certificates, but it does not list every revoked website certificate.',
    see: ['/certificates'],
  },
  {
    term: 'Cryptanalytically relevant quantum computer',
    aka: ['CRQC', 'quantum computer'],
    definition:
      'A quantum computer powerful enough to break today’s public-key cryptography. Whether and when one will be built is not known.',
    see: ['/post-quantum'],
  },
  {
    term: 'Cryptographically secure random number generator',
    aka: ['CSPRNG', 'random bit generator', 'secure random number generator'],
    definition:
      'A random-number source designed so that its output cannot be predicted, which is what keys, nonces, and salts need. In the browser, crypto.getRandomValues is one.',
    see: ['/practices'],
  },
  {
    term: 'Decryption',
    aka: ['decrypt'],
    definition: 'Using the key to turn ciphertext back into the original plaintext.',
    see: ['/how-encryption-works'],
  },
  {
    term: 'Diffie–Hellman',
    aka: ['DHE', 'ECDHE', 'Diffie-Hellman', '(EC)DHE'],
    definition:
      'A way for two parties to agree on a shared secret over a public channel. The ephemeral versions, DHE and ECDHE, use fresh values for each connection.',
    see: ['/tls', '/ml-dsa'],
  },
  {
    term: 'Digital signature',
    aka: ['signature', 'signing'],
    definition:
      'A value made with a private key that anyone with the matching public key can check. It shows the message was not altered and came from the key’s holder.',
    see: ['/public-and-private-keys', '/ml-dsa'],
  },
  {
    term: 'DSA',
    aka: ['EdDSA'],
    definition:
      'Digital signature algorithms: EdDSA is a newer elliptic-curve family that FIPS 186-5 approves alongside ECDSA and RSA. DSA is older, no longer approved for new signatures, and only used to verify old ones; it is specified in FIPS 186-4.',
    see: ['/public-and-private-keys'],
  },
  {
    term: 'Dual_EC_DRBG',
    definition:
      'A random bit generator that NIST once recommended and later removed, because of concern that its unexplained constants could hide a weakness.',
    see: ['/ml-dsa'],
  },
  {
    term: 'ECDSA',
    definition:
      'The Elliptic Curve Digital Signature Algorithm, a signature scheme built on elliptic curves. Its keys are much smaller than an RSA key of similar strength.',
    see: ['/public-and-private-keys'],
  },
  {
    term: 'Elliptic-curve cryptography',
    aka: ['elliptic curve', 'elliptic-curve', 'P-256'],
    definition:
      'Public-key cryptography built on the mathematics of elliptic curves, which gives short keys for a given strength. P-256 is a widely used NIST curve.',
    see: ['/public-and-private-keys', '/rsa-key-sizes'],
  },
  {
    term: 'Encryption',
    aka: ['encrypt'],
    definition:
      'Using a key to turn readable plaintext into ciphertext, so that only someone with the right key can read it.',
    see: ['/how-encryption-works'],
  },
  {
    term: 'Encryption at rest',
    aka: ['at rest'],
    definition:
      'Encryption of stored data, such as a disk, a database, or a file. How much it helps depends on where it is applied: encrypting a whole disk protects against theft of the disk, but not against an attacker who breaks into the running server.',
    see: ['/practices'],
  },
  {
    term: 'Encryption in transit',
    aka: ['in transit'],
    definition:
      'Encryption of data while it moves across a network, for example with TLS. It protects the path between the two ends, and the receiving end sees the plaintext.',
    see: ['/practices', '/tls'],
  },
  {
    term: 'End-to-end encryption',
    aka: ['end to end', 'end-to-end'],
    definition:
      'Encryption in which data stays encrypted from its source until it reaches its intended final destination, passing through intermediate computers without being decrypted.',
    see: ['/practices', '/types-and-uses'],
  },
  {
    term: 'FIPS',
    aka: ['Federal Information Processing Standards'],
    definition:
      'Federal Information Processing Standards, the U.S. government standards that NIST publishes. FIPS 197 (AES) and FIPS 204 (ML-DSA) are examples.',
    see: ['/how-encryption-works', '/ml-dsa'],
  },
  {
    term: 'Forward secrecy',
    definition:
      'A property of a key exchange: if a long-term key is stolen later, sessions recorded earlier still cannot be decrypted. Ephemeral Diffie–Hellman provides it, and TLS 1.3 removed static RSA key exchange, so its public-key key exchanges provide it.',
    see: ['/tls'],
  },
  {
    term: 'Handshake',
    aka: [
      'TLS handshake',
      'ClientHello',
      'ServerHello',
      'ServerHelloDone',
      'ClientKeyExchange',
      'ServerKeyExchange',
      'ChangeCipherSpec',
      'CertificateVerify',
      'EncryptedExtensions',
      'HelloRetryRequest',
    ],
    definition:
      'The opening exchange of messages in which a TLS client and server agree on settings, prove who they are, and set up the keys for the connection. ClientHello and ServerHello are the first two messages, and the other message names in the demo, such as ClientKeyExchange and EncryptedExtensions, are the names the TLS standards give to later steps.',
    see: ['/tls'],
  },
  {
    term: 'Harvest now, decrypt later',
    aka: ['HNDL', 'harvest-now'],
    definition:
      'An attack in which someone records encrypted data today and keeps it, hoping to decrypt it after a suitable quantum computer exists. It matters most for data that must stay secret for many years.',
    see: ['/post-quantum'],
  },
  {
    term: 'Hash function',
    aka: ['hash', 'hashing', 'SHA-256'],
    definition:
      'A function that turns any input into a fixed-size fingerprint and cannot practically be reversed, so it is not encryption. SHA-256 is a standard hash function.',
    see: ['/types-and-uses'],
  },
  {
    term: 'HMAC',
    definition:
      'A hash-based message authentication code: a keyed hash that checks both that a message is unchanged and that it came from someone who holds the key.',
    see: ['/types-and-uses'],
  },
  {
    term: 'HTTPS',
    aka: ['HTTP'],
    definition: 'The web protocol HTTP carried over a TLS connection.',
    see: ['/types-and-uses', '/tls'],
  },
  {
    term: 'Hybrid key exchange',
    aka: ['hybrid', 'X25519MLKEM768', 'SecP256r1MLKEM768', 'SecP384r1MLKEM1024'],
    definition:
      'A key exchange that combines a classical algorithm with a post-quantum one, so the result stays secret if either holds. X25519MLKEM768 pairs X25519 with ML-KEM-768 in TLS 1.3.',
    see: ['/tls'],
  },
  {
    term: 'IEEE P1363',
    definition:
      'A signature format that writes the two ECDSA values, r and s, one after the other. It is not the DER format that many command-line tools expect.',
    see: ['/public-and-private-keys'],
  },
  {
    term: 'Intermediate certificate',
    aka: ['intermediate', 'intermediates', 'subordinate'],
    definition:
      'A certificate for a certificate authority that sits between a root and a website’s certificate in the chain. It lets the root key be used rarely.',
    see: ['/certificates'],
  },
  {
    term: 'Key',
    aka: ['keys'],
    definition:
      'A secret value that controls locking and unlocking. With the key you can encrypt and decrypt; without it you should not be able to do either.',
    see: ['/how-encryption-works'],
  },
  {
    term: 'Key derivation function',
    aka: ['KDF', 'PBKDF2', 'iteration count'],
    definition:
      'A function that turns a password or other input into a key. PBKDF2 does it with a salt and many repeated iterations to make guessing slower.',
    see: ['/types-and-uses'],
  },
  {
    term: 'Key encapsulation mechanism',
    aka: ['KEM'],
    definition:
      'A public-key method that lets two parties set up a shared secret key. ML-KEM is the standardized post-quantum KEM.',
    see: ['/ml-dsa'],
  },
  {
    term: 'Key exchange',
    aka: ['key establishment', 'key agreement'],
    definition:
      'The step in which two parties set up a shared secret key, so they can then use faster symmetric encryption.',
    see: ['/tls', '/post-quantum'],
  },
  {
    term: 'Key pair',
    aka: ['public key', 'private key'],
    definition:
      'A public key and a private key that are mathematically linked. The public key can be shared; the private key must stay secret.',
    see: ['/public-and-private-keys'],
  },
  {
    term: 'Lattice-based cryptography',
    aka: ['lattice', 'LWE', 'module-LWE', 'MLWE', 'SIS', 'module-SIS', 'MSIS', 'SelfTargetMSIS'],
    definition:
      'Cryptography whose security rests on hard problems about lattices, such as Learning with Errors (LWE) and the short integer solution problem (SIS). ML-KEM and ML-DSA use module versions of these problems.',
    see: ['/ml-dsa'],
  },
  {
    term: 'ML-DSA',
    aka: ['ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87', 'CRYSTALS-Dilithium'],
    definition:
      'The lattice-based post-quantum signature standard in FIPS 204, derived from CRYSTALS-Dilithium.',
    see: ['/ml-dsa'],
  },
  {
    term: 'ML-KEM',
    aka: ['ML-KEM-512', 'ML-KEM-768', 'ML-KEM-1024', 'CRYSTALS-KYBER'],
    definition:
      'The lattice-based post-quantum key-encapsulation standard in FIPS 203, derived from CRYSTALS-KYBER.',
    see: ['/ml-dsa', '/tls'],
  },
  {
    term: 'Modulus',
    aka: ['RSA modulus'],
    definition:
      'In RSA, the large number made by multiplying two secret primes. Its size in bits is what people mean by the key size, and factoring it breaks the key.',
    see: ['/public-and-private-keys', '/rsa-key-sizes'],
  },
  {
    term: 'Mosca’s theorem',
    aka: ['Mosca'],
    definition:
      'A planning rule: start moving before X plus Y exceeds Z, where X is how long data must stay secret, Y is how long the migration takes, and Z is the time until a quantum computer can break the old algorithms.',
    see: ['/post-quantum'],
  },
  {
    term: 'NIST',
    aka: ['National Institute of Standards and Technology'],
    definition:
      'The U.S. National Institute of Standards and Technology, which publishes many cryptography standards and guidelines, including the FIPS documents and SP 800 series.',
    see: ['/how-encryption-works', '/post-quantum'],
  },
  {
    term: 'Nonce',
    aka: ['IV', 'initialization vector'],
    definition:
      'A value used once with a given key. In AES-GCM, reusing a nonce with the same key breaks its guarantees.',
    see: ['/types-and-uses'],
  },
  {
    term: 'OAEP',
    aka: ['RSA-OAEP', 'RSAES-OAEP'],
    definition:
      'Optimal Asymmetric Encryption Padding, a padding scheme for RSA encryption. PKCS #1 calls RSAES-OAEP the RSA encryption scheme that new applications should support, and the Web Crypto API offers it as RSA-OAEP.',
    see: ['/public-and-private-keys'],
  },
  {
    term: 'OCSP',
    aka: ['Online Certificate Status Protocol', 'soft-fail'],
    definition:
      'The Online Certificate Status Protocol: a way to ask a certificate authority’s server whether a certificate is still valid. A soft-fail check ignores the answer when the server cannot be reached.',
    see: ['/certificates'],
  },
  {
    term: 'Plaintext',
    definition: 'The readable message you start with, before it is encrypted.',
    see: ['/how-encryption-works'],
  },
  {
    term: 'PKCS',
    aka: ['PKCS #1', 'PKCS #5'],
    definition:
      'The Public-Key Cryptography Standards. PKCS #1 defines RSA encryption and signature schemes, and PKCS #5 defines password-based key derivation such as PBKDF2.',
    see: ['/public-and-private-keys', '/types-and-uses'],
  },
  {
    term: 'Post-quantum cryptography',
    aka: ['PQC', 'post-quantum'],
    definition:
      'Cryptography designed to stay secure even against an attacker with a large quantum computer. It runs on ordinary computers.',
    see: ['/post-quantum', '/ml-dsa'],
  },
  {
    term: 'Random salt',
    aka: ['salt'],
    definition:
      'A random value mixed into a password before it becomes a key, so two people with the same password still get different keys.',
    see: ['/types-and-uses'],
  },
  {
    term: 'Revocation',
    aka: ['revoked'],
    definition:
      'Declaring a certificate no longer trustworthy before it expires, for example because its private key was compromised.',
    see: ['/certificates'],
  },
  {
    term: 'RFC',
    aka: ['RFCs', 'IETF'],
    definition:
      'A Request for Comments, the numbered document series in which the IETF (Internet Engineering Task Force) publishes internet standards and related notes, such as RFC 9846 for TLS 1.3.',
    see: ['/types-and-uses', '/tls'],
  },
  {
    term: 'Root certificate',
    aka: ['root', 'root store', 'roots'],
    definition:
      'A certificate for a certificate authority that a device trusts from the start. The collection of roots that a browser or operating system trusts is its root store.',
    see: ['/certificates'],
  },
  {
    term: 'Round trip',
    aka: ['RTT', '1-RTT', '0-RTT'],
    definition:
      'One message out and one reply back. The TLS 1.3 handshake usually needs one round trip before application data can flow, and an optional 0-RTT mode can send data earlier, with different replay properties.',
    see: ['/tls'],
  },
  {
    term: 'RSA',
    aka: ['RSA-PSS', 'PSS', 'RSASSA-PSS', 'RSASSA-PKCS1'],
    definition:
      'A public-key algorithm whose security rests on the difficulty of factoring a large number. It can encrypt, with OAEP padding, and sign, with PSS padding.',
    see: ['/public-and-private-keys', '/rsa-key-sizes'],
  },
  {
    term: 'Security strength',
    aka: ['bits of security'],
    definition:
      'A measure of how much work it takes to break an algorithm, given in bits. A strength of 128 bits means about 2 to the power 128 operations.',
    see: ['/rsa-key-sizes'],
  },
  {
    term: 'Number field sieve',
    aka: ['GNFS', 'SNFS', 'general number field sieve', 'special number field sieve'],
    definition:
      'The best known classical method for factoring large numbers. The general version (GNFS) applies to RSA moduli; the special version (SNFS) is faster but only works on numbers of a special form.',
    see: ['/rsa-key-sizes'],
  },
  {
    term: 'RSA challenge number',
    aka: ['RSA-240', 'RSA-250', 'RSA-768'],
    definition:
      'A number from the RSA Factoring Challenge, named for its size, that researchers have factored. The page uses them as real examples of factoring records.',
    see: ['/rsa-key-sizes'],
  },
  {
    term: 'Shor’s algorithm',
    aka: ['Shor'],
    definition:
      'A quantum algorithm that could factor large numbers and compute discrete logarithms efficiently. That would break RSA, Diffie–Hellman, and elliptic-curve cryptography.',
    see: ['/post-quantum'],
  },
  {
    term: 'SLH-DSA',
    aka: ['SPHINCS+', 'SPHINCS', 'hash-based signature', 'stateless hash-based'],
    definition:
      'The stateless hash-based post-quantum signature standard in FIPS 205, based on SPHINCS+. Its security rests on hash functions rather than lattices.',
    see: ['/ml-dsa'],
  },
  {
    term: 'SSL',
    aka: ['Secure Sockets Layer'],
    definition:
      'The Secure Sockets Layer, the original protocol for encrypting web connections. TLS replaced it; SSL 2.0 is prohibited and SSL 3.0 is deprecated.',
    see: ['/tls'],
  },
  {
    term: 'Symmetric cryptography',
    aka: ['symmetric'],
    definition:
      'Cryptography in which the same secret key locks and unlocks the data. It is fast, so it protects the bulk of the data once a key is shared.',
    see: ['/types-and-uses'],
  },
  {
    term: 'TLS',
    aka: ['Transport Layer Security', 'TLS 1.2', 'TLS 1.3'],
    definition:
      'Transport Layer Security, the protocol that protects most web connections. It is designed to prevent eavesdropping, tampering, and message forgery.',
    see: ['/tls', '/types-and-uses'],
  },
  {
    term: 'VPN',
    aka: ['VPNs', 'virtual private network'],
    definition:
      'A restricted-use network built over a public one such as the internet, often by using encryption at hosts or gateways (RFC 4949). It protects the legs it covers, but by itself it is not end-to-end encryption to the final recipient.',
    see: ['/types-and-uses'],
  },
  {
    term: 'Web Crypto API',
    aka: ['Web Crypto', 'SubtleCrypto'],
    definition:
      'The cryptography functions built into web browsers. Its demos here use it, and it is low-level, so it is easy to misuse.',
    see: ['/practices'],
  },
  {
    term: 'Domain-validated certificate',
    aka: ['domain-validated', 'DV'],
    definition:
      'A website certificate issued after the authority checks that the applicant controls the domain name. It confirms control of the domain name.',
    see: ['/certificates'],
  },
  {
    term: 'Ephemeral key',
    aka: ['ephemeral'],
    definition:
      'A key made fresh for one connection and then thrown away. Ephemeral keys are what give forward secrecy.',
    see: ['/tls'],
  },
  {
    term: 'Premaster secret',
    aka: ['premaster'],
    definition:
      'In TLS 1.2 with RSA key exchange, a secret the client picks and encrypts to the server’s certificate key. Both sides then derive the session keys from it.',
    see: ['/tls'],
  },
  {
    term: 'Replay',
    aka: ['replay attack'],
    definition:
      'Recording a valid message and sending it again later. The optional 0-RTT mode in TLS 1.3 has different replay properties from the rest of the protocol.',
    see: ['/tls'],
  },
  {
    term: 'Leaf certificate',
    aka: ['leaf'],
    definition:
      'The certificate at the bottom of a chain, issued to the website itself rather than to a certificate authority.',
    see: ['/certificates'],
  },
  {
    term: 'Stateful hash-based signature',
    aka: ['stateful', 'SP 800-208'],
    definition:
      'An older hash-based signature scheme whose signer must keep track of which one-time keys it has used. NIST SP 800-208 specifies two of them.',
    see: ['/ml-dsa'],
  },
];

/** The glossary in alphabetical order, ignoring case and punctuation such as quotes. */
export const GLOSSARY: readonly GlossaryEntry[] = [...ENTRIES].sort((a, b) =>
  a.term.localeCompare(b.term, 'en', { sensitivity: 'base', ignorePunctuation: true }),
);

/** URL fragment for an entry, such as "term-aes-gcm". */
export function glossaryId(term: string): string {
  return `term-${term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}
