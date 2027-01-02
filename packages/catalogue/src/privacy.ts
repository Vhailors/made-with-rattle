import type { Site } from "./error-settings";
import { CONTACT_EMAIL } from "./types";

// The words of both privacy pages. Each app sets them in its own design and
// prints who runs the site under the first heading. Every sentence says what
// the code does, so change the two together.
export const PRIVACY_UPDATED = "2027-01-02";

// The regulation the pages cite, on the EU's own site.
export const GDPR_URL = "https://eur-lex.europa.eu/eli/reg/2016/679/oj";

export type PrivacySection = {
  title: string;
  /** Where a link to this section lands. */
  id?: string;
  paragraphs: readonly string[];
  list?: readonly { term: string; meaning: string }[];
};

const LEDGER_ONLY: readonly PrivacySection[] = [
  {
    title: "What stays on your device",
    paragraphs: [
      "Your first proof in 14 days keeps your progress and your Day 1 sentence in your browser's storage. They are never sent to us, and clearing the site's data in your browser removes them. A function you paste there is compared in your browser and is not sent either.",
      "If you let the site feel your phone being shaken, the motion readings are used on your phone and go no further.",
    ],
  },
];

export function privacySections(site: Site): readonly PrivacySection[] {
  return [
    {
      title: "Visiting the site",
      paragraphs: [
        `${site} has no accounts, no payments, no ads and no cookies.`,
        "Your browser sends its IP address and its name and version with every request. Vercel, which hosts the site, uses them to deliver the page and to stop attacks. Legal basis: Art. 6 (1) (f) GDPR, our interest in running a safe site.",
      ],
    },
    {
      title: "Counting visits",
      paragraphs: [
        "We count how many visits come from AI answer engines and how often AI and search crawlers read a page. We keep a daily total for each engine and page. It holds no IP address, no browser details and no identifier, so it cannot be traced to you. If your browser sends Do Not Track or Global Privacy Control, your visit is not counted. Apart from presses on the corner sticker, described below, we use no other analytics.",
      ],
    },
    ...(site === "madewithrattle.com" ? LEDGER_ONLY : []),
    {
      title: "The sticker in the corner",
      id: "sticker",
      paragraphs: [
        "The sticker in the bottom corner recommends Built with Blood, another site of ours. When you press Hide, your browser's storage keeps the moment it may come back, 30 days later. That moment is never sent to us, and clearing the site's data in your browser removes it.",
        `When you press Open, your browser tells raijuna.com, our own site, that someone went from ${site} to Built with Blood. raijuna.com adds one to that day's number and stores no IP address, no browser details and no identifier. To stop abuse, it counts the presses from one IP address for one minute, in memory only. Legal basis: Art. 6 (1) (f) GDPR, our interest in knowing whether the sticker is of use.`,
      ],
    },
    {
      title: "Error reports",
      paragraphs: [
        "When something on the site breaks, a technical report goes to Sentry, which stores it in the EU. It holds the error, the page's address without anything after a question mark, and your browser's name and version. Sentry is set not to keep your IP address. Reports are deleted within 90 days. Legal basis: Art. 6 (1) (f) GDPR, our interest in repairing faults.",
      ],
    },
    {
      title: "Writing to us",
      id: "messages",
      paragraphs: [
        "When you press Send message, the contact panel sends us your email address, the subject you picked, your message and the address of the page you wrote from. We use them to read your message, to answer you and, if you ask, to list your project. An email you write to us yourself is used in the same way. Legal basis: Art. 6 (1) (f) GDPR, our interest in answering you.",
        ...(site === "madewithrattle.com"
          ? ["If you ask about the weekly email launch, we count your request and use your address to notify you once when it starts. This does not subscribe you. You can withdraw your consent by writing to us at any time. Legal basis: Art. 6 (1) (a) GDPR, your consent."]
          : []),
        `The panel sends your message to raijuna.com, our own site, which mails it to one mailbox, ${CONTACT_EMAIL}, hosted by Namecheap. We store it in no database and send no automatic reply. To stop spam, raijuna.com counts the messages from one IP address for ten minutes, in memory only.`,
        "The mailbox deletes nothing by itself: a message stays there until we delete it by hand, which we do when you ask. Resend, the service that delivers the message, keeps its own copy for 30 days.",
      ],
    },
    {
      title: "Listed projects",
      paragraphs: [
        "The catalogue describes public GitHub repositories. That includes the repository's address, which names its owner's GitHub account, and text, pictures and figures the owner published there. Legal basis: Art. 6 (1) (f) GDPR, our interest in showing what is made with Rattle. If a project is yours and you want its entry corrected or removed, write to us.",
      ],
    },
    {
      title: "Who works for us",
      paragraphs: [
        "These companies handle data for us. Where data leaves the EU, it does so under the EU–US Data Privacy Framework or the EU standard contractual clauses.",
      ],
      list: [
        { term: "Vercel", meaning: "hosting" },
        { term: "Neon", meaning: "the database with the catalogue and the daily totals" },
        { term: "Sentry", meaning: "error reports" },
        { term: "Resend", meaning: "delivering messages from the contact panel" },
        { term: "Namecheap", meaning: "our mailbox" },
      ],
    },
    {
      title: "Your rights",
      paragraphs: [
        "You may ask for access to your data, its correction, its deletion, a limit on its use or a copy of it, and you may object to our use of it. Write to the address above.",
        "You may also complain to a data protection authority: in Poland the President of the Personal Data Protection Office (UODO), or the authority of the EU country you live in.",
      ],
    },
  ];
}
