import {
  templates,
  types,
  sample,
  sampleForTemplate,
  typeSlugs,
  recommendedFor,
  normalize,
  validate,
  esc,
  sections,
} from "/shared/model.mjs";
// Load the design renderer when the customer reaches style customization.
const loadRenderer = () => import("/shared/render.mjs");
import { premiumStudyIds } from "/shared/premium-art-direction-35.mjs";
import { tiers, minimumTier, packageTier, packageAllowsTemplate, templateFitsTier, tierLevel } from "/shared/tiers.mjs";
import { fetchPublicTemplate, previewMessage } from "/shared/preview.mjs";
import { mountExpressGallery } from "/showcase.js";
import {zipDesignFor} from "/shared/zip-design-catalog.mjs";
import { $, api, money, report, authForm } from "./common.mjs";
const labels = [
  "Choose your tier",
  "Explore templates",
  "Your style",
  "Your story",
  "Review & checkout",
];
let step = 0,
  input = normalize({...sample,design:{animation:"expressive"}}),
  files = [],
  catalog = { templates, packages: [], ordersEnabled: false },
  packageId = null,
  selectedTier = null,
  me = null,
  orderId = null,
  draftId = null,
  draftVersion = null,
  uploaded = [],
  theaterController = null;
let designPreviewResizeObserver = null;
let theaterPreferredMode = typeof window !== "undefined" && window.matchMedia("(max-width: 720px)").matches ? "mobile" : "desktop";
// Only fictional data enters public previews. In-progress details are saved in this tab for refresh recovery.
input.content = {
  name: "",
  headline: "",
  bio: "",
  education: "",
  experience: "",
  skills: "",
  projects: "",
  publicEmail: "",
  links: [],
  photoIds: [],
};
const app = $("#app");
try {
  catalog = await api("catalog");
} catch {}
// Keep the public catalog authoritative for eligibility and package pricing,
// but use the current authored design names and visual metadata for the gallery.
// The deployed API can temporarily lag behind the latest static site release.
const galleryTemplates=templates.map(t=>({ ...(catalog.templates||[]).find(remote=>remote.id===t.id), ...t }));
const templatesForTier=tier=>galleryTemplates.filter(t=>templateFitsTier(t.id,tier));
const AWE_CUSTOM_URL="/account?custom=1";
function activePackagesForTier(tier) {
  return (catalog.packages || []).filter(p => p.enabled && packageTier(p) === tier)
    .sort((a,b) => a.amount - b.amount);
}
function selectedPackage() {
  const available = activePackagesForTier(selectedTier);
  return available.find(p => p.id === packageId) || available[0] || null;
}
function syncPackage() {
  packageId = selectedPackage()?.id || null;
}
function setTemplate(id) {
  const template = galleryTemplates.find(t => t.id === id);
  if (!template) return;
  input.template = template.id;
  input.design.primary = template.color;
  input.design.appearance = zipDesignFor(id) ? (zipDesignFor(id).bg.match(/^#(?:0[0-9a-f]|1[0-9a-f])/i) ? "dark":"light") : ["afterhours","nocturne","terminal","brutalist","arcade","runwayml","runwaymulti"].includes(id) ? "dark" : "light";
  input.design.font = id === "folio" ? "serif" : id === "arcade" ? "mono" : "sans";
  input.design.secondary = zipDesignFor(id)?.surface || (id === "arcade" ? "#11120f" : "#ece9e0");
  input.design.corners = id === "arcade" ? "sharp" : "soft";
  input.design.sections = sampleForTemplate(id,input.type).design.sections;
}
const WIZARD_STORAGE_KEY = "awe:express-progress:v1";
function rememberWizard() {
  if (!selectedTier || step === 0 || orderId || draftId) return;
  try {
    sessionStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify({
      step, tier: selectedTier, input, savedAt: Date.now()
    }));
  } catch {} // Storage may be unavailable in restricted browser sessions.
}
function restoreWizard() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(WIZARD_STORAGE_KEY) || "null");
    if (!saved || !Number.isFinite(saved.savedAt) ||
        saved.savedAt > Date.now() || Date.now() - saved.savedAt > 86400000 ||
        !["starter", "signature"].includes(saved.tier) ||
        !Number.isInteger(saved.step) || saved.step < 1 || saved.step > 4) return false;
    const restored = normalize(saved.input);
    if (!templatesForTier(saved.tier).some(t => t.id === restored.template)) return false;
    selectedTier = saved.tier;
    input = restored;
    input.content.photoIds = []; // File attachments cannot survive a page reload.
    step = saved.step;
    syncPackage();
    return true;
  } catch { return false; }
}
const hasCustomEditorialMedia = (id) => id === "folio" || premiumStudyIds.includes(id);
function field(label, name, value = "", kind = "input") {
  return `<label class="field">${label}${kind === "textarea" ? `<textarea name="${name}" maxlength="${name === "projects" ? 5000 : 3000}">${esc(value)}</textarea>` : `<input name="${name}" value="${esc(value)}" maxlength="${name === "name" ? 100 : name === "headline" ? 160 : 1500}">`}</label>`;
}
function select(label, name, options, value) {
  return `<label class="field">${label}<select name="${name}">${options.map((o) => `<option value="${o}" ${value === o ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
}
function checkoutLabel() { return catalog.paymentMode === 'test' ? 'Continue to test checkout' : 'Continue to secure checkout'; }
function draw() {
  designPreviewResizeObserver?.disconnect();
  designPreviewResizeObserver = null;
  theaterController?.abort();
  theaterController = null;
  app.innerHTML = `<div class="wizard ${step === 1 ? "is-gallery" : ""}"><ol class="steps">${labels.map((l, i) => `<li class="${i === step ? "active" : ""}" ${i === step ? 'aria-current="step"' : ""}>0${i + 1} / ${l}</li>`).join("")}</ol><div class="work-area"><span class="step-count">0${step + 1} / 05 — ${labels[step].toUpperCase()}</span><div id="step"></div><div class="actions"><button class="btn secondary" id="back" ${step === 0 || orderId ? "hidden" : ""}>←︎ Back</button><span id="checkout-feedback" class="checkout-feedback" role="status" aria-live="polite"></span><button class="btn acid" id="next">${step === 4 ? checkoutLabel() : step === 0 ? "Browse templates" : "Next step"} ↗︎</button></div></div></div>`;
  const el = $("#step");
  $("#feedback").textContent = "";
  if (step === 0) {
    const cards = tiers.map((t, i) => {
      const packageForTier = activePackagesForTier(t.id)[0];
      const details = packageForTier?.features?.length
        ? packageForTier.features.slice(0, 4).map(f => '<li>' + esc(f) + '</li>').join("")
        : '<li>' + esc(t.note) + '</li><li>' + (t.id === "premium" ? "Share your brief for a personal quote" : "Choose your design before customizing") + '</li>';
      const price = t.id === "premium" ? "Custom Quote" : packageForTier ? money(packageForTier) : t.inquiry;
      const note = t.id === "premium" ? "Custom project quote" : packageForTier ? "Available package" : "Starting inquiry price";
      return '<button type="button" class="tier-choice" data-tier="' + t.id + '" aria-pressed="' +
        String(selectedTier === t.id) + '"><span class="tier-choice-index">0' + (i + 1) +
        ' / ' + esc(note) + '</span><strong>' + esc(t.name) + '</strong><span class="tier-choice-price">' +
        esc(price) + '</span><span class="tier-choice-intro">' + esc(t.note) +
        '</span><ul>' + details + '</ul><span class="tier-choice-link">' +
        esc(t.id === "premium" ? "START AN AWE CUSTOM BRIEF" : t.id === "starter" ? "EXPLORE SINGLE-PAGE DESIGNS" : "EXPLORE MULTIPAGE DESIGNS") + ' ↗︎</span></button>';
    }).join("");
    el.innerHTML = '<div class="tier-lead"><p class="eyebrow">01 / THE RIGHT STARTING POINT</p>' +
      '<h2>Start with your budget.<br><em>Find your direction.</em></h2>' +
      '<p class="muted">Starter is single-page. Signature is multipage. Premium is AWE Custom, designed around your idea rather than a template.</p></div>' +
      '<div class="tier-choices">' + cards + '</div><p class="tier-disclaimer">Package prices, included services and ownership terms are confirmed before checkout. Starting prices shown without an active package are for inquiries only. <a href="/contact.html">Have a custom project? ↗︎</a></p>';
    el.querySelectorAll("[data-tier]").forEach(button => {
      button.onclick = () => {
        const tier = button.dataset.tier;
        if (tier === "premium") { window.location.assign(AWE_CUSTOM_URL); return; }
        if (tier !== selectedTier) {
          selectedTier = tier;
          packageId = null;
          syncPackage();
          const available = templatesForTier(tier);
          if (available.length) setTemplate(available[0].id);
        }
        step = 1;
        draw();
        app.scrollIntoView({ block: "start", behavior: "instant" });
      };
    });
    $("#next").disabled = !selectedTier;
  }
  if (step === 1) {
    const offered = templatesForTier(selectedTier);
    const matchesFilter = t => true; // All authored designs appear independently of purpose.
    const visible = offered.filter(matchesFilter);
    const active = visible.find(t => t.id === input.template) || visible[0] || offered[0];
    if (active && !visible.some(t => t.id === input.template)) setTemplate(active.id);
    const tierButtons = tiers.map(t => '<button type="button" class="tier-switch" data-switch-tier="' + t.id +
      '" aria-pressed="' + String(t.id === selectedTier) + '">' + esc(t.name) + '</button>').join("");
    el.innerHTML = '<div class="tier-gallery-top"><div><p class="eyebrow">02 / FIND YOUR DESIGN</p><h2>' +
      esc(tiers.find(t => t.id === selectedTier)?.name || "Your") +
      ' ' + (selectedTier === "starter" ? "single-page templates" : "multipage templates") + '</h2><p class="muted">' +
      (selectedTier === "starter" ? "Explore single-page websites. Every design in this collection is one page." : "Explore websites with five fully linked pages. Every design in this collection is multipage.") + '</p></div>' +
      '<div class="tier-switches" aria-label="Change your tier">' + tierButtons + '</div></div>' +
      (selectedPackage()?.delivery === "awe-multipage" ? '<p class="notice">The Signature package includes five linked pages. Check each preview before purchase.</p>' : '') +
      '<p id="express-study-status" class="notice" role="status" aria-live="polite" '+(!zipDesignFor(input.template)?'hidden':'')+'>Source-inspired design study. Your approved site will use your own brand and content.</p>' +
      '<section class="worlds express-gallery" id="express-showcase" aria-labelledby="express-gallery-title">' +
      '<div class="worlds-kicker"><span>AWE EXPRESS / DESIGN COLLECTION</span><strong>SELECT & CUSTOMIZE</strong></div>' +
      '<h3 id="express-gallery-title" class="express-gallery-title">Your next website.<br><em>Your direction.</em></h3>' +
      '<p class="worlds-description">Explore the actual site. Select a direction to use in your order, then personalize it in the next step.</p>' +
      '<aside class="express-personalization-note" aria-labelledby="express-personalization-title">' +
      '<h4 id="express-personalization-title">Made to be yours.</h4>' +
      '<p>These aren&#39;t one-size-fits-all websites. Each design can be transformed to reflect your personality, your business, and your vision. Think of these previews as inspiration for what&#39;s possible.</p>' +
      '</aside>' +
      '<div class="worlds-filter"><label for="worlds-search">FIND A DIRECTION</label><input id="worlds-search" type="search" placeholder="Search designs and styles" autocomplete="off" aria-controls="worlds-choices"><span id="worlds-results" role="status" aria-live="polite"></span></div><div class="worlds-layout"><div class="worlds-rail" id="worlds-choices" aria-label="Choose a website design"><p class="worlds-rail-note">CHOOSE A DIRECTION TO PREVIEW.</p></div><div class="worlds-screen" id="worlds-screen" data-world="afterhours"><div class="worlds-toolbar"><div class="worlds-chrome" aria-hidden="true"><i></i><i></i><i></i></div><span class="worlds-domain">AWE EXPRESS / DESIGN PREVIEW</span><div class="worlds-device-actions"><button type="button" id="worlds-desktop" aria-pressed="true">DESKTOP</button><button type="button" id="worlds-mobile" aria-pressed="false">MOBILE</button></div></div><div class="worlds-view"><iframe id="worlds-frame" title="Fictional website design demonstration" sandbox="allow-same-origin" loading="eager"></iframe><div id="worlds-loading" class="worlds-loading" role="status" aria-live="polite" hidden><span class="worlds-loading-mark" aria-hidden="true"></span><strong>PREPARING THE EXPERIENCE</strong><span id="worlds-loading-name">WEBSITE PREVIEW</span></div></div><div class="worlds-screen-footer"><div class="worlds-current"><span>YOUR SELECTED DESIGN</span><strong id="worlds-name" aria-live="polite">Select a design</strong><span id="worlds-description"></span></div><a class="worlds-open" id="worlds-open" href="/templates/afterhours.html" target="_blank" rel="noopener noreferrer">EXPLORE FULL SCREEN ↗︎</a></div></div></div><p class="express-gallery-notice">The templates use fictional example content. The selected design is carried into your AWE Express customization. Scroll inside the preview to explore the full site.</p>' +
      '</section>';
    theaterController=mountExpressGallery(el.querySelector("#express-showcase"),{
      items:offered,initial:active.id,initialMobile:theaterPreferredMode==="mobile",
      onSelect:id=>{if(offered.some(t=>t.id===id)){setTemplate(id);rememberWizard();const notice=el.querySelector("#express-study-status");if(notice)notice.hidden=!zipDesignFor(id);}},
      onModeChange:mobile=>{theaterPreferredMode=mobile?"mobile":"desktop";}
    });
    el.querySelectorAll("[data-switch-tier]").forEach(button=>{
      button.onclick=()=>{
        const tier=button.dataset.switchTier;
        if(tier==="premium"){window.location.assign(AWE_CUSTOM_URL);return;}
        selectedTier=tier;packageId=null;syncPackage();
        const next=templatesForTier(tier);
        if(next.length&&!next.some(t=>t.id===input.template))setTemplate(next[0].id);
        draw();
      };
    });
  }
  if (step === 2) {
    const authoredFixedDesigns = new Set(["folio","liquidmetal","acidchrome","voidstage","studiomargaux","neomemphis","monobrutalist","vestigefolio","botanicalpress","limepress","gazettebroadside","risograph","runwayml","runwaymulti","nike","clay","ferrari"]);
    const fixedSections = ["runwayml","runwaymulti","nike","clay","ferrari"].includes(input.template);
    const fixedControls = authoredFixedDesigns.has(input.template)
      ? '<p class="muted">This art-directed design keeps its original typography, hero alignment, layout and corner treatment. These controls are intentionally unavailable; you can still personalize content, images, available colors and other supported settings.</p>'
      : input.template === "arcade"
      ? '<p class="muted">Arcade Night keeps the supplied Big Shoulders / JetBrains typography, dark appearance, broadcast layout and sharp corners. Colors, section order, navigation and motion remain editable.</p>' +
        '<input type="hidden" name="font" value="mono"><input type="hidden" name="appearance" value="dark"><input type="hidden" name="layout" value="stacked"><input type="hidden" name="heroAlignment" value="left"><input type="hidden" name="corners" value="sharp">'
      : `${select("Typography", "font", ["sans", "serif", "mono"], input.design.font)}${select("Appearance", "appearance", ["light", "dark"], input.design.appearance)}${select("Layout", "layout", ["stacked", "split"], input.design.layout)}${select("Hero alignment", "heroAlignment", ["left", "center", "right"], input.design.heroAlignment)}${select("Corner style", "corners", ["sharp", "soft", "round"], input.design.corners)}`;
    el.innerHTML = `<h2>Give it your signature.</h2><div class="split"><form id="design" class="panel"><div class="field-row"><label class="field">Primary color<input name="primary" type="color" value="${input.design.primary}"></label><label class="field">Secondary color<input name="secondary" type="color" value="${input.design.secondary}"></label></div><p class="muted">Primary changes accents, buttons and selected hero highlights. Secondary influences backgrounds and interface surfaces. Photo imagery itself stays the same as you change colors; watch the preview adapt.</p>${fixedControls}${authoredFixedDesigns.has(input.template) ? '<p class="muted">Navigation styling and spacing follow the selected design.</p>' : select("Navigation", "navigation", ["full", "compact"], input.design.navigation)}${input.template === "liquidmetal" ? '<p class="muted">Motion follows the original Liquid Metal design.</p>' : select("Motion", "animation", ["none", "subtle", "expressive"], input.design.animation)}${authoredFixedDesigns.has(input.template) ? "" : select("Page spacing", "density", ["airy", "balanced", "compact"], input.design.density)}${fixedSections ? '<p class="muted">This design keeps its authored page and section structure. Personalize the content in the next step.</p>' : '<p class="field">Website sections</p><div class="checks">' + sections.map((s) => `<label><input type="checkbox" name="sections" value="${s}" ${input.design.sections.includes(s) ? "checked" : ""}> ${s}</label>`).join("") + '</div>'}${field("Anything else in mind?", "preferences", input.preferences, "textarea")}</form><div class="preview-shell design-preview-shell" data-preview-device="desktop"><div class="preview-top"><span>LIVE TEMPLATE PREVIEW</span><div class="preview-device-actions" role="group" aria-label="Preview device"><button type="button" id="wide" aria-label="Desktop preview" aria-pressed="true">DESKTOP</button><button type="button" id="narrow" aria-label="Mobile preview" aria-pressed="false">MOBILE</button></div></div><div class="preview-device-stage"><iframe title="Fictional template configuration preview" sandbox=""></iframe></div><p class="muted">The preview reflects your selected colors and device size. Your personalized site is reviewed privately before delivery.</p></div></div>`;
    let previewGeneration = 0;
    let updateQueued = false;
    const shell = el.querySelector(".design-preview-shell");
    const stage = shell.querySelector(".preview-device-stage");
    const frame = stage.querySelector("iframe");
    const wide = $("#wide"), narrow = $("#narrow");
    // A 100%-wide iframe at a 360px viewport is NOT a desktop preview.
    // Render desktop at 1200 CSS px, scaled to fit; phone at real CSS px.
    const setPreviewDevice = mobile => {
      shell.dataset.previewDevice = mobile ? "mobile" : "desktop";
      wide.setAttribute("aria-pressed", String(!mobile));
      narrow.setAttribute("aria-pressed", String(mobile));
      const available = Math.max(1, stage.clientWidth);
      if (mobile) {
        const width = Math.min(390, available);
        frame.style.width = width + "px";
        frame.style.height = "780px";
        frame.style.left = (available - width) / 2 + "px";
        frame.style.transform = "none";
        stage.style.height = "780px";
      } else {
        const documentWidth = 1200;
        const scale = Math.min(1, available / documentWidth);
        const height = Math.ceil(570 / scale);
        frame.style.width = documentWidth + "px";
        frame.style.height = height + "px";
        frame.style.left = Math.max(0, (available - documentWidth * scale) / 2) + "px";
        frame.style.transform = "scale(" + scale + ")";
        stage.style.height = Math.round(height * scale) + "px";
      }
    };
    wide.onclick = () => setPreviewDevice(false);
    narrow.onclick = () => setPreviewDevice(true);
    if ("ResizeObserver" in window) {
      designPreviewResizeObserver = new ResizeObserver(() =>
        setPreviewDevice(shell.dataset.previewDevice === "mobile"));
      designPreviewResizeObserver.observe(stage);
    }
    const update = async () => {
      const generation = ++previewGeneration;
      const f = new FormData($("#design"));
      input.design = {
        ...input.design,
        ...Object.fromEntries(f),
        sections: fixedSections ? input.design.sections : f.getAll("sections"),
      };
      input.preferences = f.get("preferences");
      rememberWizard();
      try {
        const {renderSite} = await loadRenderer();
        if (!frame.isConnected || generation !== previewGeneration) return;
        frame.srcdoc = renderSite(
          {...sampleForTemplate(input.template,input.type), design: input.design},
          {sample:true},
        );
      } catch {
        if (frame.isConnected && generation === previewGeneration)
          frame.srcdoc = previewMessage("Preview unavailable. Please try again.");
      }
    };
    // Throttle continuous dragging but immediately apply the final color change.
    const scheduleUpdate = () => {
      if (updateQueued) return;
      updateQueued = true;
      requestAnimationFrame(() => {updateQueued = false;update();});
    };
    $("#design").oninput = scheduleUpdate;
    $("#design").onchange = update;
    setPreviewDevice(matchMedia("(max-width: 760px)").matches);
    update();
  }
  if (step === 3) {
    const copy = ({
      "Student résumé":{name:"Your public name",headline:"Career headline / your focus",bio:"Introduce yourself to recruiters",projects:"Projects, research & achievements",cards:"Portfolio projects — title | what you built | HTTPS URL",services:"Services / capabilities (optional)",experience:"Internships, campus roles & experience",skills:"Technical & transferable skills",media:"Résumé, project screenshots & profile photos",hint:"Show evidence of your work, not invented accomplishments."},
      "Professional portfolio":{name:"Professional name",headline:"Your professional positioning",bio:"Professional overview",projects:"Case studies / completed projects",cards:"Case studies — title | measurable result | HTTPS URL",services:"Areas of expertise (optional)",experience:"Career and professional experience",skills:"Specialties and tools",media:"Résumé, case studies & portfolio images",hint:"Use real, verifiable case studies and outcomes."},
      "Actor / model":{name:"Stage / casting name",headline:"Your performance headline",bio:"Performer biography",projects:"Acting credits & portfolio highlights",cards:"Roles, reels & headshots — title | role / details | HTTPS reel URL",services:"Performance disciplines (optional)",experience:"Stage and screen credits",skills:"Special skills, accents & training",media:"Headshots, showreel stills & résumé",hint:"Include real credits, training and casting materials only. Do not claim fictional roles."},
      "Creative portfolio":{name:"Creative / studio name",headline:"Your creative point of view",bio:"Artist statement",projects:"Art, design and image collections",cards:"Selected work — title | creative brief | HTTPS URL",services:"Creative services (optional)",experience:"Exhibitions, collaborations & commissions",skills:"Tools and creative disciplines",media:"Photography, artwork & selected images",hint:"Show your own work or work you have permission to publish."},
      "Personal brand":{name:"Your public brand name",headline:"Your signature statement",bio:"Origin story & perspective",projects:"Milestones, ventures & thought leadership",cards:"Highlights — title | impact / story | HTTPS URL",services:"Speaking, partnerships & offerings",experience:"Background and achievements",skills:"Core strengths",media:"Portraits, press images & résumé (optional)",hint:"Lead with your real story, experiences and offers."},
      "Small business":{name:"Public business name",headline:"Customer-focused promise",bio:"The story behind the business",projects:"Case studies & customer experiences",cards:"Featured work — title | customer value | HTTPS URL",services:"Services, offerings & products",experience:"Your experience & qualifications (optional)",skills:"Specialties & value (optional)",media:"Products, team photos & business imagery",hint:"Make it easy to understand what you sell and how customers contact you. Use authentic reviews only."}
    })[input.type];
    const projectEditorCount = Math.min(12, Math.max(input.template === "folio" ? 3 : 6, input.content.cards?.length || 0));
    const folioProjectFields = hasCustomEditorialMedia(input.template)
      ? '<div class="notice"><h3>Customize the selected projects</h3><p>Each project has its own title, description, link and optional video. Upload the hero image first, followed by the project pictures in order.</p></div>' +
        Array.from({length:projectEditorCount},(_,i) => i).map(i => {
          const card = input.content.cards?.[i] || {};
          return '<fieldset class="panel"><legend>Project ' + (i+1) + '</legend>' +
            field('Project title', 'folioTitle'+i, card.title || '') +
            field('Project description', 'folioDescription'+i, card.description || '', 'textarea') +
            field('Project link (optional HTTPS URL)', 'folioUrl'+i, card.url || '') +
            field('Project video link (YouTube, Vimeo or HTTPS MP4/WebM)', 'folioVideo'+i, card.videoUrl || '') +
            '</fieldset>';
        }).join('')
      : field(copy.cards, "cardsText", (input.content.cards || []).map(x=>[x.title,x.description,x.url].join(" | ")).join("\n"), "textarea");
    el.innerHTML = `<h2>The story only you can tell.</h2><label class="field">What will you use your website for?<select id="site-purpose">${types.map(t => '<option value="' + esc(t) + '" ' + (input.type === t ? 'selected' : '') + '>' + esc(t) + '</option>').join("")}</select></label><p class="muted">${esc(copy.hint)} Use information you want visitors to see. Leave home addresses and private phone numbers out. Your résumé can suggest editable text after sign-in. Nothing from it is published until you explicitly apply changes and the studio owner approves the website.</p><form id="content" class="panel"><div class="field-row">${field(copy.name+" *", "name", input.content.name)}${field(copy.headline+" *", "headline", input.content.headline)}</div>${field(copy.bio, "bio", input.content.bio, "textarea")}${field("Hero label (optional)", "heroLabel", input.content.heroLabel || "")}${field("Main button text", "ctaLabel", input.content.ctaLabel || "Explore my work")}${field(copy.projects+" (freeform)", "projects", input.content.projects, "textarea")}<div class="notice"><h3>Feature your work beautifully</h3><p>Optional structured cards: one per line, in the form <strong>Title | Description | https://link.example</strong>. Leave empty to use your freeform projects instead.</p>${folioProjectFields}${field(copy.services+" (one per line)", "servicesText", (input.content.services || []).map(x=>[x.title,x.description,x.url].join(" | ")).join("\n"), "textarea")}${field("Testimonials (only genuine quotes)", "testimonialsText", (input.content.testimonials || []).map(x=>[x.quote,x.attribution].join(" | ")).join("\n"), "textarea")}</div><div class="field-row">${field("Education", "education", input.content.education, "textarea")}${field(copy.experience, "experience", input.content.experience, "textarea")}</div>${field(copy.skills, "skills", input.content.skills)}${field("Public contact email (optional)", "publicEmail", input.content.publicEmail)}${field("HTTPS profile links (one per line)", "links", input.content.links.join("\n"), "textarea")}${hasCustomEditorialMedia(input.template) ? field("Hero video URL (optional: YouTube, Vimeo or HTTPS MP4/WebM)", "heroVideoUrl", input.content.heroVideoUrl || "") + '<p class="muted">Upload photos in display order: hero image first, then project images. Videos currently use links, not file uploads.</p>' : ""}<label class="field">${esc(copy.media)} (up to 12 files, 4 MB each)<input id="files" type="file" multiple accept=".pdf,.docx,.jpg,.jpeg,.png,.webp"></label><p class="muted">Selected photos will be included in your website after review. Only choose images you have permission to publish. PDF and DOCX documents remain private.</p><ul class="file-list" id="file-list"></ul><button type="button" class="btn secondary small" id="clear-files">Clear selected files</button><div class="notice"><h3>Import details from your résumé</h3><p>Choose a PDF or DOCX above, then preview suggestions. We do not automatically publish them, infer qualifications, or save the extraction result.</p><button type="button" class="btn secondary small" id="resume-analyze">Preview résumé suggestions ↗︎</button><p id="resume-feedback" role="status" class="feedback"></p><div id="resume-review"></div><div id="resume-auth"></div></div></form>`;
    el.querySelector("#site-purpose").onchange = e => { input.type = e.target.value; rememberWizard(); };
    const filelist = () => {
      $("#file-list").innerHTML = files
        .map(
          (f) =>
            `<li>${esc(f.name)} · ${(f.size / 1048576).toFixed(2)} MB</li>`,
        )
        .join("");
    };
    $("#files").onchange = (e) => {
      const list = [...e.target.files];
      if (list.length > 12 || list.some((f) => f.size > 4194304)) {
        report("Choose up to 12 files, each no larger than 4 MB.");
        e.target.value = "";
        return;
      }
      files = list;
      filelist();
    };
    $("#clear-files").onclick = () => {
      files = [];
      $("#files").value = "";
      filelist();
    };
    filelist();
    $("#resume-analyze").onclick = async () => {
      const doc = files.find((f) => /\.pdf$|\.docx$/i.test(f.name));
      if (!doc) { $("#resume-feedback").textContent = "Choose a PDF or DOCX résumé using the file picker first."; return; }
      try { await api("me"); } catch {
        $("#resume-feedback").textContent = "Sign in below to analyze your résumé privately.";
        authForm($("#resume-auth"), () => { $("#resume-auth").innerHTML = ""; $("#resume-analyze").click(); });
        return;
      }
      const button = $("#resume-analyze");
      button.disabled = true;
      $("#resume-feedback").textContent = "Reading your document privately…";
      try {
        const fd = new FormData();
        fd.append("file", doc);
        const result = await api("resume/preview", fd);
        const fields = Object.entries(result.fields).filter(([_, value]) => !!value);
        const box = $("#resume-review");
        box.innerHTML = '<h4>Review extracted suggestions</h4><p class="muted">Uncheck anything you do not wish to apply. Read each field carefully—extraction can make mistakes.</p>' +
          fields.map(([key, value]) =>
            '<label class="field"><input type="checkbox" data-resume-field="' + esc(key) + '" checked> ' + esc(key) + '<textarea readonly rows="3">' + esc(value) + '</textarea></label>'
          ).join("") +
          result.warnings.map((w) => '<p class="muted">' + esc(w) + '</p>').join("") +
          '<button type="button" class="btn acid small" id="apply-resume">Apply selected suggestions ↗︎</button>';
        $("#resume-feedback").textContent = fields.length ? "Review the suggestions before applying." : "No usable fields found; enter your details manually.";
        const apply = $("#apply-resume");
        if (apply) apply.onclick = () => {
          let changed = 0;
          box.querySelectorAll("[data-resume-field]:checked").forEach((check) => {
            const key = check.dataset.resumeField;
            const destination = $("#content [name='" + key + "']");
            if (destination && result.fields[key]) { destination.value = result.fields[key]; changed++; }
          });
          $("#content").dispatchEvent(new Event("input",{bubbles:true}));
          $("#resume-feedback").textContent = changed + " reviewed field(s) applied. You can edit them before checkout.";
          box.innerHTML = "";
        };
      } catch (e) { $("#resume-feedback").textContent = e.message || "Unable to analyze this document."; }
      finally { button.disabled = false; }
    };
    $("#content").oninput = () => {
      const f = Object.fromEntries(new FormData($("#content")));
      for (const k of [
        "name",
        "headline",
        "bio",
        "projects",
        "education",
        "experience",
        "skills",
        "publicEmail",
      ])
        input.content[k] = f[k];
      input.content.links = (f.links || "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      input.content.heroLabel = f.heroLabel || "";
      input.content.ctaLabel = f.ctaLabel || "Explore my work";
      const structured = (str, fields, max) => String(str || "").split("\n").filter(Boolean).slice(0,max).map(line => {
        const parts = line.split("|").map(x=>x.trim());
        return Object.fromEntries(fields.map((name,i)=>[name,parts[i]||""]));
      });
      input.content.cards = hasCustomEditorialMedia(input.template)
        ? Array.from({length:projectEditorCount},(_,i) => i).map(i=>({
            title: String(f["folioTitle"+i] || ""),
            description: String(f["folioDescription"+i] || ""),
            url: String(f["folioUrl"+i] || ""),
            videoUrl: String(f["folioVideo"+i] || ""),
          })).filter(card=>card.title||card.description||card.url||card.videoUrl)
        : structured(f.cardsText, ["title","description","url"],12);
      if(hasCustomEditorialMedia(input.template)) input.content.heroVideoUrl = String(f.heroVideoUrl || "");
      input.content.services = structured(f.servicesText, ["title","description","url"],12);
      input.content.testimonials = structured(f.testimonialsText, ["quote","attribution"],8);
      rememberWizard();
    };
  }
  if (step === 4) {
    const p = selectedPackage();
    if (p) packageId = p.id;
    const tier = tiers.find(t => t.id === selectedTier);
    el.innerHTML = `<h2>One last look. Then your next chapter.</h2><div class="summary"><div class="panel"><dl><dt>Your website</dt><dd>${esc(input.type)}</dd><dt>Design direction</dt><dd>${esc(templates.find((t) => t.id === input.template)?.name)} · ${esc(input.design.font)} · ${esc(input.design.appearance)}<br>${esc(input.design.primary)} / ${esc(input.design.secondary)}</dd><dt>Public name & headline</dt><dd>${esc(input.content.name)}<br>${esc(input.content.headline)}</dd><dt>Sections</dt><dd>${input.design.sections.map(esc).join(", ")}</dd><dt>Materials</dt><dd>${files.length ? files.map((f) => esc(f.name)).join("<br>") : "No files selected"}</dd></dl><p class="muted">Use Back to change any details before checkout.</p></div><div class="panel"><div class="eyebrow">SELECTED PACKAGE · ${esc(tier?.name || "Unselected")}</div><p class="muted">To change your package, go back to Step 1. Your content will be kept.</p><h3>${p ? money(p) : "Prices start at $100"}</h3>${p ? `<p>Website purchase: ${money(p)}<br>Total: ${money(p)}</p><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul><h4>Hosting</h4><p class="terms">${esc(p.hosting)}</p><h4>Ownership</h4><p class="terms">${esc(p.ownership)}</p><h4>Revisions</h4><p class="terms">${esc(p.revisions)}</p>${p.refunds ? `<h4>Payment, cancellations & refunds</h4><p class="terms"><strong>${esc(p.refunds)}</strong></p>` : ""}` : "<p>This tier has no configured checkout package yet. Its published starting price is " + esc(tier?.inquiry || "$100") + " (inquiry only). <a href='/contact.html'>Request a quote</a>.</p>"}<label class="checkout-consent-label"><input type="checkbox" id="consent" required aria-describedby="consent-help"> I agree to the package terms${p?.refunds ? ", including the all-sales-final, non-refundable payment policy (except where required by law)," : ","} acknowledge the <a href="/privacy.html" target="_blank">privacy information</a>, and confirm I have permission to use these materials. </label><p class="muted" id="consent-help" role="status" aria-live="polite">Check the agreement above to enable checkout. Account sign-in comes next.</p></div></div><div class="notice">${catalog.paymentMode === "live" ? "Secure Stripe checkout. You will see the final amount before confirming payment." : catalog.paymentMode === "test" ? "Sandbox verification only. No live payments are enabled." : "Explore freely. Orders and payments are not open yet."} Every website is personally reviewed before publication.</div><div class="panel"><h3>Save this design for later</h3><p class="muted">Save your website concept privately without paying. You can return to edit it, and the studio can review your submitted direction. Saving is not a paid order or a publication request. Selected photo and document files remain on your device until they are uploaded during an order.</p><button type="button" class="btn secondary" id="save-draft">Save my design ↗︎</button><p id="save-status" role="status" aria-live="polite"></p></div><div id="sign-in"></div>`;
    const checkoutAvailable = Boolean(catalog.ordersEnabled && p && packageAllowsTemplate(p, input.template));
    const consentBox = $("#consent");
    const consentHelp = $("#consent-help");
    const updateAgreement = () => {
      $("#next").disabled = !checkoutAvailable || !consentBox.checked;
      if (!catalog.ordersEnabled) {
        consentHelp.textContent = "Checkout is temporarily unavailable. You may save your design or contact the studio.";
      } else if (!p) {
        consentHelp.textContent = "This package cannot be purchased online yet. Please request a quote.";
      } else if (!packageAllowsTemplate(p, input.template)) {
        consentHelp.textContent = "This design requires its matching package. Go back to select the correct tier.";
      } else {
        consentHelp.textContent = consentBox.checked
          ? "Agreement accepted. Continue to secure checkout; you may be asked to verify your email first."
          : "Check the agreement above to enable checkout. Account sign-in comes next.";
      }
    };
    consentBox.addEventListener("change", updateAgreement);
    consentBox.addEventListener("input", updateAgreement);
    updateAgreement();
    if(p && !packageAllowsTemplate(p, input.template)) el.insertAdjacentHTML("beforeend",zipDesignFor(input.template)
      ? '<p class="notice" role="status">Choose the matching package to proceed with this design.</p>'
      : '<p class="notice" role="status">The $200 five-page Signature package requires a Signature multipage design.</p>');
    if(input.template==="runwaymulti" && !p) el.insertAdjacentHTML("beforeend",'<p class="notice" role="status">Five-page checkout is not available yet. <a href="/contact.html">Contact the studio ↗︎</a></p>');
    $("#save-draft").onclick = saveDraft;
  }
  $("#back").onclick = () => {
    step--;
    draw();
    app.scrollIntoView({ block: "start", behavior: "instant" });
  };
  $("#next").onclick = async () => {
    try {
      if (step === 0 && !selectedTier) throw Error("Choose a tier first.");
      if (selectedTier === "premium") {window.location.assign(AWE_CUSTOM_URL);return;}
      if (step === 1 && !templateFitsTier(input.template,selectedTier)) throw Error("Choose a single-page Starter or multipage Signature template.");
      if (step === 2 && !input.design.sections.length)
        throw Error("Choose at least one section.");
      if (step === 3) validate(input);
      if (step < 4) {
        step++;
        draw();
        app.scrollIntoView({ block: "start", behavior: "instant" });
        return;
      }
      if (!$("#consent").checked)
        throw Error("Review and accept the package terms first.");
      try {
        me = await api("me");
      } catch (error) {
        if (error?.status !== 401) throw error;
        const signIn = $("#sign-in");
        authForm(signIn, async () => {
          me = await api("me");
          if (!$("#consent")?.checked) throw Error("Review and accept the package terms before checkout.");
          const authFeedback = $("#auth-feedback", signIn);
          if (authFeedback) authFeedback.textContent = "Email verified. Opening secure checkout…";
          await checkout();
        });
        const message = $("#consent-help");
        if (message) message.textContent = "Please sign in with the email code below. Your agreement is still selected.";
        signIn.scrollIntoView({ block: "center", behavior: "smooth" });
        signIn.querySelector("input[name=email]")?.focus({ preventScroll: true });
        return;
      }
      await checkout();
    } catch (e) {
      report(e);
      const localFeedback = $("#checkout-feedback");
      if (localFeedback) localFeedback.textContent = e?.message || "Could not continue. Please retry.";
    }
  };
  rememberWizard();
}
async function checkout() {
  const btn = $("#next");
  btn.disabled = true;
  try {
    const p = selectedPackage();
    if (!p || !packageAllowsTemplate(p, input.template)) throw Error("Select a supported package and template before checkout.");
    if ($("#consent")?.checked !== true) throw Error("Review and accept the package terms before checkout.");
    if (!orderId && draftId) {
      const prepared = await api(`drafts/${draftId}/prepare`, {
        input,
        version: draftVersion,
        packageId,
        termsVersion: p.termsVersion,
        consent: true,
        aiConsent: $("#consent")?.checked === true,
      });
      if (prepared?.id !== draftId || !Number.isSafeInteger(prepared.version))
        throw Error("The studio could not prepare your saved design for checkout.");
      orderId = prepared.id;
      draftVersion = prepared.version;
      $("#back").hidden = true;
    } else if (!orderId) {
      const o = await api("orders", {
        input,
        packageId,
        termsVersion: p.termsVersion,
        consent: true,
        aiConsent: $("#consent")?.checked === true,
      });
      orderId = o.id;
      $("#back").hidden = true;
    }
    for (let i = uploaded.length; i < files.length; i++) {
      btn.textContent = `Uploading ${i + 1} / ${files.length}…`;
      const fd = new FormData();
      fd.append("file", files[i]);
      fd.append("publish", "true");
      uploaded.push(await api(`orders/${orderId}/upload`, fd));
    }
    input.content.photoIds = uploaded
      .filter((a) => a.mime.startsWith("image/"))
      .map((a) => a.id);
    btn.textContent = catalog.paymentMode === "test" ? "Opening secure test checkout…" : "Opening secure checkout…";
    const r = await api(`orders/${orderId}/checkout`, { input });
    const url = new URL(r.url);
    if (url.hostname !== "checkout.stripe.com" || url.protocol !== "https:")
      throw Error("Unexpected checkout destination.");
    try { sessionStorage.removeItem(WIZARD_STORAGE_KEY); } catch {}
    location.assign(url.href);
  } finally {
    btn.disabled = false;
    btn.textContent = catalog.paymentMode === "test" ? "Continue to test checkout ↗︎" : "Continue to secure checkout ↗︎";
  }
}
const isUuid=(value)=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value||"");
async function saveDraft() {
  const button=$("#save-draft");
  if (!button) return;
  button.disabled=true;
  try {
    try {
      await api("me");
    } catch (error) {
      if (error?.status === 401) {
        authForm($("#sign-in"), saveDraft);
        return;
      }
      throw error;
    }
    const data=draftId
      ? await api(`drafts/${draftId}`,{input,version:draftVersion})
      : await api("drafts",{input});
    if (!isUuid(data?.id) || !Number.isSafeInteger(data.version))
      throw Error("The studio could not confirm that your design was saved.");
    draftId=data.id;
    draftVersion=data.version;
    // The project identifier is a lookup reference, never an authentication token.
    history.replaceState(null,"",`/order?draft=${draftId}`);
    try { sessionStorage.removeItem(WIZARD_STORAGE_KEY); } catch {}
    const message=$("#save-status");
    if (message) {
      message.textContent="Design saved privately. You can resume it using this page or from your account. ";
      const link=document.createElement("a");
      link.href="/account";
      link.textContent="Go to your projects ↗︎";
      message.append(link);
    }
  } catch(error) {
    report(error);
  } finally {
    button.disabled=false;
  }
}
async function restoreDraft() {
  const candidate=new URLSearchParams(location.search).get("draft");
  if(!candidate) return;
  if(!isUuid(candidate)){report(Error("Invalid draft link."));return;}
  try {
    const saved=await api(`drafts/${candidate}`);
    if(saved?.id!==candidate || !Number.isSafeInteger(saved?.version) || !saved?.input)
      throw Error("The studio could not load this saved design.");
    draftId=saved.id;
    draftVersion=saved.version;
    input=normalize(saved.input);
    selectedTier = minimumTier(input.template) || "starter";
    packageId = null;
    // Never up-sell a saved Starter draft into Signature or Premium.
    if (!activePackagesForTier(selectedTier).length) throw Error("This saved design has no supported package.");
    syncPackage();
    files=[];
    uploaded=[];
    step=4;
    draw();
    const info=$("#save-status");
    if(info) info.textContent="Saved design loaded. You can change the earlier steps and save again.";
  } catch(error) {
    if(error?.status===401) {
      authForm(app,restoreDraft);
    } else {
      draw();
      report(error);
    }
  }
}
const params = new URLSearchParams(location.search);
const requestedTier = params.get("tier");
if (requestedTier === "premium") window.location.replace(AWE_CUSTOM_URL);
else if (requestedTier === "starter" || requestedTier === "signature") {
  selectedTier = requestedTier;
  syncPackage();
  const eligible = templatesForTier(requestedTier);
  if (eligible.length) setTemplate(eligible[0].id);
  step = 1;
} else if (!params.has("draft")) {
  restoreWizard();
}
// Explicit tier and template links take precedence over session progress.
const requestedTemplate = params.get("template");
if (requestedTemplate && selectedTier &&
    templatesForTier(selectedTier).some(t => t.id === requestedTemplate)) {
  setTemplate(requestedTemplate);
}
draw();
await restoreDraft();


