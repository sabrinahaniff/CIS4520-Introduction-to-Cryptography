window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true,
    processEnvironments: true
  },
  options: {
    ignoreHtmlClass: ".*|",
    processHtmlClass: "arithmatex"
  },
  chtml: {
    scale: 1.02
  },
  startup: {
    pageReady: function () {
      return MathJax.startup.defaultPageReady().then(markWideMath);
    }
  }
};

// Inline formulas can't wrap. On a narrow screen, give any that are wider than their
// paragraph a line of their own that scrolls sideways, instead of widening the page.
function markWideMath() {
  document.querySelectorAll("span.arithmatex").forEach(function (span) {
    span.classList.remove("arithmatex--wide");
    var box = span.parentElement;
    if (box && span.getBoundingClientRect().width > box.clientWidth) {
      span.classList.add("arithmatex--wide");
    }
  });
}

var wideMathTimer;
window.addEventListener("resize", function () {
  clearTimeout(wideMathTimer);
  wideMathTimer = setTimeout(markWideMath, 150);
});

// Re-typeset when Material swaps page content (instant navigation, if it's ever turned on)
if (typeof document$ !== "undefined") {
  document$.subscribe(function () {
    if (window.MathJax && MathJax.typesetPromise && MathJax.startup && MathJax.startup.output) {
      MathJax.startup.output.clearCache();
      MathJax.typesetClear();
      MathJax.texReset();
      MathJax.typesetPromise().then(markWideMath);
    }
  });
}
