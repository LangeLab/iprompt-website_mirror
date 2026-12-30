/*
 * iPROMPT 2027 — main script
 * Renders the content from data/content.js, runs the animations and the
 * "Add to calendar" links. No libraries, no build step.
 */
(function () {
  "use strict";

  const content = window.siteContent || {};
  const isDraft = Boolean(content.draftMode);
  const sections = Object.assign({}, content.sections);
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Preview of hidden Phase 2 sections with the sample data: index.html?preview=phase2
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("preview") === "phase2") {
    ["speakers", "program", "abstracts", "sponsorLogos"].forEach(function (key) { sections[key] = true; });
    sections.comingSoon = false;
  }

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  /* ------------------------------------------------------------------------
   * Helpers
   * --------------------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isEmpty(value) {
    return value == null || String(value).trim() === "";
  }

  // Inline placeholder label (only rendered in draft mode)
  function placeholder(text) {
    return '<span class="ph" title="Placeholder: not final">' + escapeHtml(text) + "</span>";
  }

  // Block placeholder (striped box with a "Placeholder · not final" label)
  function placeholderBlock(html) {
    return '<div class="ph-block">' + html + "</div>";
  }

  // Returns the value, or a placeholder in draft mode, or "" when published
  function valueOr(value, placeholderText) {
    if (!isEmpty(value)) return escapeHtml(value);
    return isDraft ? placeholder(placeholderText) : "";
  }

  function parseIsoDate(iso) {
    const parts = String(iso).split("-").map(Number);
    return { year: parts[0], month: parts[1], day: parts[2] };
  }

  function formatDate(iso) {
    if (isEmpty(iso)) return "";
    const d = parseIsoDate(iso);
    return monthNames[d.month - 1] + " " + d.day + ", " + d.year;
  }

  // "April 12–13, 2027" (same month) or "April 30 – May 1, 2027"
  function formatDateRange(startIso, endIso) {
    if (isEmpty(endIso) || startIso === endIso) return formatDate(startIso);
    const s = parseIsoDate(startIso);
    const e = parseIsoDate(endIso);
    if (s.year === e.year && s.month === e.month) {
      return monthNames[s.month - 1] + " " + s.day + "–" + e.day + ", " + s.year;
    }
    if (s.year === e.year) {
      return monthNames[s.month - 1] + " " + s.day + " – " + monthNames[e.month - 1] + " " + e.day + ", " + s.year;
    }
    return formatDate(startIso) + " – " + formatDate(endIso);
  }

  function formatPrice(amount, currency) {
    if (isEmpty(amount)) return "";
    const number = Number(amount);
    const formatted = isNaN(number) ? String(amount) : number.toLocaleString("en-CA", { maximumFractionDigits: 2 });
    return (currency ? currency + " " : "") + "$" + formatted;
  }

  function initials(name) {
    return String(name)
      .replace(/^(Dr|Prof|Professor|Mr|Ms|Mrs)\.?\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .map(function (part) { return part.charAt(0).toUpperCase(); })
      .slice(0, 2)
      .join("");
  }

  function byId(id) { return document.getElementById(id); }

  const icons = {
    mail: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.4V17h16V7.4l-8 5.6-8-5.6zM5.6 7l6.4 4.5L18.4 7H5.6z"/></svg>',
    download: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3h2v9.6l3.3-3.3 1.4 1.4L12 16.4l-5.7-5.7 1.4-1.4 3.3 3.3V3zM4 19h16v2H4v-2z"/></svg>',
    external: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3zM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>'
  };

  /* ------------------------------------------------------------------------
   * Section switches and draft banner
   * --------------------------------------------------------------------- */
  function applySectionSwitches() {
    document.querySelectorAll("[data-section]").forEach(function (element) {
      const key = element.getAttribute("data-section");
      element.hidden = sections[key] === false || sections[key] === undefined;
    });
  }

  function applyDraftMode() {
    const banner = byId("draftBanner");
    if (banner) banner.hidden = !isDraft;
    // Placeholders written directly in index.html disappear when published
    if (!isDraft) {
      document.querySelectorAll(".ph").forEach(function (element) {
        element.remove();
      });
    }
  }

  /* ------------------------------------------------------------------------
   * Registration button(s)
   * --------------------------------------------------------------------- */
  function renderRegistration() {
    if (isEmpty(content.registrationUrl)) return;
    document.querySelectorAll(".js-register").forEach(function (link) {
      link.href = content.registrationUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Register";
    });
  }

  /* ------------------------------------------------------------------------
   * About
   * --------------------------------------------------------------------- */
  function renderAbout() {
    const box = byId("aboutText");
    if (!box) return;
    box.innerHTML = ((content.about || {}).paragraphs || []).map(function (text) {
      return "<p>" + escapeHtml(text) + "</p>";
    }).join("");
  }

  /* ------------------------------------------------------------------------
   * Key dates
   * --------------------------------------------------------------------- */
  function renderKeyDates() {
    const list = byId("timeline");
    if (!list) return;
    const items = (content.keyDates || []).filter(function (item) {
      return isDraft || !isEmpty(item.date) || !isEmpty(item.text);
    });
    list.innerHTML = items.map(function (item, index) {
      // `text` (e.g. "Open now", "Soon") is shown instead of a date when there is no fixed date
      const dateHtml = !isEmpty(item.date)
        ? '<time datetime="' + escapeHtml(item.date) + '">' + formatDate(item.date) + "</time>"
        : (!isEmpty(item.text) ? escapeHtml(item.text) : placeholder("Date TBA"));
      return '<li class="timeline-item reveal' + (item.highlight ? " is-highlight" : "") + (item.bold ? " is-bold" : "") + '" style="--reveal-delay:' + Math.min(index * 0.06, 0.4) + 's">' +
        '<span class="timeline-date">' + dateHtml + "</span>" +
        '<span class="timeline-label">' + escapeHtml(item.label) + "</span>" +
        "</li>";
    }).join("");
  }

  /* ------------------------------------------------------------------------
   * Venue
   * --------------------------------------------------------------------- */
  function renderVenue() {
    const venue = content.venue || {};
    const event = content.event || {};
    const details = byId("venueDetails");
    if (details) {
      const name = isEmpty(venue.url)
        ? escapeHtml(venue.name)
        : '<a href="' + escapeHtml(venue.url) + '" target="_blank" rel="noopener">' + escapeHtml(venue.name) + "</a>";
      let rows = "<dt>Location</dt><dd>" + name + (isEmpty(venue.room) ? "" : "<br><span class=\"dd-soft\">" + escapeHtml(venue.room) + "</span>") + "</dd>";
      rows += "<dt>Address</dt><dd>" + valueOr(venue.address, "Address TBA") + "</dd>";
      if (!isEmpty(venue.entrance)) {
        rows += "<dt>Entrance</dt><dd>" + escapeHtml(venue.entrance) +
          (isEmpty(venue.entranceNote) ? "" : '<br><span class="dd-soft">' + escapeHtml(venue.entranceNote) + "</span>") + "</dd>";
      }
      details.innerHTML = "<dl>" + rows + "</dl>";

      const gallery = byId("venueGallery");
      if (gallery) {
        let g = "";
        if (!isEmpty(venue.photo)) {
          g += '<figure class="venue-figure venue-photo">' +
            '<div class="venue-figure-media"><img src="' + escapeHtml(venue.photo) + '" alt="' + escapeHtml(venue.photoAlt || "") + '" width="900" height="600" loading="lazy">' +
            '</div>' +
            "<figcaption>Door 18 – BC Children's Research Institute</figcaption></figure>";
        }
        if (!isEmpty(venue.campusMapUrl) && !isEmpty(venue.campusMapPreview)) {
          g += '<figure class="venue-figure venue-campus">' +
            '<a class="venue-figure-media" href="' + escapeHtml(venue.campusMapUrl) + '" download>' +
            '<img src="' + escapeHtml(venue.campusMapPreview) + '" alt="BC Children\'s and BC Women\'s campus wayfinding map" loading="lazy">' +
            '<span class="media-chip">Download PDF</span></a>' +
            '<figcaption>Campus map <span class="fig-source">· Source: <a href="https://www.bcchf.ca/contact/" target="_blank" rel="noopener">BC Children\'s Hospital Foundation</a></span></figcaption></figure>';
        }
        gallery.innerHTML = g;
        gallery.hidden = g === "";
      }
    }

    const map = byId("venueMap");
    if (map) {
      if (!isEmpty(venue.mapEmbedUrl)) {
        map.innerHTML = '<iframe src="' + escapeHtml(venue.mapEmbedUrl) + '" title="Map showing ' + escapeHtml(venue.name) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
        let buttons = "";
        if (!isEmpty(venue.mapLink)) {
          buttons += '<a class="btn btn-outline btn-small" href="' + escapeHtml(venue.mapLink) + '" target="_blank" rel="noopener">' + icons.external + "Google Maps</a>";
        }
        if (!isEmpty(venue.appleMapLink)) {
          buttons += '<a class="btn btn-outline btn-small" href="' + escapeHtml(venue.appleMapLink) + '" target="_blank" rel="noopener">' + icons.external + "Apple Maps</a>";
        }
        const mapButtons = byId("venueMapButtons");
        if (mapButtons) mapButtons.innerHTML = buttons;
      } else {
        map.innerHTML = '<div class="map-placeholder"><p>' + (isDraft ? placeholder("Map") : "") + "</p></div>";
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Sponsorship
   * --------------------------------------------------------------------- */
  function benefitCell(value) {
    if (value === true) return '<span class="mark-yes" aria-hidden="true"></span><span class="visually-hidden">Included</span>';
    if (value === false || isEmpty(value)) return '<span class="mark-no" aria-hidden="true">—</span><span class="visually-hidden">Not included</span>';
    return escapeHtml(value);
  }

  function renderSponsorship() {
    const sponsorship = content.sponsorship || {};
    const tiers = sponsorship.tiers || [];
    const currency = sponsorship.currency || "";

    // Main page: short price strip (full details live on sponsorship.html)
    const strip = byId("tierStrip");
    if (strip) {
      strip.innerHTML = tiers.map(function (tier) {
        return '<li class="tier-chip" data-tier="' + escapeHtml(String(tier.name).toLowerCase()) + '">' +
          '<span class="tier-name">' + escapeHtml(tier.name) + "</span>" +
          '<span class="tier-price">$' + Number(tier.price).toLocaleString("en-CA") + "</span></li>";
      }).join("");
    }
    const mailLink = byId("sponsorMailLink");
    const sponsorEmails = sponsorship.contactEmails || [];
    if (mailLink && sponsorEmails.length) {
      mailLink.href = "mailto:" + sponsorEmails.map(encodeURIComponent).join(",") + "?subject=" + encodeURIComponent("iPROMPT 2027 sponsorship");
    }

    const tierTable = byId("tierTable");
    if (tierTable) {
      const head = "<tr><th scope=\"col\"><span class=\"visually-hidden\">Benefit</span></th>" + tiers.map(function (tier) {
        return '<th scope="col" class="tier-head" data-tier="' + escapeHtml(String(tier.name).toLowerCase()) + '">' +
          '<span class="tier-name">' + escapeHtml(tier.name) + "</span>" +
          '<span class="tier-price">$' + Number(tier.price).toLocaleString("en-CA") + "</span>" +
          '<span class="tier-currency">' + escapeHtml(currency) + "</span></th>";
      }).join("") + "</tr>";
      const body = (sponsorship.benefits || []).map(function (row) {
        return '<tr><th scope="row">' + escapeHtml(row.label) + "</th>" +
          tiers.map(function (tier, i) { return "<td>" + benefitCell((row.values || [])[i]) + "</td>"; }).join("") + "</tr>";
      }).join("");
      tierTable.innerHTML = '<table class="data-table tier-table"><caption class="visually-hidden">Sponsorship packages and benefits (prices in ' +
        escapeHtml(currency) + ")</caption><thead>" + head + "</thead><tbody>" + body + "</tbody></table>";
    }

    const optionTable = byId("optionTable");
    if (optionTable) {
      const rows = (sponsorship.options || []).map(function (o) {
        return '<tr><th scope="row">' + escapeHtml(o.name) + "</th><td>" + escapeHtml(o.available) + '</td><td class="num">' + escapeHtml(o.price) + "</td></tr>";
      }).join("");
      optionTable.innerHTML = '<table class="data-table option-table"><caption class="visually-hidden">Additional sponsorship options (prices in ' +
        escapeHtml(currency) + ')</caption><thead><tr><th scope="col">Option</th><th scope="col">Available</th><th scope="col" class="num">Cost (' +
        escapeHtml(currency) + ")</th></tr></thead><tbody>" + rows + "</tbody></table>";
    }

    const notes = byId("sponsorNotes");
    if (notes) {
      let html = "";
      const noteItems = sponsorship.notes || [];
      const termItems = sponsorship.terms || [];
      if (noteItems.length || termItems.length) {
        html += '<details class="terms" open><summary>Details and terms of sponsorship</summary>' +
          (noteItems.length ? '<ul class="note-list">' + noteItems.map(function (n) { return "<li>" + escapeHtml(n) + "</li>"; }).join("") + "</ul>" : "") +
          (termItems.length ? "<h4>Terms of sponsorship</h4><ol>" + termItems.map(function (t) { return "<li>" + escapeHtml(t) + "</li>"; }).join("") + "</ol>" : "") +
          "</details>";
      }
      notes.innerHTML = html;
    }

    const actions = byId("sponsorActions");
    if (actions) {
      let html = "";
      if (!isEmpty(sponsorship.packageUrl)) {
        html += '<a class="btn btn-navy" href="' + escapeHtml(sponsorship.packageUrl) + '" target="_blank" rel="noopener">' +
          icons.download + "Download the sponsor package (PDF)</a>";
      }
      const emails = sponsorship.contactEmails || [];
      if (emails.length) {
        html += '<a class="btn btn-outline" href="mailto:' + emails.map(encodeURIComponent).join(",") +
          "?subject=" + encodeURIComponent("iPROMPT 2027 sponsorship") + '">' + icons.mail + "Contact us about sponsorship</a>";
      }
      actions.innerHTML = html;
    }
  }

  function renderSponsorLogos() {
    const box = byId("sponsorLogos");
    if (!box || box.hidden) return;
    const sponsors = content.sponsors || [];
    const tierOrder = (content.sponsorship && content.sponsorship.tiers || []).map(function (t) { return t.name; });
    let html = '<div class="section-head center"><h3 class="section-title">Thank you to our <span class="accent">sponsors</span></h3></div>';
    if (!sponsors.length) {
      html += placeholderBlock("<p>Sponsor logos will appear here by tier, each linking to the sponsor's website.</p>");
    } else {
      tierOrder.forEach(function (tierName) {
        const group = sponsors.filter(function (s) { return s.tier === tierName; });
        if (!group.length) return;
        html += '<div class="sponsor-tier-group"><h3>' + escapeHtml(tierName) + '</h3><ul class="logo-grid">' +
          group.map(function (s) {
            return '<li><a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener">' +
              '<img src="' + escapeHtml(s.logo) + '" alt="' + escapeHtml(s.name) + '"></a></li>';
          }).join("") + "</ul></div>";
      });
    }
    box.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
   * People (committee and speakers)
   * --------------------------------------------------------------------- */
  function avatarHtml(person, isEmptyPerson) {
    if (!isEmpty(person.photo)) {
      return '<div class="avatar"><img src="' + escapeHtml(person.photo) + '" alt="Photo of ' + escapeHtml(person.name) + '"></div>';
    }
    if (isEmptyPerson) return '<div class="avatar is-empty" aria-hidden="true">?</div>';
    return '<div class="avatar" aria-hidden="true">' + escapeHtml(initials(person.name)) + "</div>";
  }

  function renderCommittee() {
    const grid = byId("committeeGrid");
    if (!grid) return;
    const people = (content.committee || []).filter(function (p) { return isDraft || !isEmpty(p.name); });
    grid.innerHTML = people.map(function (person, index) {
      const emptyPerson = isEmpty(person.name);
      return '<article class="card person-card reveal" style="--reveal-delay:' + Math.min(index * 0.08, 0.4) + 's">' +
        avatarHtml(person, emptyPerson) +
        '<h3 class="person-name">' + valueOr(person.name, "Committee member") + "</h3>" +
        '<p class="person-role">' + valueOr(person.role, "Role") + "</p>" +
        '<p class="person-affiliation">' + valueOr(person.affiliation, "Affiliation") + "</p>" +
        (isEmpty(person.email) ? "" : '<a class="person-email" href="mailto:' + escapeHtml(person.email) + '">' + icons.mail + escapeHtml(person.email) + "</a>") +
        (isEmpty(person.link) ? "" : '<a class="person-link" href="' + escapeHtml(person.link) + '" target="_blank" rel="noopener">Profile</a>') +
        "</article>";
    }).join("");
  }

  function renderSpeakers() {
    const grid = byId("speakerGrid");
    if (!grid || !sections.speakers) return;
    grid.innerHTML = (content.speakers || []).map(function (s, index) {
      return '<article class="card person-card speaker-card reveal" style="--reveal-delay:' + Math.min(index * 0.08, 0.4) + 's">' +
        avatarHtml(s, false) +
        '<h3 class="person-name">' + escapeHtml(s.name) + (s.isSample ? " " + placeholder("Sample") : "") + "</h3>" +
        '<p class="person-affiliation">' + escapeHtml(s.affiliation) + "</p>" +
        '<p class="speaker-talk">' + escapeHtml(s.talk) + "</p>" +
        (isEmpty(s.bio) ? "" : "<details><summary>Biography</summary><p>" + escapeHtml(s.bio) + "</p></details>") +
        "</article>";
    }).join("");
  }

  /* ------------------------------------------------------------------------
   * Program (Phase 2) — accessible tabs
   * --------------------------------------------------------------------- */
  function renderProgram() {
    const box = byId("programTabs");
    if (!box || !sections.program) return;
    const days = content.program || [];
    const tabs = days.map(function (day, i) {
      return '<button role="tab" id="programTab' + i + '" aria-controls="programPanel' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' +
        escapeHtml(day.day) + " · " + escapeHtml(formatDate(day.date).replace(/, \d{4}$/, "")) + "</button>";
    }).join("");
    const panels = days.map(function (day, i) {
      return '<div role="tabpanel" id="programPanel' + i + '" aria-labelledby="programTab' + i + '"' + (i === 0 ? "" : " hidden") + ">" +
        (day.items || []).map(function (item) {
          const meta = [item.speaker, item.session].filter(function (v) { return !isEmpty(v); }).map(escapeHtml).join(" · ");
          return '<div class="program-row"><span class="program-time">' + escapeHtml(item.time) + "</span><div>" +
            '<p class="program-title">' + escapeHtml(item.title) + (item.isSample ? " " + placeholder("Sample") : "") + "</p>" +
            (meta ? '<p class="program-meta">' + meta + "</p>" : "") + "</div></div>";
        }).join("") + "</div>";
    }).join("");
    box.innerHTML = '<div class="tab-list" role="tablist" aria-label="Program days">' + tabs + "</div>" + panels;

    const tabButtons = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function selectTab(target) {
      tabButtons.forEach(function (tab) {
        const selected = tab === target;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        byId(tab.getAttribute("aria-controls")).hidden = !selected;
      });
      target.focus();
    }
    tabButtons.forEach(function (tab, i) {
      tab.addEventListener("click", function () { selectTab(tab); });
      tab.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") selectTab(tabButtons[(i + 1) % tabButtons.length]);
        if (event.key === "ArrowLeft") selectTab(tabButtons[(i - 1 + tabButtons.length) % tabButtons.length]);
      });
    });
  }

  function renderAbstracts() {
    if (!sections.abstracts) return;
    const a = content.abstracts || {};
    const intro = byId("abstractsIntro");
    if (intro && !isEmpty(a.intro)) intro.textContent = a.intro;
    const deadline = byId("abstractDeadline");
    const deadlineItem = document.querySelector('[data-fact="deadline"]');
    if (deadline && deadlineItem && !isEmpty(a.deadline)) {
      deadline.textContent = formatDate(a.deadline);
      deadlineItem.hidden = false;
    }
    if (a.wordLimit) {
      document.querySelectorAll(".js-word-limit").forEach(function (el) { el.textContent = String(a.wordLimit); });
    }
  }

  /* ------------------------------------------------------------------------
   * Abstract submission form → Google Sheet (Apps Script web app)
   * --------------------------------------------------------------------- */
  function countWords(text) {
    const words = String(text).trim().split(/\s+/).filter(Boolean);
    return words.length;
  }

  function initAbstractForm() {
    const form = byId("abstractForm");
    const status = byId("abstractStatus");
    if (!form || !status || !sections.abstracts) return;
    const limit = (content.abstracts || {}).wordLimit || 300;
    const textArea = byId("absText");
    const counter = byId("absWordCount");

    function updateCount() {
      const n = countWords(textArea.value);
      counter.innerHTML = n + " / " + limit + " words";
      counter.classList.toggle("is-over", n > limit);
    }
    textArea.addEventListener("input", updateCount);
    updateCount();

    // Clear a field's error as soon as the visitor fixes it
    form.addEventListener("input", function (event) { clearFieldError(event.target); });
    form.addEventListener("change", function (event) { clearFieldError(event.target); });
    function clearFieldError(field) {
      const box = field.closest && field.closest(".has-error");
      if (!box) return;
      box.classList.remove("has-error");
      box.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
      const note = box.querySelector(".field-error");
      if (note) note.remove();
    }

    function setError(field, message) {
      const box = field.closest(".field, .choice-group, .choice-consent") || field.parentElement;
      field.setAttribute("aria-invalid", "true");
      box.classList.add("has-error");
      let note = box.querySelector(".field-error");
      if (!note) {
        note = document.createElement("p");
        note.className = "field-error";
        box.appendChild(note);
      }
      note.textContent = message;
    }
    function clearErrors() {
      form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
      form.querySelectorAll(".has-error").forEach(function (el) { el.classList.remove("has-error"); });
      form.querySelectorAll(".field-error").forEach(function (el) { el.remove(); });
    }

    function validate() {
      clearErrors();
      let first = null;
      function fail(field, message) { setError(field, message); if (!first) first = field; }
      ["absFirstName", "absLastName", "absEmail", "absPosition", "absInstitution", "absCountry",
       "absTitle", "absAuthors", "absAffiliations", "absText"].forEach(function (id) {
        const field = byId(id);
        if (!field.value.trim()) fail(field, "Please fill in this field.");
      });
      const email = byId("absEmail");
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        fail(email, "Please enter a valid email address.");
      }
      if (countWords(textArea.value) > limit) {
        fail(textArea, "The abstract is longer than " + limit + " words.");
      }
      const preference = form.querySelector('input[name="preference"]:checked');
      if (!preference) fail(form.querySelector('input[name="preference"]'), "Please choose a preference.");
      const consent = byId("absConsent");
      if (!consent.checked) fail(consent, "Please confirm to submit.");
      if (first) first.focus();
      return !first;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.classList.remove("is-error", "is-success");
      if (!validate()) {
        status.textContent = "Please check the highlighted fields.";
        status.classList.add("is-error");
        return;
      }
      const honeypot = byId("absWebsite");
      if (honeypot && honeypot.value) { form.reset(); updateCount(); return; }

      if (isEmpty(content.abstractSheetUrl)) {
        status.textContent = "Submissions are not connected yet, so nothing was sent. Please try again soon.";
        status.classList.add("is-error");
        return;
      }

      const body = new URLSearchParams();
      ["firstName", "lastName", "email", "position", "institution", "country",
       "title", "authors", "affiliations", "abstract"].forEach(function (name) {
        body.append(name, form.elements[name].value.trim());
      });
      body.append("preference", form.querySelector('input[name="preference"]:checked').value);
      body.append("consent", "yes");

      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = "Sending…";
      fetch(content.abstractSheetUrl, { method: "POST", body: body })
        .then(function (response) { return response.json(); })
        .then(function (result) {
          if (!result || result.result !== "success") throw new Error((result && result.message) || "Not saved");
          // On the abstract page: go back to the main page, which shows the confirmation
          const returnTo = form.getAttribute("data-return");
          if (returnTo) {
            window.location.href = returnTo + "?abstract=" + encodeURIComponent(result.id || "received");
            return;
          }
          status.textContent = "Thank you! Your abstract was received" +
            (result.id ? " (reference " + result.id + ")" : "") + ".";
          status.classList.add("is-success");
          form.reset();
          updateCount();
        })
        .catch(function () {
          status.textContent = "Sorry, something went wrong and your abstract was not saved. Please try again later or email the organizers.";
          status.classList.add("is-error");
        })
        .finally(function () { button.disabled = false; });
    });
  }

  /* ------------------------------------------------------------------------
   * Confirmation after an abstract was submitted (index.html?abstract=REFERENCE)
   * --------------------------------------------------------------------- */
  function initSubmitToast() {
    const toast = byId("submitToast");
    if (!toast) return;
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("abstract");
    if (!reference) return;
    const text = byId("submitToastText");
    const safeRef = /^[A-Za-z0-9-]{1,20}$/.test(reference) && reference !== "received" ? reference : "";
    text.textContent = "Thank you! Your abstract was received" +
      (safeRef ? " (reference " + safeRef + ")." : ".");
    toast.hidden = false;
    // Clean the address, so a reload or a shared link does not show the message again
    try { history.replaceState(null, "", window.location.pathname + window.location.hash); } catch (error) { /* ignore */ }
    byId("submitToastClose").addEventListener("click", function () { toast.hidden = true; });
  }

  /* ------------------------------------------------------------------------
   * Hero photo: a random Vancouver photo for each visit. It stays the same
   * while the visitor moves around the site (sessionStorage); a reload (F5)
   * picks a different one.
   * --------------------------------------------------------------------- */
  function isReload() {
    try {
      const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      if (nav) return nav.type === "reload";
      return !!(performance.navigation && performance.navigation.type === 1);
    } catch (error) { return false; }
  }

  function initHeroPhoto() {
    const hero = byId("hero");
    const layer = byId("heroPhoto");
    const photos = (content.heroPhotos || []).filter(function (p) { return !isEmpty(p.src); });
    if (!hero || !layer || !photos.length) return;

    const storageKey = "iprompt.heroPhoto";
    let saved = -1;
    try { saved = parseInt(sessionStorage.getItem(storageKey), 10); } catch (error) { /* storage blocked */ }
    const hasSaved = saved >= 0 && saved < photos.length;
    let index = saved;
    if (!hasSaved || isReload()) {
      // Random photo; on reload, never the same one twice in a row
      do { index = Math.floor(Math.random() * photos.length); }
      while (photos.length > 1 && hasSaved && index === saved);
    }
    try { sessionStorage.setItem(storageKey, String(index)); } catch (error) { /* storage blocked */ }

    const photo = photos[index];
    // Small (1200 px) version when the photo is drawn at most ~1200–1400 device pixels wide
    const dpr = window.devicePixelRatio || 1;
    const portrait = window.matchMedia("(orientation: portrait), (max-width: 640px)").matches;
    // On portrait screens the photo covers the tall hero, so it is drawn wider than the screen
    const drawnWidth = portrait
      ? Math.max(window.innerWidth, hero.offsetHeight * (photo.ratio || 1.5)) * dpr
      : window.innerWidth * dpr;
    const small = drawnWidth <= (portrait ? 1250 : 1400);
    const url = (small && !isEmpty(photo.srcSmall)) ? photo.srcSmall : photo.src;
    hero.style.setProperty("--hero-ratio", String(photo.ratio || 1.5));
    hero.style.setProperty("--hero-focus", photo.focus || "50% 50%");
    hero.style.setProperty("--hero-focus-m", photo.focusMobile || photo.focus || "50% 50%");
    hero.style.setProperty("--hero-veil", String(photo.veil != null ? photo.veil : 0.7));
    hero.style.setProperty("--hero-veil-m", String(photo.veilMobile != null ? photo.veilMobile : (photo.veil != null ? photo.veil : 0.7)));
    hero.setAttribute("data-photo", String(index + 1));

    const image = new Image();
    image.onload = function () {
      layer.style.backgroundImage = 'url("' + url + '")';
      hero.classList.add("has-photo");
    };
    image.src = url;
  }

  /* ------------------------------------------------------------------------
   * Contact and footer
   * --------------------------------------------------------------------- */
  function renderContacts() {
    const list = byId("contactGrid");
    if (!list) return;
    list.innerHTML = (content.contacts || []).map(function (c) {
      return "<li>" + '<span class="contact-name">' + escapeHtml(c.name) + "</span>" +
        '<span class="contact-role">' + escapeHtml(c.role) + "</span>" +
        '<a href="mailto:' + escapeHtml(c.email) + '">' + icons.mail + escapeHtml(c.email) + "</a></li>";
    }).join("");
  }

  function renderFooter() {
    const land = byId("landAcknowledgement");
    if (land) {
      if (!isEmpty(content.landAcknowledgement)) {
        land.innerHTML = "<h2>Land acknowledgement</h2><p class=\"land-text\">" + escapeHtml(content.landAcknowledgement) + "</p>";
      } else if (isDraft) {
        land.innerHTML = "<h2>Land acknowledgement</h2>" +
          placeholderBlock("<p>Exact text to be provided by the host institution.</p>");
      } else {
        land.hidden = true;
      }
    }
    const copy = byId("footerCopy");
    if (copy) {
      copy.textContent = content.copyrightNotice || "";
      copy.hidden = isEmpty(content.copyrightNotice);
    }

    const list = byId("institutionList");
    if (list) {
      list.innerHTML = (content.institutions || []).map(function (inst) {
        const label = isEmpty(inst.logo)
          ? escapeHtml(inst.name) + (isDraft ? " " + placeholder("logo pending") : "")
          : '<img src="' + escapeHtml(inst.logo) + '" alt="' + escapeHtml(inst.name) + '">';
        return "<li>" + (isEmpty(inst.url) ? label : '<a href="' + escapeHtml(inst.url) + '" target="_blank" rel="noopener">' + label + "</a>") + "</li>";
      }).join("");
    }
  }

  /* ------------------------------------------------------------------------
   * Add to calendar (.ics download + Google Calendar link)
   * --------------------------------------------------------------------- */
  function icsEscape(text) {
    return String(text).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  }

  // Fold lines longer than 75 characters (RFC 5545)
  function icsFold(line) {
    const parts = [];
    while (line.length > 74) {
      parts.push(line.slice(0, 74));
      line = " " + line.slice(74);
    }
    parts.push(line);
    return parts.join("\r\n");
  }

  function compactDate(iso) { return String(iso).replace(/-/g, ""); }

  function dayAfter(iso) {
    const d = parseIsoDate(iso);
    const next = new Date(Date.UTC(d.year, d.month - 1, d.day + 1));
    return next.toISOString().slice(0, 10);
  }

  function eventLocation() {
    const venue = content.venue || {};
    const event = content.event || {};
    return [venue.name, venue.room, venue.address].filter(function (v) { return !isEmpty(v); }).join(", ");
  }

  function buildIcs() {
    const event = content.event || {};
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//iPROMPT//Symposium 2027//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:iprompt-2027-symposium@iprompt",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
      "DTSTART;VALUE=DATE:" + compactDate(event.startDate),
      "DTEND;VALUE=DATE:" + compactDate(dayAfter(event.endDate)),
      "SUMMARY:" + icsEscape(event.shortName + " · " + event.fullName),
      "LOCATION:" + icsEscape(eventLocation()),
      "DESCRIPTION:" + icsEscape(event.calendarDescription || ""),
      "END:VEVENT",
      "END:VCALENDAR"
    ];
    return lines.map(icsFold).join("\r\n") + "\r\n";
  }

  function initCalendar() {
    const event = content.event || {};
    const google = byId("googleCalendarLink");
    if (google && event.startDate) {
      const params = new URLSearchParams({
        action: "TEMPLATE",
        text: event.shortName + " · " + event.fullName,
        dates: compactDate(event.startDate) + "/" + compactDate(dayAfter(event.endDate)),
        location: eventLocation(),
        details: event.calendarDescription || ""
      });
      google.href = "https://calendar.google.com/calendar/render?" + params.toString();
    }
    if (window.Blob && window.URL) {
      const blobUrl = URL.createObjectURL(new Blob([buildIcs()], { type: "text/calendar;charset=utf-8" }));
      ["icsLink", "datesCalendarLink"].forEach(function (id) {
        const link = byId(id);
        if (link) link.href = blobUrl;
      });
    }

    const toggle = byId("calendarToggle");
    const menu = byId("calendarOptions");
    if (!toggle || !menu) return;
    function setOpen(open) {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    }
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(menu.hidden);
    });
    document.addEventListener("click", function (e) {
      if (!menu.hidden && !menu.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
  }

  /* ------------------------------------------------------------------------
   * Notify me form
   * --------------------------------------------------------------------- */
  function initNotifyForm() {
    const form = byId("notifyForm");
    const status = byId("notifyStatus");
    if (!form || !status) return;

    // An institution-approved external form replaces the field with a link
    if (!isEmpty(content.notifyFormUrl)) {
      form.innerHTML = '<a class="btn btn-coral" href="' + escapeHtml(content.notifyFormUrl) + '" target="_blank" rel="noopener">' +
        icons.mail + "Sign up for updates</a>";
      form.style.justifyContent = "center";
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const input = byId("notifyEmail");
      status.classList.remove("is-error");
      // Same loose check as the Google Sheet script: accepts accents, "+", etc.
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        status.textContent = "Please enter a valid email address.";
        status.classList.add("is-error");
        input.focus();
        return;
      }
      // Connected to a Google Sheet (Apps Script web app)
      if (!isEmpty(content.notifySheetUrl)) {
        const button = form.querySelector('button[type="submit"]');
        const honeypot = byId("notifyWebsite");
        if (honeypot && honeypot.value) { form.reset(); return; }
        const body = new URLSearchParams();
        body.append("email", input.value.trim());
        body.append("page", location.pathname);
        button.disabled = true;
        status.textContent = "Sending…";
        fetch(content.notifySheetUrl, { method: "POST", body: body })
          .then(function (response) { return response.json(); })
          .then(function (result) {
            if (!result || result.result !== "success") throw new Error("Not saved");
            status.textContent = "Thank you! We will email you when registration opens.";
            form.reset();
          })
          .catch(function () {
            status.textContent = "Sorry, something went wrong. Please try again later.";
            status.classList.add("is-error");
          })
          .finally(function () { button.disabled = false; });
        return;
      }
      // Visual-only: nothing is sent or stored
      status.textContent = "Draft preview: this form is not connected yet, so nothing was sent.";
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
   * Navigation: mobile menu, header shadow, active link
   * --------------------------------------------------------------------- */
  function initNav() {
    const header = document.querySelector(".site-header");
    const toggle = byId("navToggle");
    const nav = byId("siteNav");

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }
    if (toggle && nav) {
      toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
      nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
      });
    }

    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    const heroLogo = document.querySelector(".hero-logo");
    if (heroLogo && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        header.classList.toggle("hero-logo-visible", entries[0].isIntersecting);
      }, { rootMargin: "-" + header.offsetHeight + "px 0px 0px 0px" }).observe(heroLogo);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (!("IntersectionObserver" in window)) return;
    const links = {};
    document.querySelectorAll('.nav-list a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const link = links[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (key) { links[key].classList.remove("is-active"); });
          link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (section) { observer.observe(section); });
  }

  /* ------------------------------------------------------------------------
   * Scroll reveal
   * --------------------------------------------------------------------- */
  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    elements.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------------
   * Start
   * --------------------------------------------------------------------- */
  function safely(fn) {
    try { fn(); } catch (error) { if (window.console) console.error(error); }
  }

  applySectionSwitches();
  applyDraftMode();
  [
    renderRegistration, renderAbout, renderKeyDates, renderSpeakers, renderProgram, renderAbstracts,
    renderVenue, renderSponsorship, renderSponsorLogos, renderCommittee,
    renderContacts, renderFooter, initCalendar, initNotifyForm, initAbstractForm, initSubmitToast, initHeroPhoto, initNav, initReveal
  ].forEach(safely);
})();
