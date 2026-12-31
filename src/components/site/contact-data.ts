// The contact details published on the original portfolio draft.
export const CONTACT = {
  email: "mondokashamil@gmail.com",
  phone: "+260965200082",
  phoneDisplay: "+260 965 200 082",
  /** Opens a WhatsApp chat with a first line already written. */
  whatsapp: `https://wa.me/260965200082?text=${encodeURIComponent(
    "Hi Shamil, I'd like to talk about a project.",
  )}`,
  location: "Lusaka, Zambia",
  timezone: "CAT (UTC+2)",
  replyTime: "24–48 hours",
  github: "https://github.com/TravisXO",
  linkedin: "https://linkedin.com/in/alexander-shamil-mondoka",
  // TODO: paste your page links here; the footer icons switch on by themselves.
  facebook: "",
  instagram: "",
};

/** What the form lets people pick, matching the four services. */
export const SERVICE_OPTIONS = [
  "Website Development",
  "AI Integration",
  "SEO + AEO",
  "Custom Software",
  "Something else",
] as const;
