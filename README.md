# CIS*4520: Introduction to Cryptography

Free, open-source study notes for CIS*4520 at the University of Guelph, by Sabrina Haniff.

**Read them here: https://sabrinahaniff.github.io/CIS4520-Introduction-to-Cryptography/**

## What's inside

| Unit | Topic | Calculator |
|-----:|-------|------------|
| 1 | Matrix algebra and the Hill cipher | 2×2 inverse mod 26 |
| 2 | Modular arithmetic, GCD, Fermat and Euler | Extended Euclid, square and multiply |
| 3 | Classical ciphers | Caesar, Vigenère and rail fence |
| 4 | AES and block cipher modes | |
| 5 | RSA | Toy RSA |
| 6 | Diffie-Hellman, ElGamal and TLS | Toy Diffie-Hellman |
| 7 | Hash functions, HMAC and password hashing | SHA-256 avalanche |
| 8 | Digital signatures and PKI | |

Every unit has worked examples and ends with **Check Yourself** questions with hidden answers. There's also a one-page [exam sheet](https://sabrinahaniff.github.io/CIS4520-Introduction-to-Cryptography/exam-sheet/) with every formula.

## Run it locally

```bash
pip install -r requirements.txt
mkdocs serve
```

Then open http://127.0.0.1:8000. Pushing to `main` rebuilds and publishes the site through GitHub Actions.

## Where things live

```
docs/                    the notes (Markdown), one file per unit
docs/index.md            home page
docs/exam-sheet.md       one-page formula sheet
docs/javascripts/tools.js   the calculators, mounted with <div class="pad" data-tool="...">
docs/stylesheets/extra.css  the site's look
overrides/main.html      loads the fonts
mkdocs.yml               site settings and navigation
```

## Contributing

Found a mistake? Open an issue or a pull request, or use the edit button at the top of any page.
