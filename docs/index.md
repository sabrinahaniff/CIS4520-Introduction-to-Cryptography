---
title: Introduction to Cryptography
hide:
  - navigation
  - toc
---

<div class="home" markdown>

<header class="hero" markdown>

<p class="hero-course">CIS*4520 at the University of Guelph</p>

# Introduction to Cryptography { .hero-title }

<p class="hero-lede">Study notes by Sabrina Haniff. Eight units with worked examples, calculators for checking your own working, practice questions with answers, and a one-page exam sheet.</p>

<div class="hero-strip" data-tool="caesar-hero" data-text="Introduction to Cryptography">
<p class="hero-cipher">LQWUR GXFWL RQWRF UBSWR JUDSK B</p>
</div>

</header>

<section class="home-units" markdown>

## The Units

Read them in order: each unit builds on the ones before it, and says at the top what to read first.

<div class="units" markdown>

1.  [Matrix Algebra](matrix-algebra.md)

    Matrix multiplication, determinants, and inverses mod 26 for the Hill cipher.

2.  [Modular Arithmetic & GCD](modular-arithmetic.md)

    Euclid and extended Euclid, modular inverses, square-and-multiply, Fermat and Euler.

3.  [Classical Ciphers](classical-ciphers.md)

    Caesar, Vigenère, substitution, one-time pad, rail fence, Playfair and Hill, and how each one breaks.

4.  [AES & Block Cipher Modes](aes.md)

    The four round operations, GF(2⁸) arithmetic, ECB, CBC, CTR, GCM and padding.

5.  [RSA Encryption](rsa.md)

    Key generation, why decryption works, primality testing, OAEP and the classic attacks.

6.  [Diffie-Hellman & Key Exchange](diffie-hellman.md)

    DH and ElGamal, man-in-the-middle, forward secrecy, HKDF and the TLS 1.3 handshake.

7.  [Hash Functions](hash-functions.md)

    The three security properties, birthday attacks, SHA-2 and SHA-3, HMAC and password hashing.

8.  [Digital Signatures](signatures.md)

    RSA signatures, DSA and ECDSA, the nonce-reuse attack, PSS and certificate chains.

</div>

</section>

<section class="home-aside" markdown>

<div markdown>

## Check Your Working

Each calculator shows every intermediate step, so you can find exactly where your hand working went wrong.

- [Extended Euclid and modular inverses](modular-arithmetic.md#try-egcd)
- [Square and multiply](modular-arithmetic.md#try-powmod)
- [2×2 matrix inverse mod 26](matrix-algebra.md#try-matinv)
- [Caesar, Vigenère and rail fence](classical-ciphers.md#try-classical)
- [Toy RSA](rsa.md#try-rsa)
- [Toy Diffie-Hellman](diffie-hellman.md#try-dh)
- [SHA-256 avalanche](hash-functions.md#try-avalanche)

</div>

<div markdown>

## Before an Exam

- Every unit ends with **Check Yourself** questions. Try each one on paper before you open the answer.
- The [exam sheet](exam-sheet.md) has every formula from the course on one page, and prints cleanly.
- Press <kbd>/</kbd> to search all the notes.

## Found a Mistake?

These notes are open source. Open an issue or a pull request on [GitHub](https://github.com/sabrinahaniff/CIS4520-Introduction-to-Cryptography), or use the edit button at the top of any page.

</div>

</section>

</div>
