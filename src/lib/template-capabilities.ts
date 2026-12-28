import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Derives what a template actually supports by inspecting its own HTML/JS/data.
 * Used by the template detail page so it never advertises a feature the
 * template does not implement.
 */
export type TemplateCapabilities = {
  hasVideoOpening: boolean;
  hasAnimatedOpening: boolean;
  rsvp: boolean;
  wishes: boolean;
  countdown: boolean;
  music: boolean;
  voice: boolean;
  maps: boolean;
  calendar: boolean;
  contacts: boolean;
  dua: boolean;
  eventCount: number;
  guestSees: string[];
  features: string[];
};

const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;

async function readIfExists(file: string): Promise<string> {
  try {
    return await fs.readFile(file, "utf8");
  } catch {
    return "";
  }
}

export async function getTemplateCapabilities(id: string): Promise<TemplateCapabilities> {
  if (!TEMPLATE_ID_RE.test(id)) {
    return emptyCapabilities();
  }
  const root = path.resolve(process.cwd(), "public", "templates", id);
  const [html, invite, audio, data] = await Promise.all([
    readIfExists(path.join(root, "index.html")),
    readIfExists(path.join(root, "js", "invite.js")),
    readIfExists(path.join(root, "js", "audio.js")),
    readIfExists(path.join(root, "data", "invitation.js")),
  ]);
  const js = invite + "\n" + audio;
  const all = html + "\n" + js + "\n" + data;

  const hasVideoOpening = /opening-trailer|openingTrailer|trailer\.mp4/i.test(html);
  const hasAnimatedOpening =
    hasVideoOpening || /id=["']gate|id=["']cover|door|envelope|wax|scratch/i.test(html + invite);
  const rsvp = /id=["']?rs(?:vp)?["']|rsvp\.enabled|Will you join us/i.test(all);
  const wishes = /id=["']?wish|wishes\.enabled|Write your wish/i.test(all);
  const countdown = /id=["']?cd["']|Counting the days|countdown/i.test(all);
  const music = /songBtn|playSong|InviteAudio/i.test(all);
  const voice = /voiceBtn|playVoice|voiceFrom/i.test(all);
  const maps = /Get directions|maps\.google|showMapEmbed/i.test(all);
  const calendar = /Add to calendar|calendar\.google/i.test(all);
  const contacts = /class=["']ctc|For assistance|contacts\s*:\s*\[/i.test(all);
  const dua = /class=["']dua|class=["']bis|bismillah/i.test(all);

  // Count event entries in the template's own data file (reliable upper bound).
  const eventsBlock = /events\s*:\s*\[([\s\S]*?)\]\s*,?\s*(?:contacts|dua|audio|rsvp|wishes)/.exec(data);
  const eventCount = eventsBlock
    ? (eventsBlock[1].match(/\{\s*(?:kind|date|title|name)\s*:/g) || []).length
    : (data.match(/\{\s*kind\s*:/g) || []).length;

  const guestSees: string[] = [hasVideoOpening ? "An opening video that plays on tap" : "An animated opening reveal"];
  guestSees.push("Your names, families and invitation message");
  if (eventCount > 0) guestSees.push(`${eventCount} event ${eventCount === 1 ? "page" : "pages"} with dates, times and venues`);
  if (maps) guestSees.push("Directions to each venue on Google Maps");
  if (calendar) guestSees.push("Add-to-calendar links for every function");
  if (countdown) guestSees.push("A live countdown to the celebration");
  if (rsvp) guestSees.push("An RSVP form for guests to reply");
  if (wishes) guestSees.push("A guest wishes and prayers section");
  if (contacts) guestSees.push("Family contact numbers with Call and WhatsApp buttons");
  if (music) guestSees.push("Background music with on/off controls");
  if (voice) guestSees.push("A separate family voice message control");
  if (dua) guestSees.push("A dua and blessing to close the invitation");
  guestSees.push("A mobile-first layout that works on any phone");

  const features: string[] = [hasVideoOpening ? "Video opening" : "Animated opening"];
  if (music || voice) features.push(music && voice ? "Music & voice note" : music ? "Background music" : "Family voice message");
  const timeFeatures: string[] = [];
  if (countdown) timeFeatures.push("Countdown");
  if (calendar) timeFeatures.push("Calendar");
  if (timeFeatures.length) features.push(timeFeatures.join(" & "));
  const replyFeatures: string[] = [];
  if (rsvp) replyFeatures.push("RSVP");
  if (wishes) replyFeatures.push("Wishes");
  if (replyFeatures.length) features.push(replyFeatures.join(" & "));
  if (maps) features.push("Google Maps");
  if (contacts) features.push("Family contacts");
  if (dua) features.push("Dua & verses");
  features.push("Mobile-first layout");

  return {
    hasVideoOpening,
    hasAnimatedOpening,
    rsvp,
    wishes,
    countdown,
    music,
    voice,
    maps,
    calendar,
    contacts,
    dua,
    eventCount,
    guestSees,
    features,
  };
}

function emptyCapabilities(): TemplateCapabilities {
  return {
    hasVideoOpening: false,
    hasAnimatedOpening: false,
    rsvp: false,
    wishes: false,
    countdown: false,
    music: false,
    voice: false,
    maps: false,
    calendar: false,
    contacts: false,
    dua: false,
    eventCount: 0,
    guestSees: [],
    features: ["Mobile-first layout"],
  };
}
