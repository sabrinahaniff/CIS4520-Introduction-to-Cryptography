# Modular Arithmetic & GCD { data-unit="2" }

## Greatest Common Divisor (GCD)

**This is extremely important.** Modular inverses, RSA key generation and the Hill cipher all depend on it.

### Definition

The **greatest common divisor (GCD)** of two integers $a$ and $b$ is the largest integer that divides both $a$ and $b$.

**Notation:** $\gcd(a, b)$

### Example

$$\gcd(29, 8)$$

**Finding factors:**

- Factors of 29: 1, 29
- Factors of 8: 1, 2, 4, 8
- Common factors: 1

$$\gcd(29, 8) = 1$$

---

## The Euclidean Algorithm

> **Goal:** Compute $\gcd(a, b)$ **fast** without factoring!

### Why It Works

$$\gcd(a, b) = \gcd(b,\ a \bmod b)$$

If $a = bq + r$, then any number that divides both $a$ and $b$ also divides $r = a - bq$. Going the other way, anything that divides $b$ and $r$ also divides $a = bq + r$. So the pairs $(a, b)$ and $(b, r)$ have exactly the same common divisors, and therefore the same GCD. The numbers shrink every step, so the algorithm always finishes.

### The Algorithm

```mermaid
flowchart TD
    A(["Start: a, b"]) --> B["Divide: a = bq + r"]
    B --> C{r == 0?}
    C -- No --> D["Replace: a ← b, b ← r"]
    D --> B
    C -- Yes --> E(["GCD = b"])
```

**Repeat:**

1. Divide: $a = bq + r$
2. Replace: $(a, b) \to (b, r)$
3. Stop when $r = 0$

**Answer:** The last non-zero remainder is the GCD.

---

### Example: Find gcd(3959, 1177)

$$\begin{aligned} 3959 &= 1177 \times 3 + 428 \\ 1177 &= 428 \times 2 + 321 \\ 428 &= 321 \times 1 + 107 \\ 321 &= 107 \times 3 + 0 \end{aligned}$$

**Last non-zero remainder:** $\boxed{\gcd(3959, 1177) = 107}$

---

### Step-by-Step Process

| Step | Equation | $(a, b)$ |
|------|----------|----------|
| 1 | $29 = 8 \times 3 + 5$ | $(29, 8) \to (8, 5)$ |
| 2 | $8 = 5 \times 1 + 3$ | $(8, 5) \to (5, 3)$ |
| 3 | $5 = 3 \times 1 + 2$ | $(5, 3) \to (3, 2)$ |
| 4 | $3 = 2 \times 1 + 1$ | $(3, 2) \to (2, 1)$ |
| 5 | $2 = 1 \times 2 + 0$ | $(2, 1) \to (1, 0)$ |

$$\gcd(29, 8) = 1$$

---

## Modular Arithmetic

> **Idea:** You only care about the **remainder** after dividing by something.

### Definition

Let $a, b, n$ be integers with $n > 0$. We say:

$$a \equiv b \pmod{n}$$

if $n$ divides $(a - b)$.

**In other words:** $a$ and $b$ have the **same remainder** when divided by $n$.

---

### Examples

**Is $17 \equiv 5 \pmod{6}$?**

$$\begin{aligned} 17 - 5 &= 12 \\ 12 \div 6 &= 2 \quad \text{(exactly)} \end{aligned}$$

Since 6 divides 12, **yes**: $17 \equiv 5 \pmod{6}$ ✓

---

**Is $23 \equiv 7 \pmod{8}$?**

$$\begin{aligned} 23 - 7 &= 16 \\ 16 \div 8 &= 2 \quad \text{(exactly)} \end{aligned}$$

**Yes**: $23 \equiv 7 \pmod{8}$ ✓

---

### Computing a mod n

Find the **remainder** when $a$ is divided by $n$.

**Examples:**

- $17 \bmod 5 = 2$ (since $17 = 5 \times 3 + 2$)
- $100 \bmod 7 = 2$ (since $100 = 7 \times 14 + 2$)
- $-3 \bmod 5 = 2$ (since $-3 = 5 \times (-1) + 2$)

---

## Modular Addition

$$(a + b) \bmod n = ((a \bmod n) + (b \bmod n)) \bmod n$$

### Example

Compute $(17 + 23) \bmod 8$:

**Method 1:** Direct

$$\begin{aligned} 17 + 23 &= 40 \\ 40 \bmod 8 &= 0 \end{aligned}$$

**Method 2:** Reduce first

$$\begin{aligned} 17 \bmod 8 &= 1 \\ 23 \bmod 8 &= 7 \\ (1 + 7) \bmod 8 &= 8 \bmod 8 = 0 \end{aligned}$$

---

## Modular Multiplication

$$(a \times b) \bmod n = ((a \bmod n) \times (b \bmod n)) \bmod n$$

### Example

Compute $(17 \times 23) \bmod 8$:

**Method 1:** Direct

$$\begin{aligned} 17 \times 23 &= 391 \\ 391 \bmod 8 &= 7 \end{aligned}$$

**Method 2:** Reduce first

$$\begin{aligned} 17 \bmod 8 &= 1 \\ 23 \bmod 8 &= 7 \\ (1 \times 7) \bmod 8 &= 7 \end{aligned}$$

---

## Modular Exponentiation

To compute $a^n \bmod m$ efficiently:

### Fast Exponentiation (Square and Multiply)

**Idea:** Break down the exponent using binary representation.

$$a^{13} = a^8 \times a^4 \times a^1$$

(because $13 = 8 + 4 + 1$ in binary: $1101_2$)

### Example: Compute 7¹³ mod 11

**Binary:** $13 = 1101_2$

| Power | Calculation | Result mod 11 |
|-------|-------------|---------------|
| $7^1$ | $7$ | $7$ |
| $7^2$ | $7^2 = 49$ | $5$ |
| $7^4$ | $5^2 = 25$ | $3$ |
| $7^8$ | $3^2 = 9$ | $9$ |

$$7^{13} = 7^8 \times 7^4 \times 7^1 \equiv 9 \times 3 \times 7 \equiv 189 \equiv 2 \pmod{11}$$

Reduce mod $m$ after **every** squaring and multiplication. That keeps every intermediate number smaller than $m^2$, which is what makes RSA-sized exponents possible: a 2048-bit exponent needs only about 2048 squarings, not $2^{2048}$ multiplications.

### Try It: Square and Multiply { #try-powmod }

<div class="pad" data-tool="powmod"></div>

---

## Modular Inverse

### Definition

The **modular inverse** of $a$ modulo $n$ is a number $a^{-1}$ such that:

$$a \times a^{-1} \equiv 1 \pmod{n}$$

### When Does It Exist?

$a^{-1} \bmod n$ exists **if and only if** $\gcd(a, n) = 1$

(i.e., $a$ and $n$ are **coprime**)

### Example

Find $7^{-1} \bmod 11$:

We need: $7x \equiv 1 \pmod{11}$

**Testing:**

- $7 \times 1 = 7 \not\equiv 1$
- $7 \times 2 = 14 \equiv 3 \not\equiv 1$
- $7 \times 3 = 21 \equiv 10 \not\equiv 1$
- $7 \times 4 = 28 \equiv 6 \not\equiv 1$
- $7 \times 5 = 35 \equiv 2 \not\equiv 1$
- $7 \times 6 = 42 \equiv 9 \not\equiv 1$
- $7 \times 7 = 49 \equiv 5 \not\equiv 1$
- $7 \times 8 = 56 \equiv 1$ ✓

$$7^{-1} \equiv 8 \pmod{11}$$

---

Trying every value works for small $n$, but RSA moduli have hundreds of digits. For those we need the extended Euclidean algorithm.

---

## Extended Euclidean Algorithm

Finds integers $x$ and $y$ such that:

$$ax + by = \gcd(a, b)$$

This is used to compute **modular inverses** efficiently: if $\gcd(a, n) = 1$, then

$$ax + ny = 1 \quad\Longrightarrow\quad ax \equiv 1 \pmod{n} \quad\Longrightarrow\quad a^{-1} \equiv x \pmod{n}$$

### Method 1: Back-Substitution

Example: find $17^{-1} \bmod 3120$ (this is exactly the $d$ in the [RSA example](rsa.md#step-5-compute-private-exponent-d)).

**Step 1:** Run the ordinary Euclidean algorithm.

$$\begin{aligned} 3120 &= 17 \times 183 + 9 \\ 17 &= 9 \times 1 + 8 \\ 9 &= 8 \times 1 + 1 \end{aligned}$$

**Step 2:** Rewrite each line as "remainder = ...", starting from the line that gives 1, and substitute upward.

$$\begin{aligned} 1 &= 9 - 8 \\ &= 9 - (17 - 9) = 2 \times 9 - 17 \\ &= 2 \times (3120 - 17 \times 183) - 17 \\ &= 2 \times 3120 - 367 \times 17 \end{aligned}$$

**Step 3:** Read off the coefficient of 17 and make it positive.

$$17^{-1} \equiv -367 \equiv 3120 - 367 = 2753 \pmod{3120}$$

**Check:** $17 \times 2753 = 46801 = 15 \times 3120 + 1$ ✓

### Method 2: The Table

Same calculation, organised so you never have to back-substitute. Start with rows for $3120$ and $17$, then each new row is

$$\text{row}_{i+1} = \text{row}_{i-1} - q_i \times \text{row}_i$$

applied to the $r$, $s$ and $t$ columns, where $q_i = \lfloor r_{i-1} / r_i \rfloor$. Every row keeps the invariant $r = 3120\,s + 17\,t$.

| $r$ | $q$ | $s$ | $t$ |
|----:|----:|----:|----:|
| 3120 | | 1 | 0 |
| 17 | 183 | 0 | 1 |
| 9 | 1 | 1 | −183 |
| 8 | 1 | −1 | 184 |
| 1 | | 2 | −367 |

When $r$ reaches 1, the $t$ in that row is the inverse: $-367 \equiv 2753 \pmod{3120}$.

### Try It: Extended Euclid { #try-egcd }

<div class="pad" data-tool="egcd"></div>

---

## Euler's Totient and Fermat's Little Theorem

These two results are what make RSA decryption work, so they're worth knowing on their own.

### Euler's Totient φ(n)

$\phi(n)$ counts the integers from 1 to $n$ that are coprime to $n$.

- If $p$ is prime: $\phi(p) = p - 1$
- If $n = pq$ for distinct primes: $\phi(n) = (p-1)(q-1)$

**Example:** $\phi(10) = 4$ (the numbers 1, 3, 7, 9), and indeed $(2-1)(5-1) = 4$.

### Fermat's Little Theorem

If $p$ is prime and $\gcd(a, p) = 1$:

$$a^{p-1} \equiv 1 \pmod{p}$$

### Euler's Theorem (the generalisation)

If $\gcd(a, n) = 1$:

$$a^{\phi(n)} \equiv 1 \pmod{n}$$

**Use it to shrink exponents.** Since $a^{\phi(n)} \equiv 1$, you can reduce the exponent mod $\phi(n)$. For example, $3^{100} \bmod 7$: here $\phi(7) = 6$ and $100 = 6 \times 16 + 4$, so

$$3^{100} = (3^6)^{16} \times 3^4 \equiv 1^{16} \times 81 \equiv 4 \pmod{7}$$

---

## Applications to Cryptography

### Why Modular Arithmetic Matters

1. **Keeps numbers bounded** (prevents overflow)
2. **Makes operations reversible** (with modular inverse)
3. **Foundation of RSA** (encryption/decryption uses mod $n$)
4. **Diffie-Hellman** key exchange
5. **Digital signatures**

---

## Key Takeaways

1. **Euclidean algorithm** computes GCD fast
2. **Modular arithmetic** = clock arithmetic (wrap around)
3. **Modular inverse** exists only when $\gcd(a, n) = 1$
4. **Fast exponentiation** uses binary representation
5. **Extended Euclid** finds modular inverses, including RSA's $d$
6. All modern crypto uses **modular arithmetic**

---

## Check Yourself

??? question "Find $\gcd(252, 198)$ with the Euclidean algorithm"

    $$\begin{aligned} 252 &= 198 \times 1 + 54 \\ 198 &= 54 \times 3 + 36 \\ 54 &= 36 \times 1 + 18 \\ 36 &= 18 \times 2 + 0 \end{aligned}$$

    The last non-zero remainder is $\gcd(252, 198) = 18$.

??? question "Find $11^{-1} \bmod 26$"

    $$\begin{aligned} 26 &= 11 \times 2 + 4 \\ 11 &= 4 \times 2 + 3 \\ 4 &= 3 \times 1 + 1 \end{aligned}$$

    Back-substitute: $1 = 4 - 3 = 4 - (11 - 2 \times 4) = 3 \times 4 - 11 = 3(26 - 2 \times 11) - 11 = 3 \times 26 - 7 \times 11$.

    So $11^{-1} \equiv -7 \equiv 19 \pmod{26}$. Check: $11 \times 19 = 209 = 8 \times 26 + 1$ ✓

??? question "Does $13^{-1} \bmod 26$ exist?"

    No. $\gcd(13, 26) = 13 \neq 1$. This is why a Hill cipher key with determinant 13 can't be decrypted.

??? question "Compute $5^{-1} \bmod 26$ and use it to solve $5x \equiv 7 \pmod{26}$"

    $5 \times 21 = 105 = 4 \times 26 + 1$, so $5^{-1} \equiv 21$.

    Multiply both sides by 21: $x \equiv 7 \times 21 = 147 \equiv 147 - 130 = 17 \pmod{26}$. Check: $5 \times 17 = 85 = 3 \times 26 + 7$ ✓