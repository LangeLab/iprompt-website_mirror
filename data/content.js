/*
 * iPROMPT 2027 — site content (v2)
 * ---------------------------------------------------------------------------
 * This is the ONLY file you need to edit to update the website.
 *
 * Rules:
 *  - Text goes between quotes: "like this".
 *  - Dates use the format "YYYY-MM-DD" (for example "2027-04-12").
 *  - An empty value ("") means "not decided yet".
 *    · draftMode: true  → empty values are shown as yellow PLACEHOLDER labels.
 *    · draftMode: false → empty items are hidden (use this for the public launch).
 *  - Every section can be switched on/off in `sections` below.
 *  - Name, dates and venue in the hero are written directly in index.html
 *    so they show even if JavaScript fails. Keep both in sync.
 */
window.siteContent = {
  // Shows the yellow "draft preview" banner and all PLACEHOLDER labels.
  // Set to false before the public launch.
  draftMode: false,

  // Registration link (external platform). Empty → "Registration opens soon".
  // Filled → every registration button switches to "Register".
  registrationUrl: "",

  // "Get updates" form. Empty → visual-only form (nothing is sent or stored).
  // Paste the institution-approved form link here (e.g. UBC Survey Tool or Microsoft Forms).
  notifyFormUrl: "",

  // "Notify me" inline form → Google Sheet. Paste the Google Apps Script web app URL
  // (ends in /exec). When filled, emails typed on the site are saved to the sheet.
  // Takes priority over notifyFormUrl.
  notifySheetUrl: "https://script.google.com/macros/s/AKfycbySplahjZjiQ_XKppKVIFk1oZ3ElYHsy62p885cFQCvRM8pl3sx3CrCC0Vmv7xeGqXBSA/exec",

  // Abstract form → Google Sheet. Paste the URL of the abstract Apps Script web app
  // (google-apps-script/abstractForm.gs, ends in /exec). Empty → the form shows a
  // "not connected yet" message and sends nothing.
  abstractSheetUrl: "https://script.google.com/macros/s/AKfycbxpx1zF_RM6OzlNk92DHsr6gKw6AiuCb31Bex-KI4KYrBCQe_OLsuGU-wI8IbjZYfLs/exec",

  // ---------------------------------------------------------------------------
  // HERO PHOTOS — one is chosen at random for each visit. It stays the same while
  // the visitor moves around the site; reloading the page (F5) picks another one.
  //   src / srcSmall: large (2400 px) and small (1200 px) versions in assets/hero/
  //   ratio:  width / height of the photo
  //   focus:  which part to keep on wide screens, as "x% y%" (50% 50% = centre)
  //   focusMobile: which part to show behind the text on phones, as "x% y%"
  //   veil / veilMobile: strength of the white layer over the photo on wide screens /
  //           on phones and upright tablets (0–1).
  //           Each value was measured so that all hero text stays readable (WCAG AA).
  //   credit: photographer on Unsplash (Unsplash License; credit not required)
  // To remove a photo, delete its line. To add one, copy a line and measure its veil.
  // ---------------------------------------------------------------------------
  heroPhotos: [
    { src: "assets/hero/vancouver-1.jpg", srcSmall: "assets/hero/vancouver-1-1200.jpg", ratio: 1.6, focus: "50% 72%", focusMobile: "62% 78%", veil: 0.55, veilMobile: 0.55, credit: "Aditya Chinchure" },
    { src: "assets/hero/vancouver-2.jpg", srcSmall: "assets/hero/vancouver-2-1200.jpg", ratio: 1.778, focus: "50% 55%", focusMobile: "90% 52%", veil: 0.65, veilMobile: 0.5, credit: "Alf Palacios" },
    { src: "assets/hero/vancouver-3.jpg", srcSmall: "assets/hero/vancouver-3-1200.jpg", ratio: 1.333, focus: "50% 45%", focusMobile: "55% 62%", veil: 0.65, veilMobile: 0.65, credit: "An" },
    { src: "assets/hero/vancouver-4.jpg", srcSmall: "assets/hero/vancouver-4-1200.jpg", ratio: 1.5, focus: "50% 50%", focusMobile: "78% 55%", veil: 0.75, veilMobile: 0.75, credit: "Jeffrey Eisen" },
    { src: "assets/hero/vancouver-5.jpg", srcSmall: "assets/hero/vancouver-5-1200.jpg", ratio: 1.5, focus: "50% 55%", focusMobile: "30% 60%", veil: 0.75, veilMobile: 0.8, credit: "John Wilander" },
    { src: "assets/hero/vancouver-6.jpg", srcSmall: "assets/hero/vancouver-6-1200.jpg", ratio: 1.5, focus: "50% 55%", focusMobile: "55% 50%", veil: 0.8, veilMobile: 0.8, credit: "Michael Denning" },
    { src: "assets/hero/vancouver-7.jpg", srcSmall: "assets/hero/vancouver-7-1200.jpg", ratio: 1.615, focus: "50% 70%", focusMobile: "50% 78%", veil: 0.65, veilMobile: 0.7, credit: "Mike Benna" },
    { src: "assets/hero/vancouver-8.jpg", srcSmall: "assets/hero/vancouver-8-1200.jpg", ratio: 1.499, focus: "50% 55%", focusMobile: "40% 55%", veil: 0.7, veilMobile: 0.7, credit: "Stephen H" }
  ],

  event: {
    shortName: "iPROMPT 2027",
    fullName: "Proteomics in Molecular Pathology & Tumour Boards",
    edition: "1st International Symposium",
    startDate: "2027-04-12",
    endDate: "2027-04-13",
    city: "Vancouver, BC, Canada",
    // Short description used in the calendar file.
    calendarDescription:
      "1st International Symposium · Proteomics in Molecular Pathology & Tumour Boards."
  },

  // Show / hide sections. Phase 2 sections stay hidden until they have content.
  sections: {
    about: true,
    keyDates: true,
    venue: true,
    comingSoon: true,      // "Program and speakers will be announced soon"
    sponsorship: true,
    committee: true,
    notify: true,
    contact: true,
    // Phase 2
    speakers: false,
    program: false,
    abstracts: true,       // Call for abstracts + submission form
    sponsorLogos: false
  },

  // ---------------------------------------------------------------------------
  // ABOUT
  // ---------------------------------------------------------------------------
  about: {
    paragraphs: [
      "iPROMPT is the first international symposium on proteomics in molecular pathology and tumour boards. It is organized by the University of British Columbia, BC Children's Hospital and the University of Freiburg, and will take place in Vancouver on April 12 and 13, 2027.",
      "The symposium brings together pathologists, oncologists, clinical trialists and proteomics researchers for two days of knowledge exchange. Patients and tumour boards are at the centre, and the goal is to learn from each other how to do better for them."
    ]
  },

  // ---------------------------------------------------------------------------
  // KEY DATES
  // ---------------------------------------------------------------------------
  keyDates: [
    // Use `text` instead of `date` for items without a fixed date (e.g. "Open now").
    // bold: true → the label is bold (highlight: true also adds the coral dot).
    { label: "Abstract submission (poster or short talk)", text: "Open now", highlight: true },
    { label: "Registration opens", text: "Soon", bold: true },
    { label: "Symposium · Day 1", date: "2027-04-12", highlight: true },
    { label: "Symposium · Day 2", date: "2027-04-13", highlight: true }
  ],

  // ---------------------------------------------------------------------------
  // VENUE (also used for the calendar location)
  // ---------------------------------------------------------------------------
  venue: {
    name: "BC Children's Hospital Research Institute",
    url: "https://www.bcchr.ca/",
    room: "Chan Auditorium",
    address: "938 28th Ave W, Vancouver, BC V5Z 4H4, Canada",
    // How to get in: shown under "Entrance" in the Venue section.
    entrance: "Door 18",
    entranceNote: "",
    // Photo of the entrance (helps people find the door). Empty → hidden.
    photo: "assets/venue/venue-door-18.jpg",
    photoAlt: "Entrance of the BC Children's Hospital Research Institute, with the Research Institute & Foundation canopy and the door 18 sign",
    // Campus wayfinding map from BC Children's Hospital Foundation (bcchf.ca/contact). Empty → hidden.
    campusMapUrl: "assets/docs/bcchf-campus-map.pdf",
    campusMapPreview: "assets/venue/campus-map-preview.jpg",
    // OpenStreetMap embed (no account or key needed).
    mapEmbedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-123.1335%2C49.2427%2C-123.1195%2C49.2486&layer=mapnik&marker=49.245668%2C-123.126506",
    // Opens the venue in Google Maps in a new tab (button under the map).
    mapLink: "https://www.google.com/maps/search/?api=1&query=BC+Children%27s+Hospital+Research+Institute%2C+938+28th+Ave+W%2C+Vancouver%2C+BC+V5Z+4H4%2C+Canada",
    // Opens the venue in Apple Maps (same pin as the map above). Empty → button hidden.
    appleMapLink: "https://maps.apple.com/?ll=49.245668,-123.126506&q=BC%20Children%27s%20Hospital%20Research%20Institute"
  },

  // ---------------------------------------------------------------------------
  // SPONSORSHIP — from the sponsor package (iPROMPT2027_Sponsor_package, pages 3–4).
  // Benefit values: true = included, false = not included, or a short text.
  // ---------------------------------------------------------------------------
  sponsorship: {
    currency: "CAD",
    packageUrl: "assets/docs/iPROMPT2027-sponsor-package.pdf",
    contactEmails: ["philipp.lange@ubc.ca", "oliver.schilling@mol-med.uni-freiburg.de"],
    tiers: [
      { name: "Gold", price: 3500 },
      { name: "Silver", price: 1500 },
      { name: "Bronze", price: 1000 },
      { name: "Friends", price: 200 }
    ],
    // One row per benefit; values in the same order as the tiers above.
    benefits: [
      { label: "Logo in program", values: [true, true, true, true] },
      { label: "Logo and link on website", values: [true, true, true, true] },
      { label: "Break slide", values: ["Individual slide", "Listed", "Listed", "Listed"] },
      { label: "Access passes", values: ["4", "2", "1", false] },
      { label: "Pop-up banner", values: [true, true, true, false] },
      { label: "Exhibition table", values: ["Large", true, false, false] },
      { label: "Email addresses of attendees", values: [true, true, false, false] },
      { label: "Sponsored coffee break", values: [true, false, false, false] },
      { label: "Invited speaker", values: [true, false, false, false] }
    ],
    options: [
      { name: "Sponsored breakfast", available: "1", price: "$500" },
      { name: "Sponsored coffee break", available: "3", price: "$250 each" },
      { name: "Sponsored lunch", available: "1", price: "$500" },
      { name: "Sponsor reception", available: "1", price: "$1,000" },
      { name: "Additional pop-up banner at the conference", available: "3", price: "$500" },
      { name: "Named student travel award (3 awards)", available: "No set number", price: "$1,500" },
      { name: "Lanyards and badge holders", available: "1", price: "$500" }
    ],
    // Short explanations shown under the tables (from page 4 of the package).
    notes: [
      "Invited speaker: Gold sponsors may invite one academic speaker. The choice must be sent to the organizers at least one month before the event, and the organizers may decline a speaker.",
      "Email addresses of attendees: Gold and Silver sponsors receive the email addresses of all attendees, which they may use for promotional purposes.",
      "Exhibition space is located in high-traffic areas used during breaks."
    ],
    terms: [
      "All prices quoted are for sponsoring the event. Any costs associated with the sponsorship and delivery of a particular item are extra and will be invoiced to the sponsor.",
      "Payment is due upon receipt of the sponsorship invoice, unless other arrangements have been made with the organizers. Invoices for any extras are due upon receipt.",
      "Prices are in Canadian dollars.",
      "Unless described otherwise in the sponsor package, vendor space is assigned by the Organizing Committee on a first-to-sign-up basis."
    ]
  },

  // ---------------------------------------------------------------------------
  // PEOPLE BEHIND iPROMPT — photo: path in assets/committee/
  // ---------------------------------------------------------------------------
  committee: [
    { name: "Dr. Philipp Lange", role: "Conference Chair", affiliation: "University of British Columbia", email: "philipp.lange@ubc.ca", photo: "assets/committee/philipp-lange.jpg", link: "" },
    { name: "Dr. Oliver Schilling", role: "Conference Chair", affiliation: "University of Freiburg", email: "oliver.schilling@mol-med.uni-freiburg.de", photo: "assets/committee/oliver-schilling.jpg", link: "" }
  ],

  // ---------------------------------------------------------------------------
  // CONTACT — not shown on the page any more (emails are under the chairs' photos).
  // Kept for reference.
  // ---------------------------------------------------------------------------
  contacts: [
    { name: "Dr. Philipp Lange", role: "Conference Chair · University of British Columbia", email: "philipp.lange@ubc.ca" },
    { name: "Dr. Oliver Schilling", role: "Conference Chair · University of Freiburg", email: "oliver.schilling@mol-med.uni-freiburg.de" }
  ],

  // ---------------------------------------------------------------------------
  // FOOTER
  // ---------------------------------------------------------------------------
  // BC Children's Hospital Research Institute text. Confirm the exact wording
  // with BCCHR communications before launch.
  landAcknowledgement:
    "BC Children's Hospital Research Institute operates on the ancestral and unceded territory of the Coast Salish peoples — xʷməθkʷəy̓əm (Musqueam), Sḵwx̱wú7mesh (Squamish), and Səl̓ílwətaʔ/Selilwitulh (Tsleil-Waututh) Nations. Further, this acknowledgement, gratitude, and respect extends to all of the First Nations communities on whose traditional territories the Research Institute builds relationships and operates in BC.",

  // Copyright notice, e.g. "© 2026 Owner name". Empty → no notice is shown.
  copyrightNotice: "",

  // Institutional logos (assets/logos/). Check each institution's usage guidelines.
  institutions: [
    { name: "The University of British Columbia", logo: "assets/logos/ubc.png", url: "https://www.ubc.ca/" },
    { name: "BC Children's Hospital", logo: "assets/logos/bc-childrens-hospital.png", url: "https://www.bcchildrens.ca/" },
    { name: "University of Freiburg", logo: "assets/logos/university-of-freiburg.png", url: "https://uni-freiburg.de/" }
  ],

  // ===========================================================================
  // PHASE 2 — hidden until the switches in `sections` are set to true.
  // The sample entries below are Lorem ipsum, only to preview the design
  // (open index.html?preview=phase2). Replace them before switching on, and
  // switch comingSoon off at the same time.
  // ===========================================================================
  speakers: [
    { name: "Speaker name", affiliation: "Institution", talk: "Talk title lorem ipsum dolor sit amet", photo: "", bio: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", isSample: true },
    { name: "Speaker name", affiliation: "Institution", talk: "Talk title consectetur adipiscing elit", photo: "", bio: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", isSample: true },
    { name: "Speaker name", affiliation: "Institution", talk: "Talk title sed do eiusmod tempor", photo: "", bio: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", isSample: true }
  ],

  program: [
    {
      day: "Day 1",
      date: "2027-04-12",
      items: [
        { time: "09:00", title: "Session title lorem ipsum", speaker: "Speaker name", session: "Session 1", isSample: true },
        { time: "10:30", title: "Coffee break", speaker: "", session: "", isSample: true }
      ]
    },
    {
      day: "Day 2",
      date: "2027-04-13",
      items: [
        { time: "09:00", title: "Session title consectetur", speaker: "Speaker name", session: "Session 3", isSample: true }
      ]
    }
  ],

  // Call for abstracts (the form itself is in index.html; answers go to abstractSheetUrl).
  // Keep wordLimit in sync with the Apps Script (abstractForm.gs).
  abstracts: {
    intro: "Share your work on proteomics in molecular pathology, tumour boards and clinical proteomics.",
    deadline: "",          // "YYYY-MM-DD"; empty → no deadline is shown
    wordLimit: 300
  },

  // Sponsors: { name, tier: "Gold" | "Silver" | "Bronze" | "Friends", logo, url }
  sponsors: []
};
