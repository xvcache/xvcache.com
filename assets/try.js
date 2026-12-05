/* XVcache : parcours d'essai (formulaire e-mail + boutons Copier). Aucun traceur, aucune bibliothèque. */
(function () {
  "use strict";
  var API = "https://mcp.xvcache.com/trial/start";
  var lang = document.documentElement.getAttribute("lang") === "fr" ? "fr" : "en";
  var T = {
    fr: {
      email: "Saisissez une adresse e-mail valide.",
      consent: "Cochez la case pour démarrer l'essai. Elle n'est pas pré-cochée.",
      sending: "Envoi en cours…",
      ok: "Demande reçue. Si tout est en ordre, vous recevez dans quelques minutes un e-mail contenant un lien à usage unique pour afficher votre clé. Pensez à vérifier vos courriers indésirables. Rien au bout de 10 minutes : écrivez à contact@xvcache.com.",
      rate: "Trop de demandes depuis votre connexion. Réessayez plus tard ou écrivez à contact@xvcache.com.",
      closed: "L'essai n'est pas disponible pour le moment. Réessayez plus tard ou écrivez à contact@xvcache.com.",
      down: "Le service ne répond pas pour le moment. Rien n'a été créé. Réessayez dans quelques minutes ou écrivez à contact@xvcache.com.",
      invalid: "La demande n'a pas pu être envoyée. Vérifiez l'adresse e-mail et la case à cocher, ou écrivez à contact@xvcache.com."
    },
    en: {
      email: "Enter a valid email address.",
      consent: "Tick the box to start the trial. It is not pre-ticked.",
      sending: "Sending…",
      ok: "Request received. If everything is in order, you will receive an email within a few minutes with a one-time link to show your key. Please check your spam folder. Nothing after 10 minutes: write to contact@xvcache.com.",
      rate: "Too many requests from your connection. Try again later or write to contact@xvcache.com.",
      closed: "The trial is not available at the moment. Try again later or write to contact@xvcache.com.",
      down: "The service is not answering at the moment. Nothing was created. Try again in a few minutes or write to contact@xvcache.com.",
      invalid: "The request could not be sent. Check the email address and the checkbox, or write to contact@xvcache.com."
    }
  }[lang];

  var form = document.getElementById("tryform");
  if (form) {
    var email = document.getElementById("tf-email");
    var consent = document.getElementById("tf-consent");
    var btn = document.getElementById("tf-submit");
    var status = document.getElementById("tf-status");
    var RE = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
    var setErr = function (input, id, msg) {
      var p = document.getElementById(id), f = input.closest(".field");
      if (msg) { p.textContent = msg; p.hidden = false; f.classList.add("invalid"); input.setAttribute("aria-invalid", "true"); }
      else { p.textContent = ""; p.hidden = true; f.classList.remove("invalid"); input.removeAttribute("aria-invalid"); }
    };
    var say = function (msg, bad) { status.textContent = msg; status.className = "fstatus" + (bad ? " bad" : ""); };
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = email.value.trim();
      var okMail = v.length <= 254 && v.indexOf("..") < 0 && RE.test(v);
      setErr(email, "tf-email-err", okMail ? "" : T.email);
      setErr(consent, "tf-consent-err", consent.checked ? "" : T.consent);
      if (!okMail) { email.focus(); return; }
      if (!consent.checked) { consent.focus(); return; }
      btn.disabled = true; say(T.sending, false);
      var hp = form.querySelector("input[name=website]");
      var ctl = typeof AbortController === "function" ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 20000) : null;
      fetch(API, {
        method: "POST", mode: "cors", credentials: "omit", referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: v, lang: lang, consent: true, website: hp ? hp.value : "" }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (r.status === 202) { say(T.ok, false); email.value = ""; consent.checked = false; btn.disabled = false; return; }
        btn.disabled = false;
        say(r.status === 429 ? T.rate : r.status === 503 ? T.closed : r.status === 400 ? T.invalid : T.down, true);
      }).catch(function () { if (timer) clearTimeout(timer); btn.disabled = false; say(T.down, true); });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); } finally { document.body.removeChild(ta); }
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("button.copy"), function (b) {
    var label = b.textContent;
    b.addEventListener("click", function () {
      var src = document.getElementById(b.getAttribute("data-copy"));
      if (!src) return;
      copyText(src.textContent).then(function () {
        b.textContent = b.getAttribute("data-done"); b.classList.add("done");
        setTimeout(function () { b.textContent = label; b.classList.remove("done"); }, 2200);
      }).catch(function () {
        var r = document.createRange(); r.selectNodeContents(src);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      });
    });
  });
})();
