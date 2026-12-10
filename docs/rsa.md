# RSA Cryptography { data-unit="5" }

Read first: [Modular Arithmetic](modular-arithmetic.md), especially modular inverses and fast exponentiation.
{ .prereq }

## Public Key Cryptography

### The Big Idea

In **public key cryptography**, there are **two keys**:

1. **Public Key** - Shared with everyone (used to **encrypt**)
2. **Private Key** - Kept secret (used to **decrypt**)

### How It Works

```mermaid
%%{init: {"fontFamily": "Arial, Helvetica, sans-serif", "themeVariables": {"actorLineColor": "#8f98a6"}, "sequence": {"actorFontFamily": "Arial, Helvetica, sans-serif", "noteFontFamily": "Arial, Helvetica, sans-serif", "messageFontFamily": "Arial, Helvetica, sans-serif"}}}%%
sequenceDiagram
    participant A as Alice (Sender)
    participant B as Bob (Receiver)

    Note over B: Generates key pair
    B-->>A: Publishes public key (e, n)
    Note over A: Encrypts with Bob's public key
    A->>B: Sends ciphertext C = Mᵉ mod n
    Note over B: Decrypts with private key (d, n)
    B->>B: Recovers M = Cᵈ mod n
```

> **Key insight:** Anyone can encrypt, but only Bob can decrypt!

---

## Why RSA?

**Problem with symmetric crypto:** How do you share the secret key securely?

**RSA solution:**

- Encryption key is **public** (anyone can encrypt)
- Decryption key is **private** (only recipient can decrypt)
- Keys are mathematically related but **computationally hard** to derive one from the other

---

## RSA Key Generation

```mermaid
flowchart TD
    A([Start]) --> B["Choose large primes p, q"]
    B --> C["Compute n = p × q<br>(modulus)"]
    C --> D["Compute φ(n) = (p−1)(q−1)"]
    D --> E["Choose e where<br>gcd(e, φ(n)) = 1<br>commonly e = 65537"]
    E --> F["Compute d = e⁻¹ mod φ(n)<br>via Extended Euclidean"]
    F --> G(["Public key: (e, n)<br>Private key: (d, n)"])
```

### Step 1: Choose Two Large Primes

Pick two large prime numbers $p$ and $q$.

**Example:** $p = 61, q = 53$

### Step 2: Compute n = p × q

$$n = p \times q$$

**Example:** $n = 61 \times 53 = 3233$

This is the **modulus** for both keys.

### Step 3: Compute φ(n) = (p − 1)(q − 1)

Euler's totient function:

$$\phi(n) = (p - 1)(q - 1)$$

**Example:** $\phi(3233) = 60 \times 52 = 3120$

### Step 4: Choose Public Exponent e

Pick $e$ such that:

- $1 < e < \phi(n)$
- $\gcd(e, \phi(n)) = 1$ (e and $\phi(n)$ are coprime)

Common choice: $e = 65537 = 2^{16} + 1$

**Example:** Let's use $e = 17$ (simpler for demo)

Check: $\gcd(17, 3120) = 1$ ✓

### Step 5: Compute Private Exponent d

Find $d$ such that:

$$e \times d \equiv 1 \pmod{\phi(n)}$$

In other words, $d$ is the **modular inverse** of $e$ modulo $\phi(n)$.

**Example:** Find $d$ where $17d \equiv 1 \pmod{3120}$

Using the Extended Euclidean Algorithm (worked step by step in [Modular Arithmetic](modular-arithmetic.md#extended-euclidean-algorithm)):

$$d = 2753$$

Verify: $17 \times 2753 = 46801 = 15 \times 3120 + 1$ ✓

---

## RSA Keys

### Public Key

$$(n, e)$$

**Example:** $(3233, 17)$

### Private Key

$$(n, d)$$

**Example:** $(3233, 2753)$

**Share:** Public key $(n, e)$ — anyone can use it  
**Keep secret:** Private key $(n, d)$ — only you have it

---

## RSA Encryption

### Encryption Formula

Given plaintext message $M$ (as a number):

$$C = M^e \bmod n$$

where:

- $C$ = ciphertext
- $M$ = plaintext
- $e$ = public exponent
- $n$ = modulus

### Example

**Plaintext:** $M = 123$  
**Public key:** $(n, e) = (3233, 17)$

$$C = 123^{17} \bmod 3233$$

Using fast exponentiation:

$$C = 855$$

---

## RSA Decryption

### Decryption Formula

Given ciphertext $C$:

$$M = C^d \bmod n$$

where:

- $M$ = plaintext (recovered)
- $C$ = ciphertext
- $d$ = private exponent
- $n$ = modulus

### Example

**Ciphertext:** $C = 855$  
**Private key:** $(n, d) = (3233, 2753)$

$$M = 855^{2753} \bmod 3233 = 123 \quad \checkmark$$

**Success!** We recovered the original message.

!!! note "The message must be smaller than $n$"
    RSA works on numbers in $\{0, 1, \dots, n-1\}$. A message $M \geq n$ would be reduced mod $n$ and couldn't be recovered. Real systems encrypt a short symmetric key (for example an AES key), never a long file.

### Try It: Toy RSA { #try-rsa }

Pick small primes and watch every step. Real keys use primes hundreds of digits long.

<div class="pad" data-tool="rsa"></div>

---

## Why RSA Works

### The Math

$$\begin{aligned} C &= M^e \bmod n \\ M &= C^d \bmod n \end{aligned}$$

Substituting:

$$M = (M^e)^d \bmod n = M^{ed} \bmod n$$

### Euler's Theorem

If $\gcd(M, n) = 1$, then:

$$M^{\phi(n)} \equiv 1 \pmod{n}$$

Since $ed \equiv 1 \pmod{\phi(n)}$, we can write:

$$ed = 1 + k\phi(n)$$

for some integer $k$.

Therefore:

$$M^{ed} = M^{1 + k\phi(n)} = M \cdot (M^{\phi(n)})^k \equiv M \cdot 1^k \equiv M \pmod{n}$$

**What if $\gcd(M, n) \neq 1$?** Decryption still works. Check it mod $p$ and mod $q$ separately (if $p \mid M$ both sides are $0 \bmod p$; otherwise use Fermat's little theorem), then the Chinese Remainder Theorem combines the two. It almost never matters in practice: hitting such an $M$ by chance would mean you'd found a factor of $n$.

---

## Security of RSA

### The Hard Problem

**Easy:** Given $(n, e)$, compute $C = M^e \bmod n$

**Hard:** Given $(n, e, C)$, find $M$ without knowing $d$

### Why It's Hard

To find $d$, you need to:

1. Factor $n$ into $p$ and $q$
2. Compute $\phi(n) = (p-1)(q-1)$
3. Find $d = e^{-1} \bmod \phi(n)$

**Factoring large numbers is computationally infeasible!**

For 2048-bit RSA:

- $n$ has about 617 decimal digits
- The best known classical algorithm (the general number field sieve) is nowhere near fast enough to factor it

Strictly speaking, "find $M$ from $C$" (the **RSA problem**) has never been *proved* to be as hard as factoring. But factoring is the best attack anyone knows, and recovering $d$ itself is proven equivalent to factoring $n$.

!!! warning "Quantum computers"
    Shor's algorithm would factor $n$ in polynomial time on a large enough quantum computer. NIST's transition plan (NIST IR 8547) deprecates RSA after 2030 and disallows it after 2035 in favour of post-quantum algorithms.

---

## Choosing Secure Parameters

### Key Size

- **Minimum:** 2048 bits
- **Recommended:** 3072-4096 bits
- **Insecure:** 1024 bits or less

### Prime Selection

$p$ and $q$ must be:

- **Large** (1024+ bits each)
- **Random**
- **Not too close** to each other
- **Actually prime** (use primality testing)

---

## Primality Testing

> **Problem:** RSA needs large primes. We cannot test primality by dividing up to $\sqrt{n}$ — too slow for big numbers!

### Solution: Probabilistic Tests

Instead of checking every divisor, we test if a number "behaves like a prime."

- If it **fails** → definitely composite
- If it **passes** many tests → probably prime

---

## Fermat Primality Test

### Fermat's Little Theorem

If $p$ is prime and $\gcd(a, p) = 1$, then:

$$a^{p-1} \equiv 1 \pmod{p}$$

### The Test

1. Pick a random $a$ where $1 < a < n$
2. Compute $a^{n-1} \bmod n$
3. **If NOT 1** → $n$ is composite
4. **If 1** → $n$ is *maybe* prime

### Why It's Probabilistic

Some composite numbers pass the Fermat test. These are called **Carmichael numbers**.

**Example:** 561 is composite but passes Fermat test for all $a$ coprime to 561.

---

## Miller-Rabin Test

### Improvement Over Fermat

- More reliable than Fermat
- Still probabilistic
- Much harder to fool

### How It Works

Write $n - 1 = 2^r \times d$ where $d$ is odd.

For random $a$:

1. Compute $x = a^d \bmod n$
2. If $x = 1$ or $x = n-1$ → probably prime
3. Square $x$ repeatedly $r-1$ times
4. If you ever get $n-1$ → probably prime
5. Otherwise → definitely composite

### Example: Catching 561

Fermat is fooled by 561 (indeed $2^{560} \equiv 1 \pmod{561}$). Miller-Rabin with $a = 2$:

$n - 1 = 560 = 2^4 \times 35$, so $r = 4$, $d = 35$.

| Step | Value mod 561 |
|------|---------------|
| $x = 2^{35}$ | 263 |
| $x^2$ | 166 |
| $x^4$ | 67 |
| $x^8$ | 1 |

$x$ started at neither 1 nor 560, and squaring never produced 560 (it jumped from 67 straight to 1). So **561 is composite**. In fact $67$ is a square root of 1 mod 561 other than $\pm 1$, which can only happen when $n$ isn't prime.

### Accuracy

Run Miller-Rabin $k$ times with different random values of $a$:

- Probability of error: $< 4^{-k}$
- With $k = 40$ → error probability $< 2^{-80}$ (negligible)

---

## RSA in Practice

### Textbook RSA Problems

**Never use raw RSA!** It has vulnerabilities:

1. **Deterministic** - same message always produces same ciphertext, so an attacker can test guesses ("is the answer YES or NO?") by encrypting them
2. **Malleable** - given $C = M^e$, anyone can compute $C' = C \cdot 2^e \bmod n$, which decrypts to $2M$
3. **No integrity** - attacker can modify messages

### Padding Schemes (OAEP)

Add randomness and structure before encryption. Simplified, with random $r$ and hash functions $G$ and $H$:

$$X = (M \,\|\, 000\ldots0) \oplus G(r), \qquad Y = r \oplus H(X), \qquad C = (X \,\|\, Y)^e \bmod n$$

The receiver decrypts, recomputes $r = Y \oplus H(X)$ and then $M \| 000\ldots0 = X \oplus G(r)$, and rejects the message if the zeros aren't there.

This makes RSA:

- **Non-deterministic** (random for each encryption)
- **Semantically secure**
- **Resistant to attacks**

---

## Common RSA Attacks

### Small Exponent Attack

If $e$ is small (e.g., $e = 3$) and message is short:

- $M^e$ might be smaller than $n$, so the "mod $n$" never wraps around
- Then $C = M^3$ as an ordinary integer, and $M = \sqrt[3]{C}$ (no key needed)

**Example:** $n = 3233$, $e = 3$, $M = 5$ gives $C = 125$, and $\sqrt[3]{125} = 5$.

**Defense:** Use padding (OAEP), which makes the padded message nearly as large as $n$

### Common Modulus Attack

If the **same message** is encrypted under the **same $n$** with two different public exponents $e_1, e_2$ where $\gcd(e_1, e_2) = 1$:

- Use extended Euclid to find $a, b$ with $ae_1 + be_2 = 1$
- Then $C_1^a C_2^b = M^{ae_1 + be_2} = M \pmod{n}$, recovered without any private key

Also, any user who knows their own $(e, d)$ for that $n$ can factor $n$ and compute everyone else's $d$.

**Defense:** Never reuse modulus

### Timing Attacks

Measure how long decryption takes to learn about private key.

**Defense:** Use constant-time algorithms

---

## Key Takeaways

1. **RSA uses two keys** - public for encryption, private for decryption
2. **Security relies on factoring** being hard
3. **Key generation** requires large random primes
4. **Primality testing** uses probabilistic algorithms (Miller-Rabin)
5. **Never use textbook RSA** - always use padding (OAEP)
6. **Key size matters** - minimum 2048 bits

---

## Check Yourself

??? question "Generate an RSA key with $p = 11$, $q = 13$, $e = 7$"

    - $n = 11 \times 13 = 143$
    - $\phi(n) = 10 \times 12 = 120$
    - $\gcd(7, 120) = 1$ ✓
    - $d = 7^{-1} \bmod 120 = 103$, since $7 \times 103 = 721 = 6 \times 120 + 1$

    Public key $(143, 7)$, private key $(143, 103)$.

??? question "With that key, encrypt $M = 9$"

    $C = 9^7 \bmod 143$. Square and multiply: $9^2 = 81$, $9^4 = 81^2 = 6561 \equiv 126$, so

    $$9^7 = 9^4 \times 9^2 \times 9 \equiv 126 \times 81 \times 9 \equiv 48 \pmod{143}$$

    (Decrypting $48^{103} \bmod 143$ gives back 9.)

??? question "Is 561 prime? What does the Fermat test say with $a = 2$?"

    $2^{560} \equiv 1 \pmod{561}$, so Fermat says "maybe prime". But $561 = 3 \times 11 \times 17$: it's a Carmichael number. Miller-Rabin catches it (see the example above).

??? question "Why is it a problem that textbook RSA is deterministic?"

    If the set of possible messages is small (YES/NO, a grade, a bid from a short list), an attacker just encrypts every candidate with the public key and compares with the ciphertext. Padding with randomness (OAEP) makes every encryption of the same message look different.