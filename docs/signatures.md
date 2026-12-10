# Digital Signatures { data-unit="8" }

Read first: [RSA](rsa.md), [Diffie-Hellman](diffie-hellman.md) (for discrete logs) and [Hash Functions](hash-functions.md).
{ .prereq }

## What is a Digital Signature?

A **digital signature** is the cryptographic equivalent of a handwritten signature.

**Purpose:**

- **Authentication** - Proves who sent the message
- **Non-repudiation** - Sender can't deny sending it
- **Integrity** - Detects if message was modified

---

## How Digital Signatures Work

```mermaid
%%{init: {"fontFamily": "Arial, Helvetica, sans-serif", "themeVariables": {"actorLineColor": "#8f98a6"}, "sequence": {"actorFontFamily": "Arial, Helvetica, sans-serif", "noteFontFamily": "Arial, Helvetica, sans-serif", "messageFontFamily": "Arial, Helvetica, sans-serif"}}}%%
sequenceDiagram
    participant A as Alice (Signer)
    participant B as Bob (Verifier)

    Note over A: Signing
    A->>A: Compute h = H(message)
    A->>A: Compute s = Sign_SK(h)
    A->>B: Send message + signature s

    Note over B: Verification
    B->>B: Compute h' = H(received message)
    B->>B: Compute h = Verify_PK(s)
    B->>B: Check h == h'?

    alt Hashes match
        Note over B: Valid! message is authentic and unmodified
    else Hashes differ
        Note over B: Invalid! message was tampered or wrong sender
    end
```

This is the RSA picture, where verifying recovers $h$. DSA and ECDSA don't recover the hash; they check an equation instead (see below), but the idea is the same: only the private key can produce something the public key accepts.

---

## Why Sign the Hash?

**Don't sign the message directly!**

**Reasons:**

1. **Efficiency** - Hash is small (256 bits), message could be gigabytes
2. **RSA limitations** - Can only sign data smaller than modulus
3. **Security** - Hash ensures integrity

---

## RSA Signatures

### Key Generation

Same as RSA encryption:

1. Choose primes $p, q$
2. Compute $n = pq$
3. Choose $e$ (public exponent)
4. Compute $d = e^{-1} \bmod \phi(n)$ (private exponent)

**Keys:**

- **Public key:** $(n, e)$ - for verification
- **Private key:** $(n, d)$ - for signing

---

### Signing

$$s = H(m)^d \bmod n$$

where:

- $m$ = message
- $H$ = hash function (e.g., SHA-256)
- $d$ = private key
- $s$ = signature

---

### Verification

$$h = s^e \bmod n$$

Check: $h \stackrel{?}{=} H(m)$

**If equal:** Signature is valid ✓  
**If different:** Signature is invalid or message was tampered ✗

---

### Example

**Key generation:**

- $p = 61, q = 53$
- $n = 3233$
- $e = 17, d = 2753$

**Signing message** "HELLO":

1. Hash: $H(\text{"HELLO"}) = 123$ (simplified)
2. Sign: $s = 123^{2753} \bmod 3233 = 2746$
3. Signature: $s = 2746$

**Verification:**

1. Receive: message "HELLO" and signature $s = 2746$
2. Compute: $h = 2746^{17} \bmod 3233 = 123$
3. Check: $H(\text{"HELLO"}) = 123$ ✓
4. **Valid!**

!!! warning "Don't mix up the two directions"
    In the [RSA encryption example](rsa.md#rsa-encryption), $123^{17} \bmod 3233 = 855$ uses the **public** exponent. Signing uses the **private** exponent, so the signature on 123 is $123^{2753} \bmod 3233 = 2746$, a different number.

---

## Why RSA Signatures Work

### Encryption vs Signing

**Encryption:**

$$\begin{aligned} C &= M^e \bmod n \quad (\text{public key}) \\ M &= C^d \bmod n \quad (\text{private key}) \end{aligned}$$

**Signing (reverse order):**

$$\begin{aligned} s &= H(m)^d \bmod n \quad (\text{private key}) \\ h &= s^e \bmod n \quad (\text{public key}) \end{aligned}$$

### The Math

Since:

$$(H(m)^d)^e \equiv H(m)^{de} \equiv H(m) \pmod{n}$$

Only the person with private key $d$ can create valid signature!

---

## DSA (Digital Signature Algorithm)

### Overview

**DSA** is a signature scheme specifically designed for signing (not encryption). It's worth learning because ECDSA has exactly the same structure.

!!! note "DSA is now legacy"
    FIPS 186-5 (2023) keeps DSA only for verifying old signatures, not for creating new ones, and OpenSSH 10.0 (2025) removed DSA keys entirely. New systems use ECDSA, EdDSA (Ed25519) or RSA-PSS.

### Parameters

**Domain parameters** (shared by everyone):

- $p$ - large prime (2048+ bits)
- $q$ - prime divisor of $p-1$ (256 bits)
- $g$ - generator of the subgroup of order $q$ (so $g^q \equiv 1 \pmod p$)

**Keys:**

- Private key: $x$ (random, $0 < x < q$)
- Public key: $y = g^x \bmod p$

---

### DSA Signing

**Input:** Message $m$

1. Choose random $k$ where $0 < k < q$
2. Compute $r = (g^k \bmod p) \bmod q$
3. Compute $s = k^{-1}(H(m) + xr) \bmod q$

**Signature:** $(r, s)$

!!! danger "CRITICAL"
    $k$ must be **truly random** and **never reused!**

---

### DSA Verification

**Input:** Message $m$, signature $(r, s)$, public key $y$

1. Compute $w = s^{-1} \bmod q$
2. Compute $u_1 = H(m) \cdot w \bmod q$
3. Compute $u_2 = r \cdot w \bmod q$
4. Compute $v = (g^{u_1} y^{u_2} \bmod p) \bmod q$

**Check:** $v \stackrel{?}{=} r$

If equal → valid ✓

**Why it works:** from the signing equation, $k \equiv w(H(m) + xr) \pmod q$. So

$$g^{u_1} y^{u_2} = g^{wH(m)} g^{xwr} = g^{w(H(m) + xr)} = g^{k} \pmod p$$

and reducing mod $q$ gives back $r$.

---

## ECDSA (Elliptic Curve DSA)

### Overview

**ECDSA** is DSA using elliptic curve cryptography.

**Advantages over DSA/RSA:**

- **Smaller keys** - 256-bit ECDSA ≈ 3072-bit RSA
- **Faster** operations
- **Same security** with less computation

**Used in:** Bitcoin, Ethereum, TLS, SSH

---

### Elliptic Curve Basics

**Curve equation:**

$$y^2 = x^3 + ax + b$$

**Point addition:** Special geometric operation

**Scalar multiplication:**

$$kP = P + P + \cdots + P \quad (k \text{ times})$$

**Hard problem:** Given $P$ and $Q = kP$, find $k$ (discrete log)

---

### ECDSA Signing

**Input:** Message $m$, private key $d$ (the public key is the point $Q = dG$)

Careful: in ECDSA, $n$ is the **order of the base point $G$** (the number of multiples of $G$ before it wraps around), not an RSA modulus.

1. Choose random $k$
2. Compute point $(x_1, y_1) = kG$ (where $G$ is base point)
3. Compute $r = x_1 \bmod n$
4. Compute $s = k^{-1}(H(m) + dr) \bmod n$

**Signature:** $(r, s)$

!!! danger "CRITICAL: Never reuse k!"

---

### ECDSA Verification

**Input:** Message $m$, signature $(r, s)$, public key $Q$

1. Compute $w = s^{-1} \bmod n$
2. Compute $u_1 = H(m) \cdot w \bmod n$
3. Compute $u_2 = r \cdot w \bmod n$
4. Compute point $(x_1, y_1) = u_1 G + u_2 Q$
5. Check: $r \stackrel{?}{=} x_1 \bmod n$

---

## Comparison of Signature Schemes

| Scheme | Key Size | Signature Size | Speed | Security |
|--------|----------|----------------|-------|----------|
| RSA-2048 | 2048 bits | 2048 bits | Slow sign, fast verify | High |
| RSA-3072 | 3072 bits | 3072 bits | Slower | Very high |
| DSA-2048 | 2048 bits | 512 bits (two 256-bit values) | Medium | High (legacy) |
| ECDSA-256 | 256 bits | 512 bits | Fast | High (≈ RSA-3072) |
| Ed25519 | 256 bits | 512 bits | Fast | High (≈ RSA-3072) |

**Trend:** Moving toward elliptic curves (ECDSA, Ed25519) for efficiency. After that, post-quantum signatures such as ML-DSA (FIPS 204), because Shor's algorithm breaks RSA, DSA and ECDSA alike.

---

## Critical Security Issue: Nonce Reuse

### The PlayStation 3 Hack (2010)

Sony's PS3 signing keys were compromised because they **reused the same $k$ value** in ECDSA!

**Attack:**

- Two signatures $(r_1, s_1)$ and $(r_2, s_2)$ with same $k$
- Since $r_1 = r_2$, attacker can solve for $k$
- Once $k$ is known, private key $d$ can be recovered!

$$k = \frac{H(m_1) - H(m_2)}{s_1 - s_2} \bmod n$$

$$d = \frac{sk - H(m)}{r} \bmod n$$

**Where the first formula comes from:** $s_1 k = H(m_1) + dr$ and $s_2 k = H(m_2) + dr$. Subtract: $(s_1 - s_2)k = H(m_1) - H(m_2)$, because the $dr$ terms cancel when $r$ is the same. ("Dividing" means multiplying by the inverse mod $n$.)

!!! danger "Lesson: NEVER reuse nonces in signatures!"

**The modern fix:** derive $k$ deterministically from the private key and the message (RFC 6979 for ECDSA; built into Ed25519). Different messages always get different nonces, and no random number generator is needed at signing time.

---

## Signature Padding (RSA-PSS)

### Problem with Textbook RSA

**Textbook RSA signature:**

$$s = H(m)^d \bmod n$$

**Vulnerabilities:**

- **Without the hash** ($s = m^d$) it's trivially forgeable: pick any $s$, compute $m = s^e \bmod n$, and $(m, s)$ is a valid pair
- **Multiplicative:** $s_1 s_2$ is a valid signature on $m_1 m_2$, so signatures on chosen messages can be combined into new ones
- A bare hash is much smaller than $n$, so it doesn't give RSA the full-sized, structured input its security arguments need

---

### RSA-PSS (Probabilistic Signature Scheme)

Adds **randomness** and **structure** before signing.

**Process:**

1. Hash message: $h = H(m)$
2. Generate random salt
3. Apply padding scheme with hash and salt
4. Sign the padded value

**Benefits:**

- **Non-deterministic** (different signature each time)
- **Provably secure**
- **Prevents forgery**

!!! success "Use PSS padding for new RSA signatures"
    The older PKCS#1 v1.5 signature padding is still everywhere (most TLS certificates use it) and isn't broken, but PSS is the one with a security proof and the recommended choice for new designs.

---

## Certificate Authorities & PKI

### The Trust Problem

**Question:** How do you know a public key belongs to who it claims?

**Without trust:** Man-in-the-middle attacks possible

---

### Digital Certificates

A **certificate** binds a public key to an identity.

**Contains:**

- Subject name (e.g., "google.com")
- Subject public key
- Issuer (Certificate Authority)
- Validity period
- **Signature from CA**

**Format:** X.509

---

### Chain of Trust

```mermaid
flowchart TD
    R([" Root CA<br>(self-signed, pre-installed<br>in browsers & OS)"])
    I[" Intermediate CA<br>(signed by Root CA)"]
    W[" Website Certificate<br>e.g. google.com<br>(signed by Intermediate CA)"]
    B[" Browser / User"]

    R -->|"Signs"| I
    I -->|"Signs"| W
    W -->|"Presented to"| B
    B -->|"Verifies chain back to"| R
```

**Verification:** Follow chain up to trusted root.

---

## Common Attacks on Signatures

### 1. Key-Only Attack

Attacker has:

- Public key
- No message-signature pairs

**Goal:** Forge a signature

**Defense:** Proper signature scheme (RSA-PSS, ECDSA)

---

### 2. Known-Message Attack

Attacker has:

- Public key
- Some valid message-signature pairs

**Defense:** Hash randomization, PSS padding

---

### 3. Chosen-Message Attack

Attacker can get signatures on chosen messages.

**Defense:** Secure signature scheme with proof

---

### 4. Hash Collision Attack

If attacker finds $m_1$ and $m_2$ where $H(m_1) = H(m_2)$:

- Get signature on $m_1$
- Signature also valid for $m_2$!

**Defense:** Use collision-resistant hash (SHA-256, SHA-3)

---

## Applications of Digital Signatures

### 1. Software Distribution

Sign software packages to prove authenticity.

**Example:** App stores, OS updates

---

### 2. Email (S/MIME, PGP)

Sign emails to prove sender and detect tampering.

---

### 3. Code Signing

Prove code hasn't been modified.

**Example:** Driver signing, kernel modules

---

### 4. Blockchain/Cryptocurrency

Every transaction is signed.

**Bitcoin:** ECDSA (and, since 2021, Schnorr) signatures prove ownership.

---

### 5. Legal Documents

Electronic signatures with legal validity.

**Standards:** eIDAS (EU), ESIGN Act (US)

---

### 6. TLS/SSL

Server signs handshake to prove identity.

---

## Key Takeaways

1. **Digital signatures** provide authentication, integrity, and non-repudiation
2. **Always sign the hash**, never the message directly
3. **RSA** can be used for signatures (reverse of encryption)
4. **DSA** is designed specifically for signatures
5. **ECDSA** offers same security with smaller keys
6. **Never reuse nonces** (k values) in DSA/ECDSA
7. **Use PSS padding** for RSA signatures
8. **Certificate Authorities** establish trust in public keys
9. **Chain of trust** connects certificates to root CAs

---

## Check Yourself

??? question "Using the RSA key $n = 143$, $e = 7$, $d = 103$, sign the hash value 9 and verify it"

    Sign with the private exponent: $s = 9^{103} \bmod 143 = 113$.

    Verify with the public exponent: $113^7 \bmod 143 = 9$ ✓, which matches the hash.

??? question "Two ECDSA-style signatures (mod $n = 101$) share $r = 33$. Hashes are $H_1 = 20$, $H_2 = 60$ and $s_1 = 27$, $s_2 = 4$. Recover $k$ and the private key $d$."

    $$k = \frac{H_1 - H_2}{s_1 - s_2} = \frac{-40}{23} \equiv 61 \times 23^{-1} \equiv 61 \times 22 = 1342 \equiv 29 \pmod{101}$$

    $$d = \frac{s_1 k - H_1}{r} = \frac{27 \times 29 - 20}{33} \equiv 56 \times 33^{-1} \equiv 56 \times 49 = 2744 \equiv 17 \pmod{101}$$

    The private key is $d = 17$. Two signatures were enough.

??? question "An attacker finds $m_1 \neq m_2$ with $H(m_1) = H(m_2)$ and gets you to sign $m_1$. What can they do?"

    The signature is on $H(m_1)$, which is also $H(m_2)$, so the same signature verifies for $m_2$. This is why signatures need a **collision-resistant** hash, and why certificates moved off MD5 and SHA-1.

??? question "Why does a MAC not give non-repudiation, but a signature does?"

    With a MAC both parties share the key, so either could have produced any tag; a judge can't tell who did. A signature can only be produced with the signer's private key, which nobody else has.