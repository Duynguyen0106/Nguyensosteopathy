/**
 * Print a typed EducationArticle stub for a new GOsC-aligned CPD activity.
 * Does not write files — paste the stub into src/lib/education.ts.
 *
 * Usage:
 *   node scripts/scaffold-cpd-activity.mjs my-activity-slug
 *   npm run education:cpd-scaffold -- my-activity-slug
 */

const slugArg = process.argv[2];

if (!slugArg || slugArg.startsWith("-")) {
  console.error(
    "Usage: node scripts/scaffold-cpd-activity.mjs <slug>\n" +
      "Example: node scripts/scaffold-cpd-activity.mjs peer-case-discussion",
  );
  process.exit(1);
}

const slug = slugArg
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, "-")
  .replace(/^-+|-+$/g, "");

if (!slug) {
  console.error("Slug must contain letters or numbers.");
  process.exit(1);
}

const title = slug
  .split("-")
  .filter(Boolean)
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(" ");

const stub = `  {
    slug: "${slug}",
    track: "cpd",
    title: "${title}",
    summary:
      "TODO: one or two sentences on what the osteopath will learn and how it maps to GOsC.",
    status: "published",
    // provider: "TODO",
    // hoursLabel: "1 hour",
    // completedOn: "TODO",
    // relatedCredentialId: "TODO",
    // relatedServiceSlug: "TODO",
    // pdfPath: "/education/cpd/${slug}.pdf",
    gosc: {
      opsThemes: ["B"],
      suggestedHours: 1,
      learningMode: "individual",
      activityKind: "elearning",
      contributesTo: ["hours-cycle", "ops-themes", "reflective-records"],
      badgeLabel: "TODO badge",
    },
    sections: [
      {
        heading: "Learning outcomes",
        body: "TODO: what the reader should be able to do after this activity.",
      },
      {
        heading: "Core content",
        body: "TODO: teaching points. Keep original clinic voice; do not paste third-party manuals.",
      },
      {
        heading: "How to log this for GOsC",
        body: "Record the date, honest hours spent, OPS themes, what you learned, and how practice will change. Solo reading is usually individual CPD — add peer discussion if you need learning-with-others hours.",
      },
      {
        heading: "Reflection prompts",
        body: "What changed in your clinical thinking? What will you do differently next week? What further CPD does this point to?",
      },
    ],
    faqs: [
      {
        question: "Does completing this page auto-satisfy GOsC requirements?",
        answer:
          "No. You claim only the time you spent, keep your own reflective record, and complete Peer Discussion Review with a peer near the end of your cycle.",
      },
    ],
    caveats: [
      "This site does not accredit CPD and does not replace your portfolio or Peer Discussion Review.",
      "Not patient treatment advice.",
    ],
  },`;

console.log(`// Paste into educationArticles in src/lib/education.ts\n`);
console.log(stub);
console.log(
  `\n// Then: confirm CpdSchemePanel coverage, add optional PDF under public/education/cpd/, run npm run test:cpd`,
);
