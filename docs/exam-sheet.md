# Exam Sheet

Every formula from the course on one page. To print it, use your browser's print command: the menus and sidebars are left off the printout.
{ .prereq }

## Modular Arithmetic

| | |
|---|---|
| GCD | $\gcd(a, b) = \gcd(b,\ a \bmod b)$; last non-zero remainder |
| Inverse exists | $a^{-1} \bmod n$ exists $\iff \gcd(a, n) = 1$ |
| Extended Euclid | $ax + ny = 1 \implies a^{-1} \equiv x \pmod n$ |
| Totient | $\phi(p) = p - 1$, $\ \phi(pq) = (p-1)(q-1)$ |
| Fermat | $a^{p-1} \equiv 1 \pmod p$ for prime $p \nmid a$ |
| Euler | $a^{\phi(n)} \equiv 1 \pmod n$ when $\gcd(a, n) = 1$; reduce exponents mod $\phi(n)$ |
| Square and multiply | Write $e$ in binary, square every step, multiply in the powers where the bit is 1 |

## Matrices and the Hill Cipher

| | |
|---|---|
| Determinant | $\det \begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$ |
| Inverse mod 26 | $K^{-1} \equiv (\det K)^{-1} \begin{bmatrix} d & -b \\ -c & a \end{bmatrix} \pmod{26}$ |
| Valid key | $\gcd(\det K, 26) = 1$: determinant odd and not 13 (mod 26) |
| Hill | $C = KP$, $\ P = K^{-1}C \pmod{26}$ |
| Known-plaintext attack | $n$ block pairs as columns: $K = CP^{-1} \pmod{26}$ |

## Classical Ciphers

| Cipher | Rule | Key space | Broken by |
|---|---|---|---|
| Caesar | $C = P + k \bmod 26$ | 26 | Brute force |
| Vigenère | $C_i = P_i + K_{i \bmod m} \bmod 26$ | $26^m$ | Kasiski, index of coincidence, then frequency |
| Substitution | Permutation of the alphabet | $26! \approx 4 \times 10^{26}$ | Frequency analysis |
| One-time pad | $C = P \oplus K$, random key as long as $P$ | $2^n$ | Nothing, if never reused |
| Rail fence | Zigzag over $r$ rails, read row by row | Tiny | Trying each $r$ |
| Playfair | 5×5 grid, digraphs: row → right, column → down, rectangle → other column | Large | Digraph frequency |

## AES

| | |
|---|---|
| Block and state | 128-bit block as a 4×4 byte matrix |
| Key size / rounds | 128 / 10, 192 / 12, 256 / 14 |
| Round | SubBytes → ShiftRows → MixColumns → AddRoundKey (last round skips MixColumns) |
| GF(2⁸) | Addition is XOR; reduce by $x^8 + x^4 + x^3 + x + 1$ (`0x11B`) |
| `xtime` (× 2) | Shift left; if the old MSB was 1, XOR `0x1B` |
| PKCS#7 | Add $k$ bytes of value $k$; a full extra block if already aligned |

| Mode | Parallel encrypt | Needs padding | Authenticated | Remember |
|---|---|---|---|---|
| ECB | Yes | Yes | No | Leaks patterns. Never use |
| CBC | No | Yes | No | Random, unpredictable IV; padding oracles |
| CTR | Yes | No | No | Never reuse a nonce |
| GCM | Yes | No | Yes | Recommended default; never reuse a nonce |

## RSA

| | |
|---|---|
| Key generation | $n = pq$, $\ \phi = (p-1)(q-1)$, $\ \gcd(e, \phi) = 1$, $\ d = e^{-1} \bmod \phi$ |
| Encrypt / decrypt | $C = M^e \bmod n$, $\ M = C^d \bmod n$, with $0 \le M < n$ |
| Why it works | $ed = 1 + k\phi \implies M^{ed} = M \cdot (M^{\phi})^k \equiv M$ |
| Miller-Rabin | $n - 1 = 2^r d$; $x = a^d$; "probably prime" if $x = \pm 1$ or some $x^{2^i} \equiv -1$; error $< 4^{-k}$ |
| Attacks | Small $e$ with no padding (take the $e$-th root), common modulus, timing |
| In practice | OAEP for encryption, PSS for signatures, 2048-bit minimum |

## Diffie-Hellman and ElGamal

| | |
|---|---|
| Diffie-Hellman | $A = g^a$, $\ B = g^b$, $\ K = B^a = A^b = g^{ab} \pmod p$ |
| Hard problems | DLP: find $a$ from $g^a$. CDH: find $g^{ab}$ from $g^a, g^b$ |
| ElGamal | $y = g^x$; $\ C_1 = g^k$, $\ C_2 = M y^k$; $\ M = C_2 \cdot (C_1^x)^{-1}$ |
| Man-in-the-middle | Plain DH has no authentication; sign the exchange (STS, TLS `CertificateVerify`) |
| Forward secrecy | Fresh ephemeral (EC)DHE keys for every session |
| Key sizes | 256-bit ECDH ≈ 3072-bit DH |

## Hashes and MACs

| | |
|---|---|
| Pre-image | Given $h$, find $m$: about $2^n$ work |
| Second pre-image | Given $m_1$, find $m_2$ with the same hash: about $2^n$ |
| Collision | Any $m_1 \ne m_2$ with the same hash: about $2^{n/2}$ (birthday) |
| HMAC | $H\big((K \oplus \text{opad}) \,\Vert\, H((K \oplus \text{ipad}) \,\Vert\, m)\big)$ |
| Length extension | Hits MD5, SHA-1, SHA-256, SHA-512; not SHA-3 or HMAC |
| Passwords | Unique salt plus a slow KDF: Argon2id, bcrypt, scrypt |
| Broken | MD5 (collisions 2004), SHA-1 (collision 2017) |

## Digital Signatures

| | |
|---|---|
| RSA | $s = H(m)^d \bmod n$; valid if $s^e \equiv H(m)$ |
| DSA sign | $r = (g^k \bmod p) \bmod q$, $\ s = k^{-1}(H(m) + xr) \bmod q$ |
| DSA verify | $w = s^{-1}$, $\ u_1 = H(m)w$, $\ u_2 = rw$, $\ v = (g^{u_1} y^{u_2} \bmod p) \bmod q \stackrel{?}{=} r$ |
| ECDSA sign | $(x_1, y_1) = kG$, $\ r = x_1 \bmod n$, $\ s = k^{-1}(H(m) + dr) \bmod n$ |
| Nonce reuse | $k = \dfrac{H_1 - H_2}{s_1 - s_2}$, $\ d = \dfrac{sk - H}{r} \pmod n$ |
| Gives you | Authentication, integrity, non-repudiation (a MAC can't give non-repudiation) |
