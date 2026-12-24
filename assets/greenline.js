(() => {
  "use strict";
  // Replace these with the business's real details before accepting requests.
  const contact = { phone: "", email: "" };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const video = document.querySelector(".hero-video");
  let videoPaused = false;
  const videoControl = document.createElement("button");
  videoControl.type = "button";
  videoControl.className = "video-control";
  if (video) video.parentElement.append(videoControl);
  function syncVideo() {
    if (!video) return;
    video.muted = true;
    videoControl.hidden = reduced.matches;
    videoControl.textContent = videoPaused ? "▶ Play background video" : "Ⅱ Pause background video";
    if (reduced.matches || document.hidden || videoPaused) video.pause();
    else video.play().catch(() => {});
  }
  videoControl.addEventListener("click", () => { videoPaused = !videoPaused; syncVideo(); });
  reduced.addEventListener("change", syncVideo);
  document.addEventListener("visibilitychange", syncVideo);
  syncVideo();

  const rail = document.querySelector(".reviews-grid");
  if (rail) {
    const cards = Array.from(rail.querySelectorAll(".review-card"));
    cards.forEach(card => { card.classList.remove("pending"); card.classList.add("visible"); });
    const controls = document.createElement("div");
    controls.className = "review-controls";
    controls.setAttribute("aria-label", "Review carousel controls");
    controls.innerHTML = '<button type="button" data-prev aria-label="Previous review">←</button><button type="button" data-next aria-label="Next review">→</button><button type="button" data-play>Pause</button><span class="review-count"></span>';
    rail.after(controls);
    const prev = controls.querySelector("[data-prev]"), next = controls.querySelector("[data-next]");
    const play = controls.querySelector("[data-play]"), count = controls.querySelector(".review-count");
    rail.setAttribute("tabindex", "0");
    rail.setAttribute("aria-label", "Customer review examples");
    let index = 0, playing = !reduced.matches, hovered = false, focused = false, inView = false;
    const position = i => cards[i].offsetLeft - cards[0].offsetLeft;
    const update = () => {
      count.textContent = String(index + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
      play.textContent = playing ? "Pause" : "Play";
      play.setAttribute("aria-label", playing ? "Pause automatic reviews" : "Play automatic reviews");
    };
    const go = i => {
      index = (i + cards.length) % cards.length;
      rail.scrollTo({ left: position(index), behavior: reduced.matches ? "auto" : "smooth" });
      update();
    };
    prev.addEventListener("click", () => go(index - 1));
    next.addEventListener("click", () => go(index + 1));
    play.addEventListener("click", () => { playing = !playing; update(); });
    rail.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    rail.addEventListener("scroll", () => {
      const nearest = cards.reduce((best, _, i) => Math.abs(position(i) - rail.scrollLeft) < Math.abs(position(best) - rail.scrollLeft) ? i : best, 0);
      index = nearest; update();
    }, { passive: true });
    [rail, controls].forEach(el => {
      el.addEventListener("mouseenter", () => { hovered = true; });
      el.addEventListener("mouseleave", () => { hovered = false; });
      el.addEventListener("focusin", () => { focused = true; });
      el.addEventListener("focusout", () => { setTimeout(() => { focused = rail.contains(document.activeElement) || controls.contains(document.activeElement); }, 0); });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => { inView = entries[0].isIntersecting; }, { threshold: .15 }).observe(rail);
    } else inView = true;
    reduced.addEventListener("change", () => { if (reduced.matches) playing = false; update(); });
    setInterval(() => {
      if (playing && inView && !hovered && !focused && !document.hidden && !document.querySelector(".green-survey[open]")) go(index + 1);
    }, 6000);
    update();
  }

  const iconQuote = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/></svg>';
  const iconCall = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19 19 0 0 1-8.3-3.1 19 19 0 0 1-6-6 19 19 0 0 1-3-8.4A2 2 0 0 1 4.5 2h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 1.7L8 9.5a16 16 0 0 0 6.5 6.5l1.3-1.3a2 2 0 0 1 2.2-.6l2.8.4a2 2 0 0 1 1.7 2.4z"/></svg>';
  const dock = document.createElement("div");
  dock.className = "sticky-contact";
  dock.setAttribute("aria-label", "Contact GreenLine");
  dock.innerHTML = '<button type="button" class="sticky-quote">' + iconQuote + ' Free Quote</button><button type="button" class="sticky-call">' + iconCall + ' Call</button>';
  document.body.append(dock);

  const dialog = document.createElement("dialog");
  dialog.className = "green-survey";
  dialog.setAttribute("aria-labelledby", "survey-title");
  dialog.innerHTML = `
    <div class="survey-banner">
      <button type="button" class="survey-close" aria-label="Close survey">×</button>
      <span class="survey-kicker">GreenLine Lawn Care</span>
      <h2 id="survey-title">Get your free quote</h2>
    </div>
    <div class="survey-content">
      <div class="survey-progress" aria-hidden="true"><span class="active"></span><span></span></div>
      <form class="survey-form">
        <div data-step="1">
          <h3>Tell us about your yard</h3>
          <p>Choose the care you need and your service area.</p>
          <div class="survey-field"><label for="survey-service">Service or package</label><select id="survey-service" name="service" required><option value="">Select a service</option></select></div>
          <div class="survey-field"><label for="survey-zip">ZIP code</label><input id="survey-zip" name="zip" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}(-[0-9]{4})?" placeholder="e.g. 75024" required></div>
          <div class="survey-actions"><button class="survey-next" type="submit">Continue →</button></div>
        </div>
        <div data-step="2" hidden>
          <h3>Your contact details</h3>
          <p class="survey-contact-prompt">Add your details to prepare your request.</p>
          <div class="survey-field"><label for="survey-name">Name</label><input id="survey-name" name="name" autocomplete="name" maxlength="100" required></div>
          <div class="survey-field"><label for="survey-phone">Phone</label><input id="survey-phone" name="phone" type="tel" autocomplete="tel" maxlength="25" required></div>
          <div class="survey-field"><label for="survey-email">Email (optional)</label><input id="survey-email" name="email" type="email" autocomplete="email" maxlength="150"></div>
          <div class="survey-actions"><button class="survey-back" type="button">Back</button><button class="survey-next" type="submit">Review request →</button></div>
        </div>
      </form>
      <div class="survey-result" hidden>
        <h3>Request summary</h3>
        <p>Your request has not been sent. Copy it to share with the GreenLine team.</p>
        <div class="survey-summary"></div>
        <div class="survey-actions"><button type="button" class="survey-next survey-copy">Copy request</button><a class="survey-share" hidden>Email request</a><button type="button" class="survey-back survey-edit">Edit</button></div>
        <p class="survey-note survey-status" role="status"></p>
      </div>
      <p class="survey-note survey-call-note" hidden>Direct calling will be available when the business phone number is configured. You can prepare a callback request here.</p>
    </div>`;
  document.body.append(dialog);
  const survey = dialog.querySelector(".survey-form");
  const service = dialog.querySelector("#survey-service");
  const originalService = document.getElementById("service");
  if (originalService) {
    Array.from(originalService.children).forEach(node => {
      if (node.tagName === "OPTGROUP") service.append(node.cloneNode(true));
    });
  }
  let step = 1, lastFocus = null, summary = "";
  const setStep = n => {
    step = n;
    dialog.querySelector('[data-step="1"]').hidden = n !== 1;
    dialog.querySelector('[data-step="2"]').hidden = n !== 2;
    dialog.querySelectorAll('[data-step="2"] input').forEach(input => { input.disabled = n !== 2; });
    survey.hidden = n === 3;
    dialog.querySelector(".survey-result").hidden = n !== 3;
    const bars = dialog.querySelectorAll(".survey-progress span");
    bars[0].classList.add("active"); bars[1].classList.toggle("active", n >= 2);
    if (dialog.open) {
      const target = n === 1 ? service : n === 2 ? dialog.querySelector("#survey-name") : dialog.querySelector(".survey-copy");
      target.focus();
    }
  };
  function openSurvey(mode, selected) {
    lastFocus = document.activeElement;
    survey.reset();
    dialog.querySelector("#survey-phone").setCustomValidity("");
    if (selected) service.value = selected;
    dialog.querySelector("#survey-title").textContent = mode === "call" ? "Call or request a callback" : "Get your free quote";
    dialog.querySelector(".survey-call-note").hidden = mode !== "call" || !!contact.phone;
    dialog.querySelector(".survey-contact-prompt").textContent = mode === "call" ? "Add your phone number for a callback request." : "Add your details to prepare your request.";
    let direct = dialog.querySelector(".survey-direct-call");
    if (!direct) {
      direct = document.createElement("a"); direct.className = "survey-share survey-direct-call";
      dialog.querySelector(".survey-banner").append(direct);
    }
    direct.hidden = mode !== "call" || !contact.phone;
    direct.style.display = direct.hidden ? "none" : "inline-flex";
    if (contact.phone) { direct.href = "tel:" + contact.phone; direct.textContent = "Call now"; }
    dialog.querySelector(".survey-status").textContent = "";
    setStep(1);
    dialog.showModal(); service.focus();
  }
  dock.querySelector(".sticky-quote").addEventListener("click", () => openSurvey("quote"));
  dock.querySelector(".sticky-call").addEventListener("click", () => openSurvey("call"));
  document.querySelectorAll(".hero-btn, .service-link").forEach(link => link.addEventListener("click", e => {
    e.preventDefault(); openSurvey("quote", link.dataset.service || "");
  }));
  dialog.querySelector(".survey-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { if (lastFocus && lastFocus.isConnected) lastFocus.focus(); });
  dialog.querySelector(".survey-back").addEventListener("click", () => setStep(1));
  dialog.querySelector(".survey-edit").addEventListener("click", () => setStep(2));
  const surveyPhone = dialog.querySelector("#survey-phone");
  surveyPhone.addEventListener("input", () => {
    const digits = surveyPhone.value.replace(/\D/g, "");
    surveyPhone.setCustomValidity(surveyPhone.value && (digits.length < 10 || digits.length > 15) ? "Enter a phone number with 10 to 15 digits." : "");
  });
  survey.addEventListener("submit", e => {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }
    const data = new FormData(survey);
    summary = [["Service", "service"], ["ZIP", "zip"], ["Name", "name"], ["Phone", "phone"], ["Email", "email"]]
      .filter(pair => data.get(pair[1])).map(pair => pair[0] + ": " + data.get(pair[1])).join("\n");
    dialog.querySelector(".survey-summary").textContent = summary;
    const share = dialog.querySelector(".survey-share:not(.survey-direct-call)");
    share.hidden = !contact.email;
    if (contact.email) share.href = "mailto:" + contact.email + "?subject=" + encodeURIComponent("GreenLine request") + "&body=" + encodeURIComponent(summary);
    setStep(3);
  });
  dialog.querySelector(".survey-copy").addEventListener("click", async () => {
    const status = dialog.querySelector(".survey-status");
    try { await navigator.clipboard.writeText(summary); status.textContent = "Request copied."; }
    catch { status.textContent = "Please select and copy the summary above."; }
  });
})();
