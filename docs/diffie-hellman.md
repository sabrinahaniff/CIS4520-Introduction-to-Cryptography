# Key Exchange & Diffie-Hellman { data-unit="6" }

Read first: [Modular Arithmetic](modular-arithmetic.md) and [RSA](rsa.md).
{ .prereq }

## The Key Distribution Problem

### The Challenge

**Question:** How do two parties establish a shared secret key over an insecure channel?

**Without meeting in person, how can Alice and Bob agree on a secret key when Eve is listening?**

**Traditional approach:**

- Meet in person
- Trusted courier
- Pre-shared keys

**But these don't scale!**

---

## Diffie-Hellman Key Exchange

### The Breakthrough (1976)

**Whitfield Diffie** and **Martin Hellman** solved the key distribution problem!

**Idea:** Two parties can create a shared secret without ever transmitting it.

**Analogy:** Color mixing

- Alice has secret color (red)
- Bob has secret color (blue)
- They exchange mixed colors publicly
- Each adds their secret → same final color!

---

## How Diffie-Hellman Works

### Setup (Public Parameters)

**Everyone agrees on:**

- Large prime $p$
- Generator $g$ (primitive root modulo $p$)

These can be public and reused.

---

### The Protocol

```mermaid
%%{init: {"fontFamily": "Arial, Helvetica, sans-serif", "themeVariables": {"actorLineColor": "#8f98a6"}, "sequence": {"actorFontFamily": "Arial, Helvetica, sans-serif", "noteFontFamily": "Arial, Helvetica, sans-serif", "messageFontFamily": "Arial, Helvetica, sans-serif"}}}%%
sequenceDiagram
    participant A as Alice
    participant B as Bob
    participant E as Eve (passive attacker)

    Note over A,B: Agree on public p and g
    Note over E: Eve sees p and g - that's fine

    A->>A: Choose secret a
    A->>A: Compute A = gᵃ mod p
    B->>B: Choose secret b
    B->>B: Compute B = gᵇ mod p

    A->>B: Send A (public)
    B->>A: Send B (public)
    Note over E: Eve sees A and B - still can't compute key!

    A->>A: Key K = Bᵃ mod p = gᵃᵇ mod p
    B->>B: Key K = Aᵇ mod p = gᵃᵇ mod p

    Note over A,B: Both now share K = gᵃᵇ mod p!
```

**Alice computes:**

$$K = B^a \bmod p = (g^b)^a = g^{ab} \bmod p$$

**Bob computes:**

$$K = A^b \bmod p = (g^a)^b = g^{ab} \bmod p$$

**Result:** Both have $K = g^{ab} \bmod p$ (the shared secret!)

---

### Example

**Public parameters:**

- $p = 23$ (prime)
- $g = 5$ (generator)

**Alice:**

- Secret: $a = 6$
- Compute: $A = 5^6 \bmod 23 = 8$
- Send: $A = 8$

**Bob:**

- Secret: $b = 15$
- Compute: $B = 5^{15} \bmod 23 = 19$
- Send: $B = 19$

**Alice computes shared secret:**

$$K = B^a = 19^6 \bmod 23 = 2$$

**Bob computes shared secret:**

$$K = A^b = 8^{15} \bmod 23 = 2$$

**Shared secret:** $K = 2$ ✓

Both equal $5^{6 \times 15} = 5^{90} \bmod 23$. Since $5^{22} \equiv 1$ (Fermat) and $90 = 4 \times 22 + 2$, that's $5^2 = 25 \equiv 2$.

### Try It: Toy Diffie-Hellman { #try-dh }

<div class="pad" data-tool="dh"></div>

---

## Why Diffie-Hellman is Secure

### The Hard Problem: Discrete Logarithm

**Given:**

- $p, g, A = g^a \bmod p$

**Find:** $a$

This is the **discrete logarithm problem**: computationally hard for large $p$.

**Eve sees:** $p, g, A, B$  
**Eve needs:** $a$ or $b$ to compute $K$  
**Problem:** No efficient algorithm to find $a$ from $g^a \bmod p$

---

### Computational Diffie-Hellman (CDH)

Given $g, g^a, g^b$, compute $g^{ab}$ without knowing $a$ or $b$.

This is what Eve actually has to do. It is **no harder** than the discrete log: if Eve could solve discrete logs she'd get $a$ and compute $B^a$ directly. Nobody knows a way to solve CDH *without* solving discrete logs, so in practice the two are believed to be equally hard.

**Security assumption:** CDH is hard.

---

## Diffie-Hellman Variants

### 1. Finite Field DH (Original)

Uses modular arithmetic over prime $p$.

**Key sizes:** 2048-3072 bits

---

### 2. Elliptic Curve DH (ECDH)

Uses elliptic curve points instead of modular exponentiation.

**Advantages:**

- **Smaller keys** (256-bit ECDH ≈ 3072-bit DH)
- **Faster** computations
- **Same security level**

**Protocol:**

- Alice: $A = aG$ (scalar multiplication)
- Bob: $B = bG$
- Shared: $K = aB = bA = abG$

**Most common today:** X25519 (Curve25519)

---

### 3. Post-Quantum Key Exchange

**Problem:** Quantum computers can break DH! (Shor's algorithm solves discrete logs, including on elliptic curves.)

**Solutions:** key encapsulation mechanisms (KEMs) built on different hard problems:

- **Lattice-based:** ML-KEM (formerly Kyber), standardised by NIST as FIPS 203 in 2024
- **Code-based:** HQC, selected by NIST in 2025 as a backup that relies on different maths

**In use today:** browsers and TLS libraries run a **hybrid** exchange, X25519MLKEM768, which combines ordinary X25519 with ML-KEM-768. The session stays secret unless *both* are broken. This protects against "harvest now, decrypt later": recording traffic today to decrypt once quantum computers exist.

---

## Man-in-the-Middle Attack

### The Vulnerability

**Diffie-Hellman provides no authentication!**

```mermaid
%%{init: {"fontFamily": "Arial, Helvetica, sans-serif", "themeVariables": {"actorLineColor": "#8f98a6"}, "sequence": {"actorFontFamily": "Arial, Helvetica, sans-serif", "noteFontFamily": "Arial, Helvetica, sans-serif", "messageFontFamily": "Arial, Helvetica, sans-serif"}}}%%
sequenceDiagram
    participant A as Alice
    participant D as Darth (MITM)
    participant B as Bob

    A->>D: Send A = gᵃ
    Note over D: Intercepts - never forwards!
    D->>B: Send A' = gᵈ (Darth's own value)
    B->>D: Send B = gᵇ
    D->>A: Send B' = gᵈ (Darth's own value)

    Note over A,D: Alice and Darth share K₁ = gᵃᵈ
    Note over D,B: Darth and Bob share K₂ = gᵇᵈ
    Note over D: Darth decrypts, reads, re-encrypts all messages!
```

!!! danger "Result"
    Alice thinks she's talking to Bob. Bob thinks he's talking to Alice.
    Darth reads and modifies everything in between.

---

### Mitigation: Authentication

**Solutions:**

1. **Digital Signatures**
    - Sign $g^a$ and $g^b$
    - Requires public keys

2. **Pre-Shared Keys**
    - Authenticate with existing key

3. **Certificates**
    - Use PKI to verify identities

4. **Station-to-Station (STS) Protocol**
    - Combines DH with signatures

---

## ElGamal Encryption

### Overview

**ElGamal** uses Diffie-Hellman for **encryption** (not just key exchange).

**Based on:** DH key exchange idea

---

### Key Generation

1. Choose large prime $p$
2. Choose generator $g$
3. Choose private key $x$ (random, $1 < x < p-1$)
4. Compute public key $y = g^x \bmod p$

**Public key:** $(p, g, y)$  
**Private key:** $x$

---

### Encryption

**Alice encrypts message $M$ for Bob:**

1. Get Bob's public key $(p, g, y)$
2. Choose random $k$ (ephemeral key, $1 < k < p-1$)
3. Compute:
    - $C_1 = g^k \bmod p$ (hint for Bob)
    - $C_2 = M \cdot y^k \bmod p$ (masked message)

**Ciphertext:** $(C_1, C_2)$

---

### Decryption

**Bob decrypts using private key $x$:**

1. Compute $s = C_1^x \bmod p$
2. Compute $M = C_2 \cdot s^{-1} \bmod p$

---

### Why It Works

$$s = C_1^x = (g^k)^x = g^{kx} = (g^x)^k = y^k \bmod p$$

Therefore:

$$M = C_2 \cdot s^{-1} = M \cdot y^k \cdot (y^k)^{-1} = M$$

---

### Example

**Bob's keys:**

- $p = 23, g = 5$
- Private: $x = 6$
- Public: $y = 5^6 \bmod 23 = 8$

**Alice encrypts $M = 12$:**

- Choose $k = 3$
- $C_1 = 5^3 \bmod 23 = 10$
- $y^k = 8^3 = 512 \equiv 6 \pmod{23}$
- $C_2 = 12 \cdot 6 \bmod 23 = 72 \bmod 23 = 3$

**Ciphertext:** $(10, 3)$

**Bob decrypts:**

- $s = 10^6 \bmod 23 = 6$ (the same mask $y^k$ Alice used)
- $s^{-1} = 6^{-1} \bmod 23 = 4$, since $6 \times 4 = 24 \equiv 1$
- $M = 3 \cdot 4 \bmod 23 = 12$ ✓

!!! warning "Use a fresh $k$ every time"
    If $k$ is reused for two messages, both get the same mask $y^k$, and $C_2 / C_2' = M / M'$. Knowing one message reveals the other.

---

## Forward Secrecy

### The Concept

**Forward secrecy** (Perfect Forward Secrecy - PFS): Compromising long-term keys doesn't compromise past sessions.

**Without PFS:**

- If private key is stolen, attacker can decrypt **all past traffic**
- Recorded ciphertext becomes vulnerable

**With PFS:**

- Each session uses **ephemeral keys** (temporary)
- Session keys are destroyed after use
- Past sessions remain secure even if long-term key is compromised

---

### Ephemeral Diffie-Hellman (DHE/ECDHE)

**How it works:**

1. Generate **new DH keypair** for each session
2. Authenticate using long-term keys (certificates)
3. Destroy ephemeral keys after session

**TLS with ECDHE:**

- Each HTTPS connection uses new ECDH keys
- Old sessions can't be decrypted even if server key leaks

**Standard practice:** TLS 1.3 removed static RSA and static DH key exchange, so every full handshake uses ephemeral (EC)DHE (now usually the hybrid X25519MLKEM768)

---

## Key Derivation Functions (KDF)

### The Problem

Raw Diffie-Hellman output isn't suitable as an encryption key:

- May have patterns
- Not uniformly distributed
- Wrong size

---

### HKDF (HMAC-based KDF)

**Standard KDF** for deriving keys from DH shared secret.

**Two phases:**

1. **Extract:** Create pseudo-random key (PRK). The salt is used as the HMAC key.

    $$\text{PRK} = \text{HMAC}(\text{salt}, \text{DH-secret})$$

2. **Expand:** Generate output keys of desired length, chaining blocks together

    $$T_1 = \text{HMAC}(\text{PRK},\ \text{info} \,\|\, \texttt{0x01}), \qquad T_i = \text{HMAC}(\text{PRK},\ T_{i-1} \,\|\, \text{info} \,\|\, i)$$

    $$\text{Key} = \text{first } L \text{ bytes of } T_1 \,\|\, T_2 \,\|\, \cdots$$

    The `info` string labels what the key is for (e.g. "client write key"), so one DH secret can safely produce several independent keys.

**Result:** Strong encryption keys from DH output

---

## Authenticated Key Exchange

### The Goal

Combine **key exchange** with **authentication**.

**Requirements:**

- Establish shared secret
- Authenticate both parties
- Resist man-in-the-middle attacks

---

### Station-to-Station (STS) Protocol

**Combines DH with digital signatures:**

1. Alice → Bob: $g^a$
2. Bob → Alice: $g^b$, $E_K(\text{Sign}_B(g^b \| g^a))$
3. Alice → Bob: $E_K(\text{Sign}_A(g^a \| g^b))$

**Key:** $K = g^{ab}$ (each side computes it before sending its signature)

**Security:** Signatures prevent MITM: Darth can't sign with Alice's or Bob's private key. Encrypting each signature under $K$ also proves the sender actually knows $K$.

---

### TLS 1.3 Handshake

```mermaid
%%{init: {"fontFamily": "Arial, Helvetica, sans-serif", "themeVariables": {"actorLineColor": "#8f98a6"}, "sequence": {"actorFontFamily": "Arial, Helvetica, sans-serif", "noteFontFamily": "Arial, Helvetica, sans-serif", "messageFontFamily": "Arial, Helvetica, sans-serif"}}}%%
sequenceDiagram
    participant C as Client
    participant S as Server

    C->>S: ClientHello (cipher suites, ECDHE key share)
    S->>C: ServerHello (chosen cipher, ECDHE key share)
    Note over C,S: Both derive handshake keys from ECDHE.<br>Everything after this is encrypted.
    S->>C: EncryptedExtensions
    S->>C: Certificate (server's public key, signed by CA)
    S->>C: CertificateVerify (signs the handshake so far)
    S->>C: Finished (MAC over the handshake)

    Note over C: Verifies certificate chain and signature

    C->>S: Finished
    Note over C,S: Application data, under keys derived by HKDF
```

The `CertificateVerify` signature is what stops a man-in-the-middle: only the real server has the private key matching its certificate.

---

## Practical Considerations

### Choosing Parameters

**Finite Field DH:**

- **p:** 2048-bit minimum, 3072-bit recommended
- **g:** Standard generator (often 2 or 5)
- Use standardized groups (RFC 7919 for TLS, RFC 3526 for IPsec)

**Elliptic Curve DH:**

- **Curve25519** (most common)
- **P-256** (NIST curve)
- **P-384** (higher security)

---

### Performance

**Comparison (approximate):**

| Operation | DH-2048 | ECDH-256 |
|-----------|---------|----------|
| Key gen | Slow | Fast |
| Shared secret | Slow | Fast |
| Security | High | High |
| Key size | 2048 bits | 256 bits |

**Winner:** ECDH for performance

---

### Common Implementations

**Libraries:**

- OpenSSL (supports DH, ECDH)
- libsodium (Curve25519)
- BoringSSL (Google's fork)

**Protocols:**

- TLS 1.3 (ECDHE mandatory)
- SSH (supports multiple methods)
- IPsec/IKE (DH groups)
- Signal Protocol (X3DH)

---

## Security Best Practices

### 1. Use Ephemeral Keys

Always generate fresh keys per session (DHE/ECDHE).

### 2. Authenticate

Never use plain DH - always authenticate!

### 3. Use KDF

Don't use raw DH output - derive keys properly.

### 4. Choose Strong Parameters

- Minimum 2048-bit DH
- Use well-known curves for ECDH
- Don't roll your own parameters

### 5. Implement Constant-Time

Avoid timing side-channels.

### 6. Check for Zero/Small Subgroups

Validate received public keys.

---

## Attacks on Diffie-Hellman

### 1. Small Subgroup Attack

**Problem:** The attacker sends a "public key" that lies in a tiny subgroup (for example $1$ or $p - 1$, which have order 1 and 2). The shared secret is then forced into a handful of values the attacker can guess, and repeated runs can leak bits of the victim's private key.

**Defense:** Validate received public keys (reject $0$, $1$, $p-1$, and check the value has the expected order), use safe primes $p = 2q + 1$ or prime-order groups

### 2. Logjam Attack (2015)

**Problem:** A man-in-the-middle **downgraded** TLS connections to old "export-grade" 512-bit DH. Because many servers shared the same few primes, attackers could precompute for those primes once and then break each connection in minutes.

**Defense:** Use 2048+ bit parameters and disable export cipher suites

### 3. Quantum Attacks

**Problem:** Shor's algorithm breaks DL in polynomial time

**Defense:** Transition to post-quantum algorithms (hybrid X25519MLKEM768 is already the default in browsers)

---

## Key Takeaways

1. **Diffie-Hellman** enables secure key exchange over insecure channels
2. **Security** relies on discrete logarithm problem
3. **ECDH** is faster and uses smaller keys than traditional DH
4. **Always authenticate** - plain DH vulnerable to MITM
5. **Ephemeral keys** provide forward secrecy
6. **KDF** derives proper encryption keys from DH output
7. **TLS 1.3** uses authenticated ECDHE by default
8. **Post-quantum** algorithms needed for quantum threat

---

## Check Yourself

??? question "Run Diffie-Hellman with $p = 11$, $g = 2$, $a = 3$, $b = 4$"

    - Alice: $A = 2^3 \bmod 11 = 8$
    - Bob: $B = 2^4 \bmod 11 = 16 \bmod 11 = 5$
    - Alice: $K = 5^3 = 125 \equiv 4 \pmod{11}$
    - Bob: $K = 8^4 = 4096 \equiv 4 \pmod{11}$

    Shared secret $K = 4$ (and indeed $2^{12} \bmod 11 = 4$).

??? question "Is $g = 2$ a primitive root mod 11?"

    Yes. The powers $2^1, \dots, 2^{10} \bmod 11$ are 2, 4, 8, 5, 10, 9, 7, 3, 6, 1: every non-zero value appears once, so 2 has order 10 = $p - 1$.

??? question "Eve records $p$, $g$, $A$ and $B$. Why can't she compute $K$?"

    $K = g^{ab}$, and she only has $g^a$ and $g^b$. Multiplying them gives $g^{a+b}$, not $g^{ab}$. To get $K$ she'd need $a$ or $b$, which means solving a discrete logarithm.

??? question "Why does Diffie-Hellman need authentication, and how does TLS provide it?"

    Without it, a man-in-the-middle runs a separate exchange with each side and relays (and reads) everything. In TLS 1.3 the server signs the handshake transcript with the private key in its certificate (`CertificateVerify`), so a MITM who substitutes key shares can't produce a valid signature.