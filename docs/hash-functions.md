# Hash Functions { data-unit="7" }

## What is a Hash Function?

A **cryptographic hash function** takes an input of arbitrary length and produces a **fixed-size output** (the hash or digest).

```mermaid
flowchart LR
    A(["Input<br>(any size)"]) --> B["Hash<br>Function H(x)"]
    B --> C(["Output<br>(fixed size)"])
    A2(["'Hello'"]) --> B2["SHA-256"]
    B2 --> C2(["185f8db3..."])
    A3(["'Hello World'"])  --> B3["SHA-256"]
    B3 --> C3(["a591a6d4..."])
```

**Examples:**

- MD5: 128-bit output
- SHA-1: 160-bit output
- SHA-256: 256-bit output
- SHA-3: SHA3-224/256/384/512 have fixed outputs; the related SHAKE128/256 functions can produce output of any length

---

## Properties of Cryptographic Hash Functions

### 1. Deterministic

Same input **always** produces same output.

$$H(\text{"Hello"}) = \text{"same hash every time"}$$

### 2. Fast to Compute

Should be efficient to compute hash for any input.

### 3. Pre-Image Resistance (One-Way)

Given hash $h$, it should be **computationally infeasible** to find any message $m$ such that:

$$H(m) = h$$

**Analogy:** Easy to scramble an egg, impossible to unscramble it.

---

### 4. Second Pre-Image Resistance (Weak Collision Resistance)

Given message $m_1$, it should be infeasible to find a different message $m_2$ such that:

$$H(m_1) = H(m_2)$$

**Prevents:** Attacker finding alternative message with same hash.

---

### 5. Collision Resistance (Strong Collision Resistance)

It should be infeasible to find **any two** different messages $m_1$ and $m_2$ such that:

$$H(m_1) = H(m_2)$$

**Prevents:** Attacker creating two messages with same hash.

---

### 6. Avalanche Effect

Changing **one bit** in the input should change **approximately half** the output bits.

**Example:** "Hello" and "hello" differ in exactly **one bit** (`H` is `01001000`, `h` is `01101000`). Their SHA-256 hashes:

```
SHA-256("Hello") = 185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969
SHA-256("hello") = 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
```

125 of the 256 output bits are different, close to the ideal half.

### Try It: SHA-256 Avalanche { #try-avalanche }

Type two inputs and see which output bits flip. This runs real SHA-256 in your browser.

<div class="pad" data-tool="avalanche"></div>

---

## Birthday Paradox & Collision Attacks

### The Birthday Problem

In a room of 23 people, there's a 50% chance two share a birthday.

**Why?** We're looking for **any collision**, not a specific match.

### Birthday Attack on Hash Functions

For an $n$-bit hash:

- **Brute force pre-image:** $2^n$ attempts
- **Find collision:** $2^{n/2}$ attempts (much easier!)

**Example:** SHA-256 (256 bits)

- Pre-image attack: $2^{256}$ attempts
- Collision attack: $2^{128}$ attempts

**Implication:** Hash must be twice as long as desired security level.

**Where $2^{n/2}$ comes from:** after hashing $k$ random messages there are about $k^2/2$ pairs, and each pair collides with probability $2^{-n}$. The chance of some collision is roughly $k^2 / 2^{n+1}$, which reaches about $\tfrac12$ when $k \approx 2^{n/2}$. (For birthdays: 23 people make 253 pairs, which is why 23 is enough out of 365 days.)

---

## Common Hash Functions

### MD5 (Message Digest 5)

**Output:** 128 bits  

!!! danger "BROKEN — Do not use!"
    Collisions found in 2004. Can generate collisions in seconds.

**Still used for:** Checksums (non-security), legacy systems

---

### SHA-1 (Secure Hash Algorithm 1)

**Output:** 160 bits  

!!! warning "DEPRECATED — Phase out!"
    Practical collision demonstrated in 2017 (Google's SHAttered attack).

**Transition:** Move to SHA-2 or SHA-3

---

### SHA-2 Family

**Variants:**

- SHA-224: 224 bits
- **SHA-256**: 256 bits (most common)
- SHA-384: 384 bits
- SHA-512: 512 bits

!!! success "SECURE — Widely used"

**Structure:** Merkle-Damgård construction

**Applications:**

- Bitcoin/blockchain
- TLS/SSL certificates
- Digital signatures
- Building block inside password KDFs like PBKDF2 (never plain SHA-256 on its own, see [Password Hashing](#password-hashing))

---

### SHA-3 (Keccak)

**Output:** 224, 256, 384 or 512 bits (and the SHAKE variants give any length)  

!!! success "SECURE — Newest standard"

**Structure:** Sponge construction (different from SHA-2)

**Note:** SHA-3 is **not** a replacement for SHA-2, it's an alternative.

---

## Hash Function Structure

### Merkle-Damgård Construction (SHA-1, SHA-2)

```mermaid
flowchart LR
    M["Message"] --> P["Padding<br>+ length"]
    P --> B1["Block 1"]
    P --> B2["Block 2"]
    P --> B3["Block 3"]

    IV(["IV"]) --> C1["Compress"]
    B1 --> C1
    C1 --> C2["Compress"]
    B2 --> C2
    C2 --> C3["Compress"]
    B3 --> C3
    C3 --> H(["Hash"])
```

**Vulnerability:** Length extension attacks

---

### Sponge Construction (SHA-3)

```mermaid
flowchart LR
    subgraph Absorbing
        B1["Block 1"] --> A1["Absorb<br>+ Permute"]
        B2["Block 2"] --> A2["Absorb<br>+ Permute"]
        B3["Block 3"] --> A3["Absorb<br>+ Permute"]
        A1 --> A2 --> A3
    end
    subgraph Squeezing
        A3 --> S1["Squeeze"]
        S1 --> H(["Hash Output"])
    end
```

**Advantage:** No length extension attacks

---

## Applications of Hash Functions

### 1. Data Integrity

Verify files haven't been modified.

**Example:** Download verification

```bash
# Publisher provides: file.zip + SHA-256 hash
$ sha256sum file.zip
9f86d081...  file.zip

# Compare with published hash
```

A hash only helps if you get it from somewhere the attacker can't also change. If the file and its hash sit on the same compromised server, the attacker just replaces both. (That's where signatures come in.)

---

### 2. Password Storage

**NEVER store passwords in plaintext!**

Store $H(\text{password})$ instead.

**Login verification:**

1. User enters password
2. Compute $H(\text{password})$
3. Compare with stored hash

**Problem:** Rainbow tables (pre-computed hashes)

**Solution:** Add **salt** (random value)

$$H(\text{password} || \text{salt})$$

---

### 3. Digital Signatures

Sign the **hash** of a message, not the message itself.

$$\text{Signature} = \text{Sign}(H(\text{message}))$$

**Why?**

- Faster (hash is small)
- RSA can only sign limited data
- Ensures integrity

---

### 4. Proof of Work (Blockchain)

Find input such that hash has specific properties.

**Bitcoin mining:** Find nonce such that:

$$H(\text{block} || \text{nonce}) < \text{target}$$

A hash below the target starts with a certain number of zero bits. Bitcoin uses SHA-256 applied twice: $H(x) = \text{SHA-256}(\text{SHA-256}(x))$.

---

### 5. Commitment Schemes

Commit to a value without revealing it.

**Process:**

1. **Commit:** Publish $H(\text{value} || \text{nonce})$
2. **Reveal:** Show value and nonce
3. **Verify:** Others compute hash to confirm

---

## Message Authentication Codes (MAC)

### What is a MAC?

A short **tag** computed from the message and a **secret key**. It ensures the message came from someone with the key and wasn't changed. HMAC builds one from a hash function; others are built from block ciphers (CMAC, or the GHASH tag inside AES-GCM).

$$\text{MAC}_K(m) = \text{tag}$$

**Properties:**

- Requires secret key
- Provides **authentication** and **integrity**
- Does NOT provide confidentiality
- Does NOT provide **non-repudiation**: both sides know the key, so either could have made the tag (signatures fix this)

---

### HMAC (Hash-based MAC)

```mermaid
flowchart LR
    K["Secret Key K"] --> IP["K ⊕ ipad"]
    K --> OP["K ⊕ opad"]
    M["Message m"] --> IP
    IP --> H1["Hash"]
    H1 --> OP
    OP --> H2["Hash"]
    H2 --> T(["HMAC Tag"])
```

$$\text{HMAC}_K(m) = H((K \oplus \text{opad}) \| H((K \oplus \text{ipad}) \| m))$$

**Why two hashes?**

- Prevents length extension attacks
- Stronger security proof

---

## Password Hashing

### BAD: Plain Hash

```python
# DON'T DO THIS!
password_hash = sha256(password)
```

**Problems:**

- Rainbow tables
- Same password → same hash
- Too fast (GPUs can try billions/second)

---

### BETTER: Hash + Salt

```python
salt = random_bytes(16)
password_hash = sha256(password + salt)
# Store: salt + password_hash
```

**Improvements:**

- Each user has different salt
- Rainbow tables won't work
- Still too fast

---

### BEST: Key Derivation Functions (KDF)

Use functions **designed** for password hashing:

**bcrypt:**

- Adjustable work factor
- Built-in salt
- Slow by design

**scrypt:**

- Memory-hard (GPU-resistant)
- Configurable parameters

**Argon2:**

- Winner of Password Hashing Competition (2015)
- Memory-hard
- Use the **Argon2id** variant: it mixes the side-channel resistance of Argon2i with the GPU resistance of Argon2d
- Recommended for new systems

```python
import argon2  # pip install argon2-cffi

hasher = argon2.PasswordHasher()          # Argon2id with a random salt
stored = hasher.hash("my_password")       # salt + parameters are stored inside the string
# Verify
hasher.verify(stored, "my_password")      # True; raises VerifyMismatchError if wrong
```

---

## Attacks on Hash Functions

### 1. Brute Force

Try random inputs until hash matches.

**Defense:** Use long hash (256+ bits)

---

### 2. Birthday Attack

Find any collision (easier than pre-image).

**Complexity:** $O(2^{n/2})$ for $n$-bit hash

**Defense:** Hash must be 2× desired security level

---

### 3. Rainbow Tables

Pre-computed hash tables.

**Defense:** Use salts (makes tables impractical)

---

### 4. Length Extension Attack

For Merkle-Damgård hashes, given $H(m)$ and the **length** of $m$, an attacker can compute $H(m \| \text{pad} \| m')$ without knowing $m$. The hash output *is* the internal state, so the attacker just keeps hashing from there.

**Why it matters:** a homemade MAC like $H(K \| m)$ is forgeable: from a valid tag the attacker can make a valid tag for a longer message.

**Vulnerable:** MD5, SHA-1, SHA-256, SHA-512 (truncated versions like SHA-384 and SHA-512/256 are not)

**Defense:** Use HMAC or SHA-3

---

## Choosing a Hash Function

### For Integrity/Checksums:
- **SHA-256** (industry standard)
- SHA-3 (alternative)

### For Digital Signatures:
- **SHA-256** or SHA-512
- Match hash strength to signature key strength

### For Password Hashing:
- **Argon2id** (best)
- bcrypt (good)
- scrypt (good)
- **NEVER** use MD5, SHA-1, or plain SHA-256

### For Blockchain/PoW:
- **SHA-256** (Bitcoin)
- Others use various algorithms

---

## Key Takeaways

1. **Hash functions** are one-way, fixed-size outputs
2. **Three main properties:** pre-image resistance, second pre-image resistance, collision resistance
3. **MD5 and SHA-1 are broken** - don't use for security
4. **SHA-256 is the standard** for most applications
5. **Birthday attack** makes collisions easier ($2^{n/2}$ vs $2^n$)
6. **Use salts** for password storage
7. **Use KDFs** (Argon2, bcrypt) not plain hashes for passwords
8. **HMAC** provides authenticated integrity

---

## Check Yourself

??? question "Roughly how many hashes until you expect a collision in a 64-bit hash?"

    About $2^{64/2} = 2^{32}$, around 4.3 billion. That's easy for a modern computer, which is why 64-bit hashes are useless for security.

??? question "Which property does password storage rely on, and which do digital signatures rely on?"

    Password storage relies mainly on **pre-image resistance**: from the stored hash you shouldn't be able to find the password. Signatures rely on **collision resistance**: if an attacker could find $m_1 \neq m_2$ with $H(m_1) = H(m_2)$, a signature on one would also be valid for the other.

??? question "Two users both pick the password summer2024. With salts, do their stored hashes match?"

    No. Each user gets a different random salt, so $H(\text{summer2024} \| s_1) \neq H(\text{summer2024} \| s_2)$. An attacker can't spot shared passwords, and a precomputed table would need a separate copy for every possible salt.

??? question "Why is $H(K \| m)$ a bad MAC with SHA-256, but HMAC-SHA-256 is fine?"

    SHA-256 is Merkle-Damgård, so from $H(K \| m)$ an attacker can compute $H(K \| m \| \text{pad} \| m')$ without knowing $K$: a forged tag on a longer message. HMAC hashes twice with the key mixed in on the outside, so the final output isn't an internal state the attacker can continue from.