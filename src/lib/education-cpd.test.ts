import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  educationArticles,
  getBrowsableArticlesForTrack,
  getCoveredOpsThemes,
  getCoveredSchemeElements,
  getEducationArticleByCredentialId,
  getGoscCpdActivities,
} from "@/lib/education";
import {
  GOSC_SCHEME_ELEMENTS,
  type GoscSchemeElementId,
  type OpsThemeId,
} from "@/lib/gosc-cpd";

const OPS: OpsThemeId[] = ["A", "B", "C", "D"];
const SCHEME_IDS = GOSC_SCHEME_ELEMENTS.map((el) => el.id);

describe("published CPD activities", () => {
  const published = getBrowsableArticlesForTrack("cpd");

  it("publishes the v1 scheme set", () => {
    const slugs = published.map((a) => a.slug).sort();
    assert.deepEqual(slugs, [
      "communication-and-consent",
      "cpd-log-template",
      "gosc-cpd-scheme-overview",
      "objective-activity-toolkit",
      "peer-discussion-review-prep",
      "shockwave-therapy-clinical-practice",
    ]);
  });

  it("requires gosc metadata on every published CPD article", () => {
    for (const article of published) {
      assert.ok(
        article.gosc,
        `${article.slug} is published CPD without gosc metadata`,
      );
      assert.ok(article.gosc!.opsThemes.length > 0, `${article.slug} OPS empty`);
      assert.ok(
        article.gosc!.suggestedHours > 0,
        `${article.slug} suggestedHours must be > 0`,
      );
      assert.ok(
        article.gosc!.contributesTo.length > 0,
        `${article.slug} contributesTo empty`,
      );
      assert.ok(article.gosc!.badgeLabel.trim(), `${article.slug} badge empty`);
      for (const theme of article.gosc!.opsThemes) {
        assert.ok(OPS.includes(theme), `${article.slug} bad OPS ${theme}`);
      }
      for (const id of article.gosc!.contributesTo) {
        assert.ok(
          SCHEME_IDS.includes(id as GoscSchemeElementId),
          `${article.slug} bad scheme element ${id}`,
        );
      }
    }
  });

  it("does not leave empty course-slot stubs", () => {
    const stubs = educationArticles.filter((a) =>
      a.slug.startsWith("course-slot-"),
    );
    assert.equal(stubs.length, 0);
  });
});

describe("GOsC coverage helpers", () => {
  it("lists only published CPD with gosc", () => {
    const activities = getGoscCpdActivities();
    assert.equal(activities.length, 6);
    assert.ok(activities.every((a) => a.track === "cpd" && a.gosc));
  });

  it("covers all four OPS themes", () => {
    assert.deepEqual(getCoveredOpsThemes(), ["A", "B", "C", "D"]);
  });

  it("covers core scheme elements", () => {
    const covered = new Set(getCoveredSchemeElements());
    for (const id of [
      "hours-cycle",
      "ops-themes",
      "objective-activity",
      "communication-consent",
      "reflective-records",
      "peer-discussion-review",
    ] as GoscSchemeElementId[]) {
      assert.ok(covered.has(id), `missing scheme coverage: ${id}`);
    }
  });

  it("links shockwave credential to course notes", () => {
    const notes = getEducationArticleByCredentialId("shockwave-cpd");
    assert.ok(notes);
    assert.equal(notes!.slug, "shockwave-therapy-clinical-practice");
  });
});
