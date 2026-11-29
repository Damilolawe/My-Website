// Independent outbound-link policy for preview sites.
//
// Previews may link to Awe Concepts, maps, social profiles and independent
// third-party booking / ordering / ticketing platforms. Any other absolute
// link is treated as a link to the business's own website and is forbidden.
// This module only DETECTS links; it never rewrites them, so a failing check
// has to be fixed in the site's source.
const allowed = [
  "aweconcepts.com",
  // Attribution licenses, independent links and community destinations
  "commons.wikimedia.org", "creativecommons.org", "discord.com", "direct.me",
  // maps
  "maps.app.goo.gl", "goo.gl", "maps.google.com", "maps.apple.com",
  // social and review profiles
  "instagram.com", "facebook.com", "tiktok.com", "youtube.com", "youtu.be", "threads.net",
  "linkedin.com", "x.com", "twitter.com", "pinterest.com", "yelp.com", "behance.net", "vimeo.com",
  // reservations, appointments, tickets
  "resy.com", "opentable.com", "exploretock.com", "sevenrooms.com", "eventbrite.com", "dice.fm", "ticketmaster.com",
  "as.me", "acuityscheduling.com", "calendly.com", "vagaro.com", "booksy.com", "styleseat.com",
  "mindbodyonline.com", "momence.com", "glossgenius.com", "fresha.com", "book.squareup.com",
  "nysbdc.ecenterdirect.com",
  // independent ordering platforms
  "order.online", "doordash.com", "ubereats.com", "grubhub.com", "seamless.com", "toasttab.com",
  "ezcater.com", "caviar.com", "chownow.com", "ddsemenu.com", "slicelife.com", "toast.app", "bakesy.shop",
  // app stores and community platforms
  "apps.apple.com", "play.google.com", "discord.gg",
  // independent press coverage
  "forbes.com", "secretnyc.co", "timeout.com", "eater.com", "nytimes.com", "qns.com", "queenspost.com", "gbnews24.com",
  "hobokengirl.com", "destinationjerseycity.com", "jcfamilies.com", "brooklynpaper.com", "bkmag.com", "grubstreet.com", "afrotech.com",
  "theinfatuation.com", "patch.com", "gothamist.com", "amny.com", "newyorker.com", "nypost.com", "brownstoner.com",
  "untappedcities.com", "michelin.com", "guide.michelin.com", "bonappetit.com", "foodandwine.com", "thrillist.com",
  // streaming, music, video and creator-support platforms (performer/comedian concepts)
  "spotify.com", "music.apple.com", "podcasts.apple.com", "tidal.com", "soundcloud.com", "audiomack.com", "bandcamp.com",
  "tubitv.com", "tubi.tv", "twitch.tv", "patreon.com", "cameo.com",
  // Official third-party streaming networks for creator show links
  "paramountplus.com", "bet.com", "bet.plus", "fuse.tv", "primevideo.com", "hbomax.com", "iheart.com", "audioboom.com", "penguinrandomhouse.com",
  // independent merch / print-on-demand and live-comedy ticketing platforms
  "creator-spring.com", "teespring.com", "bonfire.com", "etix.com", "ticketsauce.com", "seatgeek.com", "bandsintown.com",
  "bigcartel.com", "partiful.com", "imdb.com",
];
const domainIs = (host, suffix) => host === suffix || host.endsWith("." + suffix);

export function isAllowedOutbound(href) {
  if (!/^https?:\/\//i.test(href)) return true; // relative, anchors, tel:, mailto:
  let url;
  try { url = new URL(href.replace(/&amp;/g, "&")); } catch { return false; }
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");
  if (host === "google.com" && url.pathname.startsWith("/maps")) return true;
  // Specific owner-requested Fat Boy Finesse concept uses its creator's existing
  // merch and podcast platforms. No general business-website exemption is made.
  if (host === "fat-boy-finesse-shop.fourthwall.com") return true;
  if (host === "gumroad.com" && url.pathname === "/l/brQatd") return true;
  if (host === "linktr.ee" && url.pathname.replace(/\/$/, "") === "/waltjennette") return true;
  if (host === "podcasts.apple.com" && url.pathname.includes("/the-take-notes-podcast/id1804733952")) return true;
  if (host === "creators.spotify.com" && url.pathname.startsWith("/pod/profile/fat-boy-finesse")) return true;
  // Owner-requested independent performer concepts (preview/kevonstage, tony-baker,
  // keenan-baker, tahir-moore, roxxy-haze, ice-mcgowan). Per the owner's request these
  // concepts do NOT link to the performers' own official websites or personal link hubs
  // (kevonstage.com, tonybakercomedy.com, keenanbaker.com, roxxyhaze.com,
  // iykyk.com/roxxyhaze, linktr.ee/tahirmoore). Only independent storefronts and local
  // comedy-venue ticketing pages are exempted here.
  const performerHosts = new Set([
    "kevonstage.myshopify.com",
    "roxxyhaze.square.site",
    "micdropcomedychandler.com", "micdropcomedyplano.com", "micdropcomedysandiego.com",
  ]);
  if (performerHosts.has(host)) return true;
  // Owner-requested independent creator concepts (preview/khleo-thomas, joshy-gonz,
  // patrick-cloud): a gaming-gear affiliate, a charity cause, and Patrick Cloud's
  // independent merch storefront (protectyourlight.com) — none on a general platform.
  const creatorHosts = new Set(["logi.gg", "100holehike.org", "protectyourlight.com"]);
  if (creatorHosts.has(host)) return true;
  return allowed.some(d => domainIs(host, d));
}

export function findOriginalSiteLinks(html) {
  const found = [];
  for (const m of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1/gi)) {
    if (!isAllowedOutbound(m[2])) found.push(m[2]);
  }
  return found;
}
