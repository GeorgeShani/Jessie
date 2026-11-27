import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { buildTutorInput, systemPrompt } from "../../src/ai/prompts.ts";
import { commands } from "../../src/discord/commands/definitions.ts";

const knowledge = join(import.meta.dir, "../../knowledge");

describe("system prompt", () => {
  test("carries the persona and all ten sessions", () => {
    const prompt = systemPrompt("tutor");
    expect(prompt).toContain("You are **Jessie**");
    for (let n = 1; n <= 10; n++) expect(prompt).toContain(`# Session ${n} `);
  });

  test("modes append their own rules without changing the shared prefix", () => {
    const tutor = systemPrompt("tutor");
    for (const mode of ["precheck", "recap", "faqdraft"] as const) {
      const p = systemPrompt(mode);
      expect(p.startsWith(tutor)).toBe(true); // identical prefix → cacheable
      expect(p.length).toBeGreaterThan(tutor.length);
    }
  });

  test("instructor-only playbook material never reaches the student-facing prompt", () => {
    const all = [
      readFileSync(join(knowledge, "persona.md"), "utf-8"),
      ...readdirSync(join(knowledge, "curriculum")).map((f) => readFileSync(join(knowledge, "curriculum", f), "utf-8")),
    ].join("\n");
    for (const secret of ["Miranda", "attrition", "Do not chase", "Instructor Playbook", "Part VI", "back row"])
      expect(all).not.toContain(secret);
  });

  test("each session file has a pinned idea, an acceptance line and mistakes (session 10 is the demonstration session)", () => {
    for (let n = 1; n <= 10; n++) {
      const s = readFileSync(join(knowledge, "curriculum", `session-${n}.md`), "utf-8");
      expect(s).toContain("**Pinned idea:**");
      expect(s).toContain("**Acceptance:**");
      expect(s).toContain("**Common mistakes**");
    }
  });
});

describe("buildTutorInput", () => {
  test("labels user-controlled text as data blocks", () => {
    const input = buildTutorInput({
      question: "What is a Promise?",
      author: 'Nino "the" dev',
      session: 2,
      context: [{ author: "Gio", text: "hi" }],
    });
    expect(input).toContain("<recent_channel_messages>");
    expect(input).toContain("Gio: hi");
    expect(input).toContain('<student_question author="Nino \'the\' dev">');
    expect(input).toContain("session 2");
  });
});

describe("slash commands", () => {
  test("names and descriptions fit Discord's limits", () => {
    expect(commands.map((c) => c.name).sort()).toEqual(
      ["ask", "badge", "draft-feedback", "faq", "faq-draft", "homework", "kit", "pending", "precheck", "progress", "recap", "usage"],
    );
    for (const c of commands) {
      expect(c.name.length).toBeLessThanOrEqual(32);
      expect(c.description.length).toBeLessThanOrEqual(100);
      for (const o of c.options ?? []) expect(o.description.length).toBeLessThanOrEqual(100);
    }
  });
});
