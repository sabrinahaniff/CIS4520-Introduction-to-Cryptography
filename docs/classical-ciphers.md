# Classical Ciphers { data-unit="3" }

Read first: [Matrix Algebra](matrix-algebra.md) (for Hill) and [Modular Arithmetic](modular-arithmetic.md).
{ .prereq }

## Introduction

**Classical cryptography** refers to encryption methods used before computers. These ciphers are:

- **Symmetric** (same key for encryption and decryption)
- **Character-based** (operate on letters, not bits)
- **Historically important** but mostly **insecure today**

Throughout this page letters are numbered **A = 0, B = 1, …, Z = 25**.

### Cipher Playground { #try-classical }

Encrypt and decrypt with Caesar, Vigenère and rail fence while you read, or check your hand working.

<div class="pad" data-tool="classical"></div>

---

## Caesar Cipher

### How It Works

**Shift** each letter in the plaintext by a fixed number of positions in the alphabet.

**Key:** $K$ = shift amount (0-25)

### Encryption

$$C = (P + K) \bmod 26$$

where:

- $C$ = ciphertext letter position
- $P$ = plaintext letter position
- $K$ = key (shift amount)

### Decryption

$$P = (C - K) \bmod 26$$

Shift the ciphertext letter **backward** by $K$ positions.

---

### Example

**Plaintext:** HELLO  
**Key:** $K = 3$

**Encryption:**

- H (7) → (7 + 3) mod 26 = 10 → K
- E (4) → (4 + 3) mod 26 = 7 → H
- L (11) → (11 + 3) mod 26 = 14 → O
- L (11) → (11 + 3) mod 26 = 14 → O
- O (14) → (14 + 3) mod 26 = 17 → R

**Ciphertext:** KHOOR

---

### Security

!!! danger "Completely insecure!"
    - Only 26 possible keys
    - **Brute force:** Try all 26 shifts in seconds
    - **Frequency analysis:** Letter 'E' is most common in English

---

## Vigenère Cipher

### How It Works

Use a **keyword** to create multiple Caesar shifts.

**Key:** A word (e.g., "KEY")  
Each letter of the key determines the shift for the corresponding plaintext letter.

### Encryption

$$C_i = (P_i + K_i) \bmod 26$$

where:

- $K_i$ = key letter at position $i$ (repeats cyclically)

### Example

**Plaintext:** HELLO  
**Key:** KEY (repeated: KEYKE)

| Plaintext | H | E | L | L | O |
|-----------|---|---|---|---|---|
| Key | K (10) | E (4) | Y (24) | K (10) | E (4) |
| Shift | +10 | +4 | +24 | +10 | +4 |
| Ciphertext | R | I | J | V | S |

**Ciphertext:** RIJVS

---

### Security

**More secure than Caesar, but still breakable:**

1. **Kasiski examination**: find repeated patterns to determine key length
2. **Frequency analysis**: once key length is known, break each Caesar cipher separately
3. **Index of coincidence**: statistical method to find key length

---

## Substitution Cipher

### How It Works

Each plaintext letter maps to a **different** ciphertext letter (one-to-one mapping).

**Key:** A permutation of the alphabet

### Example

**Key mapping:**

```
A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓
Q W E R T Y U I O P A S D F G H J K L Z X C V B N M
```

**Plaintext:** HELLO  
**Ciphertext:** ITSSG

---

### Security

**Key space:** $26!$ ≈ $4 \times 10^{26}$ (huge!)

**But still vulnerable to:**

- **Frequency analysis**: 'E' is most common, 'TH' is common bigram
- **Pattern analysis**: double letters (LL, SS) reveal structure
- **Known plaintext attacks**

---

## One-Time Pad (OTP)

### How It Works

Use a **random key** that is:

- As long as the message
- Used only once
- Truly random

### Encryption

$$C = P \oplus K$$

(XOR each bit of plaintext with corresponding key bit; decryption is the same operation, $P = C \oplus K$)

With letters instead of bits it's a Vigenère cipher whose key is random and as long as the message: $C_i = (P_i + K_i) \bmod 26$.

---

### Security

**Perfectly secure!** (Shannon proved this)

**Why it's perfect:**

- Every ciphertext is equally likely
- No frequency analysis possible
- No patterns to exploit

**Why we don't use it:**

- Key must be as long as the message
- Key must be truly random
- Key can only be used once
- Key distribution is hard

!!! danger "Reusing the pad breaks it"
    If two messages use the same key, then $C_1 \oplus C_2 = P_1 \oplus P_2$. The key cancels out, and the attacker now has two plaintexts mixed together, which is usually easy to pull apart.

---

## Rail Fence Cipher

### How It Works

Write the plaintext in a **zigzag pattern** across multiple "rails," then read off row by row.

### Example (2 rails)

**Plaintext:** HELLOWORLD

```
H . L . O . O . L .
. E . L . W . R . D
```

Read the top rail, then the bottom rail: HLOOL + ELWRD

**Ciphertext:** HLOOLELWRD

### Example (3 rails)

**Plaintext:** HELLOWORLD

```
H . . . O . . . L .
. E . L . W . R . D
. . L . . . O . . .
```

Rail by rail: HOL + ELWRD + LO

**Ciphertext:** HOLELWRDLO

---

### Security

**Very weak:**

- Only a few possible configurations (the key is just the number of rails)
- It's a **transposition** cipher: the letters are unchanged, only reordered, so letter frequencies still look exactly like English
- Provides almost no security

---

## Playfair Cipher

### How It Works

Uses a **5×5 grid** of letters (I and J share a cell).

**Key:** A keyword fills the grid, then remaining letters

### Grid Construction

**Keyword:** MONARCHY

```
M O N A R
C H Y B D
E F G I/J K
L P Q S T
U V W X Z
```

### Preparing the Plaintext

Split the message into **pairs of letters** (digraphs):

1. Replace J with I
2. If a pair would be a **double letter** (like LL), insert an X between them
3. If there's one letter left over at the end, pad it with X

### Encryption Rules

For each pair:

1. **Same row:** Replace each letter with the one to its **right** (wrap around)
2. **Same column:** Replace each letter with the one **below** it (wrap around)
3. **Rectangle:** Replace each letter with the one in **its own row** but in the **other letter's column** (the opposite corners of the rectangle)

Decryption reverses the rules: shift **left** / **up**; the rectangle rule is its own inverse.

### Example

**Plaintext:** HELLO → pairs **HE LX LO** (the double L is split with X)

| Pair | Positions (row, col) | Rule | Result |
|------|----------------------|------|--------|
| HE | H (1, 1), E (2, 0) | Rectangle | CF |
| LX | L (3, 0), X (4, 3) | Rectangle | SU |
| LO | L (3, 0), O (0, 1) | Rectangle | PM |

**Ciphertext:** CFSUPM

---

### Security

**Stronger than simple substitution:**

- Operates on digraphs (26² = 676 possibilities)
- Frequency analysis is harder

**Still breakable:**

- Digraph frequency analysis
- Common pairs: TH, HE, AN

---

## Hill Cipher

### How It Works

Uses **matrix multiplication** modulo 26.

**Key:** An invertible $n \times n$ matrix

### Encryption

$$C = KP \bmod 26$$

where:

- $K$ = key matrix
- $P$ = plaintext vector
- $C$ = ciphertext vector

### Example (2×2)

**Key matrix:**

$$K = \begin{bmatrix} 3 & 3 \\ 2 & 5 \end{bmatrix}$$

**Plaintext:** HE = [7, 4]

$$C = \begin{bmatrix} 3 & 3 \\ 2 & 5 \end{bmatrix} \begin{bmatrix} 7 \\ 4 \end{bmatrix} = \begin{bmatrix} 33 \\ 34 \end{bmatrix} \equiv \begin{bmatrix} 7 \\ 8 \end{bmatrix} \pmod{26}$$

**Ciphertext:** HI

---

### Decryption

$$P = K^{-1}C \bmod 26$$

**Requirement:** $\gcd(\det(K), 26) = 1$, otherwise $K^{-1} \bmod 26$ doesn't exist. (Here $\det K = 9$, which is fine.)

**Example:** From [Matrix Algebra](matrix-algebra.md#matrix-inverse-mod-26), $K^{-1} \equiv \begin{bmatrix} 15 & 17 \\ 20 & 9 \end{bmatrix} \pmod{26}$. Decrypt HI = [7, 8]:

$$P = \begin{bmatrix} 15 & 17 \\ 20 & 9 \end{bmatrix} \begin{bmatrix} 7 \\ 8 \end{bmatrix} = \begin{bmatrix} 241 \\ 212 \end{bmatrix} \equiv \begin{bmatrix} 7 \\ 4 \end{bmatrix} \pmod{26}$$

**Plaintext:** HE ✓

---

### Security

**Stronger against frequency analysis:**

- Operates on blocks
- Diffusion through matrix multiplication

**Vulnerable to:**

- **Known plaintext attack**: for an $n \times n$ key, $n$ known plaintext/ciphertext block pairs are enough. Put the plaintext blocks as columns of $P$ and the ciphertext blocks as columns of $C$; then $C = KP$, so $K = CP^{-1} \bmod 26$ (as long as $P$ is invertible mod 26).
- The whole cipher is **linear**, which is exactly what this attack exploits. Modern ciphers add non-linear steps (like the AES S-box) for this reason.

---

## Comparison of Classical Ciphers


| Cipher | Key Space | Security | Speed | Notes |
|--------|-----------|----------|-------|-------|
| Caesar | 26 | Very weak | Fast | Brute force trivial |
| Vigenère | $26^k$ | Weak | Fast | Kasiski/frequency breaks it |
| Substitution | $26!$ | Weak | Fast | Frequency analysis breaks it |
| OTP | $26^n$ (key as long as message) | Perfect | Fast | Key management impractical |
| Playfair | Large | Moderate | Medium | Digraph frequency vulnerable |
| Hill | Very large | Moderate | Medium | Known plaintext attack |
| Rail Fence | Small | Very weak | Fast | Pattern recognition breaks it |

---

## Why Classical Ciphers Failed

1. **Small key spaces** (Caesar, rail fence) can simply be brute-forced
2. **A big key space isn't enough**: substitution has $26!$ keys and still falls to frequency analysis
3. **Frequency analysis** works on all except OTP
4. **Pattern preservation** - structure leaks information
5. **Little confusion or diffusion** (Hill adds diffusion, but it's entirely linear)
6. **Known plaintext attacks** effective

---

## Lessons Learned

Modern cryptography learned from classical failures:

1. **Large key spaces** are necessary (but not sufficient)
2. **Confusion** - ciphertext should look random
3. **Diffusion** - change one bit → changes many bits
4. **Avalanche effect** - small input change → large output change
5. **Computational security** vs. information-theoretic security

---

## Kerckhoffs's Principle

> **The security should rely on the key, not on keeping the algorithm secret.**

**Why this matters:**

- Algorithms get reverse-engineered
- "Security through obscurity" is fragile: once the design leaks, every user is exposed at once
- Public algorithms get more scrutiny and testing

**Modern application:**

- AES algorithm is public
- RSA algorithm is public
- Security relies entirely on key secrecy

---

## Check Yourself

??? question "Decrypt the Caesar ciphertext WKLV LV IXQ with key 3"

    Shift each letter back by 3: W→T, K→H, L→I, V→S …

    **Plaintext:** THIS IS FUN

??? question "Encrypt ATTACK with the Vigenère key LEMON"

    | Plaintext | A | T | T | A | C | K |
    |-----------|---|---|---|---|---|---|
    | Key | L (11) | E (4) | M (12) | O (14) | N (13) | L (11) |
    | Ciphertext | L | X | F | O | P | V |

    **Ciphertext:** LXFOPV

??? question "Encrypt CRYPTOGRAPHY with a 3-rail fence"

    ```
    C . . . T . . . A . . .
    . R . P . O . R . P . Y
    . . Y . . . G . . . H .
    ```

    Rail by rail: CTA + RPORPY + YGH

    **Ciphertext:** CTARPORPYYGH

??? question "Why doesn't a key space of 26! make the substitution cipher secure?"

    Brute force isn't the best attack. Each plaintext letter always maps to the same ciphertext letter, so English letter frequencies (E, T, A …) and common patterns (TH, double letters) survive encryption. Frequency analysis recovers the key a few letters at a time without ever searching the key space.