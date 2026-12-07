// KAM-Q help chat box. DRAFT, not on the website.
// Add to a page as a deferred script from assets/kamq-help-chat.js
// Keeps nothing: no cookies, no storage, no history sent. Each question stands alone.
// No form element, so site tag managers do not see it as a form submission.
(function () {
  var ENDPOINT = window.KAMQ_HELP_ENDPOINT || "https://kamq-help.wild-cherry-36fc.workers.dev/ask";
  var BUSY = "The assistant is unavailable right now. Please email support@kam-q.com.";

  var css = ".kqh-btn{position:fixed;right:16px;bottom:16px;z-index:20;border:0;border-radius:999px;padding:13px 20px;font:600 15px inherit;font-family:inherit;background:var(--blue,#1F6FEB);color:var(--on-blue,#fff);box-shadow:0 6px 20px rgba(0,0,0,.2);cursor:pointer}" +
    ".kqh{position:fixed;right:16px;bottom:16px;z-index:21;width:min(380px,calc(100vw - 32px));height:min(540px,calc(100vh - 32px));height:min(540px,calc(100dvh - 32px));display:flex;flex-direction:column;background:var(--card,#fff);color:var(--text,#1A1D21);border:1px solid var(--line,#E3E1DA);border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.25);overflow:hidden;font-size:15px;line-height:1.5}" +
    ".kqh[hidden],.kqh-btn[hidden]{display:none}" +
    ".kqh-head{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid var(--line,#E3E1DA);font-weight:700}" +
    ".kqh-x{border:0;background:none;color:inherit;font-size:24px;line-height:1;cursor:pointer;padding:0 4px}" +
    ".kqh-log{flex:1;overflow-y:auto;padding:14px}" +
    ".kqh-m{white-space:pre-wrap;overflow-wrap:break-word;margin:0 0 10px;padding:10px 12px;border-radius:10px;background:var(--soft,#E8F1FD)}" +
    ".kqh-u{margin-left:36px;background:var(--blue,#1F6FEB);color:var(--on-blue,#fff)}" +
    ".kqh-note{padding:0 14px 8px;font-size:12.5px;color:var(--muted,#5B6168)}" +
    ".kqh-row{display:flex;gap:8px;padding:0 14px 14px}" +
    ".kqh-in{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px;border:1px solid var(--line,#E3E1DA);border-radius:9px;background:var(--bg,#fff);color:inherit}" +
    ".kqh-send{border:0;border-radius:9px;padding:0 16px;font:inherit;font-weight:600;background:var(--blue,#1F6FEB);color:var(--on-blue,#fff);cursor:pointer}" +
    ".kqh-send:disabled{opacity:.5}" +
    ".kqh-btn.kqh-tuck{visibility:hidden}" +
    "@media (max-width:760px){.kqh-btn{right:12px;bottom:12px;padding:10px 15px;font-size:14px}}";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var style = el("style", "", css);
  var open = el("button", "kqh-btn", window.matchMedia && matchMedia("(max-width:760px)").matches ? "Ask" : "Ask a question");
  open.type = "button";
  var box = el("div", "kqh");
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "KAM-Q help assistant");

  var head = el("div", "kqh-head", "KAM-Q help");
  var close = el("button", "kqh-x", "×");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  head.appendChild(close);

  var log = el("div", "kqh-log");
  log.setAttribute("aria-live", "polite");
  log.appendChild(el("p", "kqh-m", "Hi. Ask me about installing, features, pricing or troubleshooting."));

  var note = el("div", "kqh-note", "Automated answers from an AI service, which may be wrong. Don’t enter passwords, license keys, payment details or email content. ");
  var priv = el("a", "", "Privacy");
  priv.href = "/privacy.html#help-assistant";
  var mail = el("a", "", "Email support");
  mail.href = "mailto:support@kam-q.com";
  note.appendChild(priv);
  note.appendChild(document.createTextNode(" · "));
  note.appendChild(mail);

  var row = el("div", "kqh-row");
  var input = el("input", "kqh-in");
  input.type = "text";
  input.maxLength = 500;
  input.placeholder = "Your question";
  input.setAttribute("aria-label", "Your question");
  var send = el("button", "kqh-send", "Send");
  send.type = "button";
  row.appendChild(input);
  row.appendChild(send);

  [head, log, note, row].forEach(function (n) { box.appendChild(n); });

  function say(text, mine) {
    var m = el("p", mine ? "kqh-m kqh-u" : "kqh-m", text);
    log.appendChild(m);
    log.scrollTop = mine ? log.scrollHeight : m.offsetTop - log.offsetTop - 14;
    return m;
  }

  function ask() {
    var q = input.value.trim();
    if (!q || send.disabled) return;
    input.value = "";
    say(q, true);
    send.disabled = true;
    var wait = say("Thinking…");
    fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: q }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { wait.textContent = d.answer || d.error || BUSY; })
      .catch(function () { wait.textContent = BUSY; })
      .then(function () { send.disabled = false; });
  }

  function show(on) {
    box.hidden = !on;
    open.hidden = on;
    (on ? input : open).focus();
  }

  open.onclick = function () { show(true); };
  close.onclick = function () { show(false); };
  send.onclick = ask;
  input.onkeydown = function (e) { if (e.key === "Enter") ask(); };
  box.onkeydown = function (e) { if (e.key === "Escape") show(false); };

  document.head.appendChild(style);
  document.body.appendChild(open);
  document.body.appendChild(box);

  // Step out of the way when the button would sit on top of a link, button or field.
  var queued = false;
  function tuck() {
    queued = false;
    if (open.hidden) return;
    var r = open.getBoundingClientRect();
    var covered = Array.prototype.some.call(document.querySelectorAll("a,button,input,select,summary"), function (n) {
      if (n === open || box.contains(n)) return false;
      var q = n.getBoundingClientRect();
      return q.width > 0 && q.height > 0 && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top;
    });
    open.classList.toggle("kqh-tuck", covered);
  }
  function later() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(tuck);
  }
  var foot = document.querySelector("footer");
  if (foot) foot.style.paddingBottom = (parseFloat(getComputedStyle(foot).paddingBottom) || 0) + 64 + "px";
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", later);
  addEventListener("load", later);
  close.addEventListener("click", later);
  later();
})();
