import type { Database, DatabaseStatement } from "../../db/types";
import {
  educationalAccess,
  skillsUpskilling,
  womenEmpowerment,
  entrepreneurship,
  healthcare,
  artCultureHeritage,
  environmentSustainability,
  disasterResponse,
  legalAidHumanRights,
  sportsDevelopment,
} from "../thematic-content";

// Apply this requested editorial update once, retaining later admin changes.
export async function updateEducationAndSkills(db: Database) {
  await applyThematicUpdate(
    db,
    "thematic-education-skills-2026-10-28",
    [educationalAccess, skillsUpskilling],
    -2,
  );
}

export async function updateWomenEnterpriseAndHealth(db: Database) {
  await applyThematicUpdate(
    db,
    "thematic-women-enterprise-health-2026-10-29",
    [womenEmpowerment, entrepreneurship, healthcare],
    0,
  );
}

export async function updateCultureEnvironmentReliefRightsAndSports(
  db: Database,
) {
  await applyThematicUpdate(
    db,
    "thematic-culture-environment-relief-rights-sports-2026-10-29",
    [
      artCultureHeritage,
      environmentSustainability,
      disasterResponse,
      legalAidHumanRights,
      sportsDevelopment,
    ],
    3,
    "sustainable-development-goals",
  );
}

async function applyThematicUpdate(
  db: Database,
  version: string,
  areas: { slug: string; title: string; summary: string; body: string }[],
  firstSort: number,
  followingSlug?: string,
) {
  if (
    await db.prepare("SELECT id FROM settings WHERE id=?").bind(version).first()
  )
    return;
  const timestamp = new Date().toISOString();
  const statements: DatabaseStatement[] = [];
  for (const [index, area] of areas.entries()) {
    const existing = await db
      .prepare("SELECT * FROM content WHERE kind='program' AND slug=?")
      .bind(area.slug)
      .first<{ id: string }>();
    if (existing) {
      statements.push(
        db
          .prepare(
            "INSERT OR IGNORE INTO content_revisions(id,content_id,snapshot,user_id,created_at) VALUES(?,?,?,NULL,?)",
          )
          .bind(
            `${version}:${existing.id}`,
            existing.id,
            JSON.stringify(existing),
            timestamp,
          ),
      );
      statements.push(
        db
          .prepare(
            "UPDATE content SET title=?,summary=?,body=?,category=?,sort=?,source='',updated_at=? WHERE id=?",
          )
          .bind(
            area.title,
            area.summary,
            area.body,
            "Thematic Areas",
            index + firstSort,
            timestamp,
            existing.id,
          ),
      );
    } else {
      statements.push(
        db
          .prepare(
            "INSERT OR IGNORE INTO content(id,kind,slug,title,summary,body,image,category,status,sort,data,source,published_at,created_at,updated_at) VALUES(?,'program',?,?,?,?,?,'Thematic Areas','published',?,?,'',?,?,?)",
          )
          .bind(
            `program-${area.slug}`,
            area.slug,
            area.title,
            area.summary,
            area.body,
            area.slug === "entrepreneurship"
              ? "/images/women-skill-training.jpeg"
              : area.slug === "disaster-response-humanitarian-relief"
                ? "/images/focus/from-local-to.jpeg"
                : "/images/focus/youth-education.jpeg",
            index + firstSort,
            JSON.stringify({
              icon:
                area.slug === "entrepreneurship"
                  ? "Sprout"
                  : area.slug === "disaster-response-humanitarian-relief"
                    ? "HeartHandshake"
                    : "BookOpen",
            }),
            timestamp,
            timestamp,
            timestamp,
          ),
      );
    }
  }
  if (followingSlug) {
    statements.push(
      db
        .prepare("UPDATE content SET sort=? WHERE kind='program' AND slug=?")
        .bind(firstSort + areas.length, followingSlug),
    );
  }
  statements.push(
    db
      .prepare(
        "INSERT OR IGNORE INTO settings(id,value,updated_at) VALUES(?,?,?)",
      )
      .bind(version, "true", timestamp),
  );
  await db.batch(statements);
}
