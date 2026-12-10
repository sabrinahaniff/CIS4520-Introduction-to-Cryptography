/*
 * Scratch pads: small calculators embedded in the notes.
 * Each one mounts into <div class="pad" data-tool="NAME"></div>.
 * Everything runs in the browser; numbers use BigInt so nothing overflows.
 */
(function () {
  "use strict";

  /* ---------- helpers ---------- */

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  var uid = 0;
  function field(label, value, opts) {
    opts = opts || {};
    var id = "pad-f" + ++uid;
    var input = el("input", {
      id: id,
      type: "text",
      value: value,
      autocomplete: "off",
      spellcheck: "false",
      inputmode: opts.text ? "text" : "numeric",
      class: opts.wide ? "pad-input pad-input--wide" : "pad-input"
    });
    var wrap = el("div", { class: "pad-field" + (opts.wide ? " pad-field--wide" : "") }, [
      el("label", { for: id, text: label }),
      input
    ]);
    return { wrap: wrap, input: input };
  }

  function parseBig(raw, name) {
    var s = String(raw).replace(/[\s,_]/g, "");
    if (!/^-?\d+$/.test(s)) throw new Error("Enter a whole number for " + name + ".");
    return BigInt(s);
  }

  function mod(a, m) {
    var r = a % m;
    return r < 0n ? r + m : r;
  }

  function gcd(a, b) {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  function egcd(a, b) {
    var r0 = a, r1 = b, s0 = 1n, s1 = 0n, t0 = 0n, t1 = 1n;
    while (r1 !== 0n) {
      var q = r0 / r1;
      var tmp = r0 - q * r1; r0 = r1; r1 = tmp;
      tmp = s0 - q * s1; s0 = s1; s1 = tmp;
      tmp = t0 - q * t1; t0 = t1; t1 = tmp;
    }
    return { g: r0, s: s0, t: t0 };
  }

  // egcd(a, m) gives s*a + t*m = g, so s is the inverse of a when g = 1
  function inverse(a, m) {
    var r = egcd(mod(a, m), m);
    if (r.g !== 1n) return null;
    return mod(r.s, m);
  }

  function powmod(b, e, m) {
    if (m === 1n) return 0n;
    var result = 1n;
    b = mod(b, m);
    while (e > 0n) {
      if (e & 1n) result = (result * b) % m;
      b = (b * b) % m;
      e >>= 1n;
    }
    return result;
  }

  // Deterministic Miller-Rabin for n < 3.3e24, plenty for a teaching tool
  function isPrime(n) {
    if (n < 2n) return false;
    var small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
    for (var i = 0; i < small.length; i++) {
      if (n === small[i]) return true;
      if (n % small[i] === 0n) return false;
    }
    var d = n - 1n, r = 0;
    while ((d & 1n) === 0n) { d >>= 1n; r++; }
    outer: for (var j = 0; j < small.length; j++) {
      var x = powmod(small[j], d, n);
      if (x === 1n || x === n - 1n) continue;
      for (var k = 1; k < r; k++) {
        x = (x * x) % n;
        if (x === n - 1n) continue outer;
      }
      return false;
    }
    return true;
  }

  function table(head, rows, opts) {
    opts = opts || {};
    var thead = el("thead", null, [el("tr", null, head.map(function (h) { return el("th", { scope: "col", html: h }); }))]);
    var tbody = el("tbody", null, rows.map(function (r) {
      var tr = el("tr", r.cls ? { class: r.cls } : null);
      (r.cells || r).forEach(function (c) { tr.appendChild(el("td", { html: String(c) })); });
      return tr;
    }));
    return el("div", { class: "pad-scroll" }, [el("table", { class: "pad-table" + (opts.cls ? " " + opts.cls : "") }, [thead, tbody])]);
  }

  function line(html, cls) {
    return el("p", { class: "pad-line" + (cls ? " " + cls : ""), html: html });
  }

  function errorLine(msg) {
    return el("p", { class: "pad-error", role: "status", text: msg });
  }

  // Build a pad: title row, fields, live output
  function shell(root, title, note, fields, render) {
    root.innerHTML = "";
    root.appendChild(el("div", { class: "pad-head" }, [
      el("span", { class: "pad-title", text: title }),
      note ? el("span", { class: "pad-note", text: note }) : null
    ]));
    var form = el("div", { class: "pad-fields" });
    fields.forEach(function (f) { form.appendChild(f.wrap || f); });
    root.appendChild(form);
    var out = el("div", { class: "pad-out", "aria-live": "polite" });
    root.appendChild(out);
    function update() {
      out.innerHTML = "";
      try {
        render(out);
      } catch (err) {
        out.appendChild(errorLine(err.message));
      }
    }
    root.addEventListener("input", update);
    root.addEventListener("change", update);
    update();
    return update;
  }

  function sub(n) { return "<sub>" + n + "</sub>"; }
  function sup(n) { return "<sup>" + n + "</sup>"; }
  function neg(x) { return x < 0n ? "−" + (-x) : String(x); }

  /* ---------- extended Euclid ---------- */

  function toolEgcd(root) {
    var fa = field("a", "17"), fn = field("n", "3120");
    shell(root, "Extended Euclid", "Finds gcd(a, n) and a⁻¹ mod n", [fa, fn], function (out) {
      var a = parseBig(fa.input.value, "a"), n = parseBig(fn.input.value, "n");
      if (n < 2n) throw new Error("n must be at least 2.");
      if (a < 1n) throw new Error("a must be positive.");
      var rows = [], r0 = n, r1 = a, s0 = 1n, s1 = 0n, t0 = 0n, t1 = 1n;
      rows.push([r0, "", s0, t0]);
      rows.push([r1, "", s1, t1]);
      var guard = 0;
      while (r1 !== 0n && guard++ < 400) {
        var q = r0 / r1;
        rows[rows.length - 1][1] = q;
        var r2 = r0 - q * r1, s2 = s0 - q * s1, t2 = t0 - q * t1;
        r0 = r1; r1 = r2; s0 = s1; s1 = s2; t0 = t1; t1 = t2;
        if (r1 !== 0n) rows.push([r1, "", s1, t1]);
      }
      var g = r0, s = s0, t = t0;
      out.appendChild(table(["r", "q", "s", "t"], rows.map(function (r) {
        return { cells: [r[0], r[1], neg(r[2]), neg(r[3])], cls: r[0] === g ? "pad-hit" : "" };
      }), { cls: "pad-table--num" }));
      out.appendChild(line("Each row satisfies r = " + n + "·s + " + a + "·t. The last non-zero r is the gcd."));
      out.appendChild(line(neg(s) + " × " + n + " + " + neg(t) + " × " + a + " = " + g));
      if (g === 1n) {
        var inv = mod(t, n);
        out.appendChild(line("gcd(" + a + ", " + n + ") = 1, so " + a + sup("−1") + " ≡ " + neg(t) + " ≡ <strong>" + inv + "</strong> (mod " + n + ")", "pad-result"));
      } else {
        out.appendChild(line("gcd(" + a + ", " + n + ") = <strong>" + g + "</strong>. That isn't 1, so " + a + " has no inverse mod " + n + ".", "pad-result"));
      }
    });
  }

  /* ---------- square and multiply ---------- */

  function toolPowmod(root) {
    var fa = field("base a", "7"), fe = field("exponent e", "13"), fm = field("modulus m", "11");
    shell(root, "Square and multiply", "Computes aᵉ mod m one bit at a time", [fa, fe, fm], function (out) {
      var a = parseBig(fa.input.value, "a"), e = parseBig(fe.input.value, "e"), m = parseBig(fm.input.value, "m");
      if (m < 2n) throw new Error("m must be at least 2.");
      if (e < 0n) throw new Error("Use a non-negative exponent.");
      var bits = e.toString(2);
      if (bits.length > 512) throw new Error("That exponent is too long to show step by step. Try one under 512 bits.");
      out.appendChild(line("e = " + e + " = " + bits + sub("2")));
      var rows = [], sq = mod(a, m), acc = 1n, used = [];
      for (var i = 0; i < bits.length; i++) {
        var bit = bits[bits.length - 1 - i];
        var p2 = (1n << BigInt(i));
        if (bit === "1") { acc = (acc * sq) % m; used.push(p2); }
        rows.push({ cells: [bit, a + sup(p2), sq, bit === "1" ? acc : "—"], cls: bit === "1" ? "pad-hit" : "" });
        sq = (sq * sq) % m;
      }
      out.appendChild(table(["bit", "power", "value mod " + m, "running product"], rows, { cls: "pad-table--num" }));
      var expr = used.length ? used.map(function (p) { return a + sup(p); }).join(" × ") : "1";
      out.appendChild(line(a + sup(e) + " = " + expr + " ≡ <strong>" + acc + "</strong> (mod " + m + ")", "pad-result"));
    });
  }

  /* ---------- 2x2 matrix inverse mod m ---------- */

  function toolMatinv(root) {
    var fa = field("a", "3"), fb = field("b", "3"), fc = field("c", "2"), fd = field("d", "5"), fm = field("mod", "26");
    var grid = el("div", { class: "pad-matrix", role: "group", "aria-label": "Key matrix K" }, [
      el("span", { class: "pad-matrix-label", text: "K =" }),
      el("div", { class: "pad-matrix-cells" }, [fa.wrap, fb.wrap, fc.wrap, fd.wrap])
    ]);
    shell(root, "2×2 inverse mod m", "For Hill cipher keys", [grid, fm], function (out) {
      var a = parseBig(fa.input.value, "a"), b = parseBig(fb.input.value, "b"),
        c = parseBig(fc.input.value, "c"), d = parseBig(fd.input.value, "d"), m = parseBig(fm.input.value, "the modulus");
      if (m < 2n) throw new Error("The modulus must be at least 2.");
      var det = a * d - b * c, dm = mod(det, m), g = gcd(dm, m);
      out.appendChild(line("det K = (" + a + ")(" + d + ") − (" + b + ")(" + c + ") = " + neg(det) + " ≡ " + dm + " (mod " + m + ")"));
      if (g !== 1n) {
        var hint = m === 26n ? " For mod 26 the determinant must be odd and not 13." : "";
        out.appendChild(line("gcd(" + dm + ", " + m + ") = " + g + ", so K has <strong>no inverse</strong> mod " + m + "." + hint, "pad-result"));
        return;
      }
      var di = inverse(dm, m);
      out.appendChild(line("gcd(" + dm + ", " + m + ") = 1, and " + dm + sup("−1") + " ≡ " + di + " (mod " + m + ")"));
      var adj = [mod(d, m), mod(-b, m), mod(-c, m), mod(a, m)];
      var inv = adj.map(function (x) { return (x * di) % m; });
      out.appendChild(el("div", { class: "pad-matrices" }, [
        matrixBlock("adj K", adj), matrixBlock("K⁻¹ = " + di + " · adj K", inv, true)
      ]));
      var chk = [mod(a * inv[0] + b * inv[2], m), mod(a * inv[1] + b * inv[3], m), mod(c * inv[0] + d * inv[2], m), mod(c * inv[1] + d * inv[3], m)];
      var ok = chk[0] === 1n && chk[1] === 0n && chk[2] === 0n && chk[3] === 1n;
      out.appendChild(line("Check: K·K⁻¹ ≡ [" + chk[0] + " " + chk[1] + "; " + chk[2] + " " + chk[3] + "] (mod " + m + ")" + (ok ? " ✓" : ""), "pad-result"));
    });
  }

  function matrixBlock(label, v, strong) {
    return el("div", { class: "pad-mblock" + (strong ? " pad-mblock--strong" : "") }, [
      el("span", { class: "pad-mblock-label", text: label }),
      el("span", { class: "pad-mblock-grid" }, v.map(function (x) { return el("span", { text: String(x) }); }))
    ]);
  }

  /* ---------- classical ciphers ---------- */

  var A = 65;
  function shiftChar(ch, k) {
    var code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCharCode(((code - A + k) % 26 + 26) % 26 + A);
    return ch;
  }
  function caesar(text, k, dir) {
    return text.toUpperCase().split("").map(function (ch) { return shiftChar(ch, dir * k); }).join("");
  }
  function vigenere(text, key, dir) {
    var ks = key.toUpperCase().replace(/[^A-Z]/g, "");
    if (!ks) throw new Error("The Vigenère key needs at least one letter.");
    var i = 0;
    return text.toUpperCase().split("").map(function (ch) {
      if (!/[A-Z]/.test(ch)) return ch;
      var k = ks.charCodeAt(i++ % ks.length) - A;
      return shiftChar(ch, dir * k);
    }).join("");
  }
  function railPattern(len, rails) {
    var rows = [], r = 0, step = 1;
    for (var i = 0; i < len; i++) {
      rows.push(r);
      if (rails > 1) {
        if (r === 0) step = 1; else if (r === rails - 1) step = -1;
        r += step;
      }
    }
    return rows;
  }
  function railEncrypt(text, rails) {
    var s = text.toUpperCase().replace(/[^A-Z]/g, ""), pat = railPattern(s.length, rails), out = "";
    for (var r = 0; r < rails; r++) for (var i = 0; i < s.length; i++) if (pat[i] === r) out += s[i];
    return out;
  }
  function railDecrypt(text, rails) {
    var s = text.toUpperCase().replace(/[^A-Z]/g, ""), pat = railPattern(s.length, rails), res = new Array(s.length), j = 0;
    for (var r = 0; r < rails; r++) for (var i = 0; i < s.length; i++) if (pat[i] === r) res[i] = s[j++];
    return res.join("");
  }
  function railDrawing(text, rails) {
    var s = text.toUpperCase().replace(/[^A-Z]/g, ""), pat = railPattern(s.length, rails), lines = [];
    for (var r = 0; r < rails; r++) {
      var row = [];
      for (var i = 0; i < s.length; i++) row.push(pat[i] === r ? s[i] : "·");
      lines.push(row.join(" "));
    }
    return lines.join("\n");
  }

  function segmented(label, groupName, options, current) {
    var group = el("div", { class: "pad-seg", role: "radiogroup", "aria-label": label });
    options.forEach(function (o) {
      var id = "pad-s" + ++uid;
      var input = el("input", { type: "radio", name: groupName, id: id, value: o.value });
      if (o.value === current) input.checked = true;
      group.appendChild(input);
      group.appendChild(el("label", { for: id, text: o.label }));
    });
    return group;
  }

  function toolClassical(root) {
    var gid = ++uid;
    var cipher = segmented("Cipher", "pad-" + gid + "-cipher", [
      { value: "caesar", label: "Caesar" }, { value: "vigenere", label: "Vigenère" }, { value: "rail", label: "Rail fence" }
    ], "caesar");
    var mode = segmented("Direction", "pad-" + gid + "-mode", [{ value: "enc", label: "Encrypt" }, { value: "dec", label: "Decrypt" }], "enc");
    var fkey = field("key", "3", { text: true });
    var ftext = field("text", "HELLO WORLD", { text: true, wide: true });
    var brute = el("input", { type: "checkbox", id: "pad-b" + gid });
    var bruteWrap = el("div", { class: "pad-check" }, [brute, el("label", { for: "pad-b" + gid, text: "Show all 26 shifts" })]);
    var lastCipher = "caesar";

    shell(root, "Cipher playground", null, [
      el("div", { class: "pad-row" }, [cipher, mode]), fkey, ftext, bruteWrap
    ], function (out) {
      var c = cipher.querySelector("input:checked").value, dir = mode.querySelector("input:checked").value === "enc" ? 1 : -1;
      if (c !== lastCipher) {
        fkey.input.value = c === "caesar" ? "3" : c === "vigenere" ? "KEY" : "3";
        lastCipher = c;
      }
      fkey.wrap.querySelector("label").textContent = c === "caesar" ? "shift (0–25)" : c === "vigenere" ? "keyword" : "rails";
      fkey.input.setAttribute("inputmode", c === "vigenere" ? "text" : "numeric");
      bruteWrap.hidden = c !== "caesar";
      var text = ftext.input.value;
      if (!text.trim()) throw new Error("Type some text to encrypt or decrypt.");
      var result;
      if (c === "caesar") {
        var k = Number(parseBig(fkey.input.value, "the shift") % 26n);
        result = caesar(text, k, dir);
        out.appendChild(el("pre", { class: "pad-text", text: result }));
        if (brute.checked) {
          var rows = [];
          for (var s = 0; s < 26; s++) rows.push([s, caesar(text, s, -1)]);
          out.appendChild(line("Decrypting the text with every possible shift. One of these is always readable, which is why Caesar has no real security."));
          out.appendChild(table(["shift", "result"], rows, { cls: "pad-table--text" }));
        }
      } else if (c === "vigenere") {
        result = vigenere(text, fkey.input.value, dir);
        out.appendChild(el("pre", { class: "pad-text", text: result }));
        var ks = fkey.input.value.toUpperCase().replace(/[^A-Z]/g, "");
        out.appendChild(line("Shifts: " + ks.split("").map(function (ch) { return ch + "=" + (ch.charCodeAt(0) - A); }).join(", ") + ", repeating."));
      } else {
        var rails = Number(parseBig(fkey.input.value, "the number of rails"));
        if (rails < 2 || rails > 12) throw new Error("Use between 2 and 12 rails.");
        if (dir === 1) {
          result = railEncrypt(text, rails);
          out.appendChild(el("pre", { class: "pad-text pad-text--rails", text: railDrawing(text, rails) }));
          out.appendChild(el("pre", { class: "pad-text", text: result }));
        } else {
          result = railDecrypt(text, rails);
          out.appendChild(el("pre", { class: "pad-text", text: result }));
          out.appendChild(el("pre", { class: "pad-text pad-text--rails", text: railDrawing(result, rails) }));
        }
        out.appendChild(line("Rail fence drops spaces and punctuation."));
      }
    });
  }

  /* ---------- toy RSA ---------- */

  function toolRsa(root) {
    var fp = field("p", "61"), fq = field("q", "53"), fe = field("e", "17"), fm = field("message M", "123");
    shell(root, "Toy RSA", "Use small primes to see every step", [fp, fq, fe, fm], function (out) {
      var p = parseBig(fp.input.value, "p"), q = parseBig(fq.input.value, "q"), e = parseBig(fe.input.value, "e"), M = parseBig(fm.input.value, "M");
      if (p > 10n ** 15n || q > 10n ** 15n) throw new Error("Keep p and q under 10¹⁵ for this demo.");
      if (!isPrime(p)) throw new Error(p + " isn't prime. Pick a prime for p (for example 61).");
      if (!isPrime(q)) throw new Error(q + " isn't prime. Pick a prime for q (for example 53).");
      if (p === q) throw new Error("p and q must be different primes.");
      var n = p * q, phi = (p - 1n) * (q - 1n);
      var rows = [
        ["n = p × q", p + " × " + q, n],
        ["φ(n) = (p−1)(q−1)", (p - 1n) + " × " + (q - 1n), phi]
      ];
      var g = gcd(e, phi);
      if (e <= 1n || e >= phi || g !== 1n) {
        out.appendChild(table(["step", "working", "value"], rows, { cls: "pad-table--steps" }));
        var sug = 3n;
        while (gcd(sug, phi) !== 1n) sug += 2n;
        throw new Error(e <= 1n || e >= phi
          ? "e must be between 1 and φ(n) = " + phi + ". Try e = " + sug + "."
          : "gcd(" + e + ", " + phi + ") = " + g + ", so e has no inverse mod φ(n). Try e = " + sug + ".");
      }
      var d = inverse(e, phi);
      rows.push(["d = e⁻¹ mod φ(n)", "extended Euclid on (" + e + ", " + phi + ")", d]);
      rows.push(["check e × d mod φ(n)", e + " × " + d + " = " + (e * d), mod(e * d, phi)]);
      if (M < 0n || M >= n) {
        out.appendChild(table(["step", "working", "value"], rows, { cls: "pad-table--steps" }));
        throw new Error("M must be between 0 and n − 1 = " + (n - 1n) + ".");
      }
      var C = powmod(M, e, n), back = powmod(C, d, n);
      rows.push(["C = M" + sup("e") + " mod n", M + sup(e) + " mod " + n, C]);
      rows.push(["M = C" + sup("d") + " mod n", C + sup(d) + " mod " + n, back]);
      out.appendChild(table(["step", "working", "value"], rows, { cls: "pad-table--steps" }));
      out.appendChild(line("Public key (n, e) = (" + n + ", " + e + "). Private key (n, d) = (" + n + ", " + d + "). Decryption gives back <strong>" + back + "</strong>" + (back === M ? " ✓" : ""), "pad-result"));
    });
  }

  /* ---------- toy Diffie-Hellman ---------- */

  function toolDh(root) {
    var fp = field("prime p", "23"), fg = field("generator g", "5"), fa = field("Alice's secret a", "6"), fb = field("Bob's secret b", "15");
    shell(root, "Toy Diffie-Hellman", null, [fp, fg, fa, fb], function (out) {
      var p = parseBig(fp.input.value, "p"), g = parseBig(fg.input.value, "g"), a = parseBig(fa.input.value, "a"), b = parseBig(fb.input.value, "b");
      if (p > 10n ** 15n) throw new Error("Keep p under 10¹⁵ for this demo.");
      if (!isPrime(p)) throw new Error(p + " isn't prime. Diffie-Hellman needs a prime modulus (for example 23).");
      if (g <= 1n || g >= p - 1n) throw new Error("Pick g between 2 and p − 2.");
      if (a < 1n || b < 1n || a >= p - 1n || b >= p - 1n) throw new Error("Pick secrets between 1 and p − 2.");
      var A = powmod(g, a, p), B = powmod(g, b, p), KA = powmod(B, a, p), KB = powmod(A, b, p);
      out.appendChild(table(["who", "computes", "value"], [
        ["Alice", "A = g" + sup("a") + " mod p = " + g + sup(a) + " mod " + p, A],
        ["Bob", "B = g" + sup("b") + " mod p = " + g + sup(b) + " mod " + p, B],
        ["Alice", "K = B" + sup("a") + " mod p = " + B + sup(a) + " mod " + p, KA],
        ["Bob", "K = A" + sup("b") + " mod p = " + A + sup(b) + " mod " + p, KB]
      ], { cls: "pad-table--steps" }));
      out.appendChild(line("Eve sees p = " + p + ", g = " + g + ", A = " + A + " and B = " + B + ". The shared key is <strong>" + KA + "</strong>" + (KA === KB ? " on both sides ✓" : ""), "pad-result"));
      if (p <= 1000000n) {
        var order = 1n, x = g;
        while (x !== 1n) { x = (x * g) % p; order++; }
        out.appendChild(line(order === p - 1n
          ? g + " is a primitive root mod " + p + ": its powers hit all " + (p - 1n) + " non-zero values."
          : g + " only has order " + order + " mod " + p + ", so the key can take just " + order + " values. A primitive root would give " + (p - 1n) + "."));
      }
    });
  }

  /* ---------- SHA-256 avalanche ---------- */

  function toolAvalanche(root) {
    var f1 = field("input 1", "Hello", { text: true, wide: true }), f2 = field("input 2", "hello", { text: true, wide: true });
    var hasSubtle = window.crypto && window.crypto.subtle && window.isSecureContext;
    var token = 0;
    shell(root, "SHA-256 avalanche", "Each square is one output bit; filled squares differ", [f1, f2], function (out) {
      if (!hasSubtle) throw new Error("Your browser only allows SHA-256 here on a secure (https) page. Open the published notes site to try it.");
      var my = ++token;
      var enc = new TextEncoder();
      Promise.all([f1.input.value, f2.input.value].map(function (s) {
        return crypto.subtle.digest("SHA-256", enc.encode(s));
      })).then(function (res) {
        if (my !== token) return;
        var h1 = new Uint8Array(res[0]), h2 = new Uint8Array(res[1]);
        var hex = function (h) { return Array.prototype.map.call(h, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); };
        var grid = el("div", { class: "pad-bits", role: "img" }), diff = 0;
        for (var i = 0; i < 32; i++) {
          for (var bit = 7; bit >= 0; bit--) {
            var dbit = ((h1[i] ^ h2[i]) >> bit) & 1;
            diff += dbit;
            grid.appendChild(el("span", { class: dbit ? "on" : "" }));
          }
        }
        grid.setAttribute("aria-label", diff + " of 256 output bits differ");
        out.innerHTML = "";
        out.appendChild(el("pre", { class: "pad-text pad-text--hash", text: "1: " + hex(h1) + "\n2: " + hex(h2) }));
        out.appendChild(grid);
        var inBits = 0, b1 = enc.encode(f1.input.value), b2 = enc.encode(f2.input.value);
        if (b1.length === b2.length) {
          for (var j = 0; j < b1.length; j++) { var x = b1[j] ^ b2[j]; while (x) { inBits += x & 1; x >>= 1; } }
        }
        var inNote = b1.length === b2.length ? "The inputs differ in " + inBits + " bit" + (inBits === 1 ? "" : "s") + "; " : "";
        out.appendChild(line(inNote + "the hashes differ in <strong>" + diff + "</strong> of 256 bits (" + Math.round(diff / 2.56) + "%). Ideal is about half.", "pad-result"));
      });
      out.appendChild(line("Hashing…"));
    });
  }

  /* ---------- home page: Caesar strip ---------- */

  function toolCaesarHero(root) {
    var plain = (root.getAttribute("data-text") || "INTRODUCTION TO CRYPTOGRAPHY").toUpperCase().replace(/[^A-Z]/g, "");
    var id = "pad-h" + ++uid;
    var outEl = el("p", { class: "hero-cipher", "aria-live": "polite" });
    var range = el("input", { type: "range", min: "0", max: "25", value: "3", id: id, class: "hero-range" });
    var readout = el("output", { for: id, class: "hero-shift" });
    root.innerHTML = "";
    root.appendChild(outEl);
    root.appendChild(el("div", { class: "hero-control" }, [
      el("label", { for: id, text: "Caesar shift" }), range, readout
    ]));
    function groups(s) { return s.match(/.{1,5}/g).join(" "); }
    function update() {
      var k = Number(range.value);
      outEl.textContent = groups(caesar(plain, k, 1));
      readout.textContent = String(k);
      root.classList.toggle("is-plain", k === 0);
    }
    range.addEventListener("input", update);
    update();
  }

  var TOOLS = {
    egcd: toolEgcd,
    powmod: toolPowmod,
    matinv: toolMatinv,
    classical: toolClassical,
    rsa: toolRsa,
    dh: toolDh,
    avalanche: toolAvalanche,
    "caesar-hero": toolCaesarHero
  };

  function mountAll() {
    if (typeof BigInt === "undefined") return;
    var nodes = document.querySelectorAll("[data-tool]");
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.dataset.mounted) return;
      var fn = TOOLS[node.getAttribute("data-tool")];
      if (!fn) return;
      node.dataset.mounted = "1";
      fn(node);
    });
  }

  if (typeof document$ !== "undefined") document$.subscribe(mountAll);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll);
  else mountAll();
})();
