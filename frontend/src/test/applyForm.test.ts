import { describe, expect, it } from "vitest";
import { TRACKS, trackById } from "@/content/apply";
import {
  emptyValues, fromQuery, isEmail, isHttpUrl, stepOf, toPayload, validateAll, validateAnswers, validatePerson, type Values,
} from "@/lib/applyForm";

const company = trackById("company")!;
const diaspora = trackById("diaspora")!;

const filled = (v: Partial<Values> = {}): Values => ({
  ...emptyValues(), full_name: "Mona Ali", email: "mona@example.com", country: "Egypt", organisation: "Nile Co", consent: true, ...v,
});

describe("person step", () => {
  it("asks for name, email, country and organisation", () => {
    expect(validatePerson(company, emptyValues())).toEqual({ full_name: "required", email: "required", country: "required", organisation: "required" });
  });
  it("does not ask personal tracks for an organisation", () => {
    expect(validatePerson(diaspora, filled({ organisation: "" }))).toEqual({});
  });
  it("rejects a bad email", () => {
    expect(validatePerson(company, filled({ email: "mona@" })).email).toBe("badEmail");
    expect(isEmail("a@b.co")).toBe(true);
  });
});

describe("track questions", () => {
  it("requires the company answers and at least one offer and need", () => {
    const e = validateAnswers(company, filled());
    expect(e).toMatchObject({ "answers.sector": "required", "answers.offer": "pickOne", "answers.need": "pickOne", "answers.goal": "required" });
    expect(e["answers.size"]).toBeUndefined();
  });
  it("checks links only when something is typed", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("example.com")).toBe(false);
    const v = filled({ answers: { sector: "Finance", offer: ["Technology"], need: ["Talent"], goal: "x", website: "nope" } });
    expect(validateAnswers(company, v)["answers.website"]).toBe("badUrl");
    v.answers.website = "";
    expect(validateAnswers(company, v)["answers.website"]).toBeUndefined();
  });
  it("needs consent before sending", () => {
    expect(validateAll(diaspora, filled({ consent: false, answers: { field: "x", interests: ["Invest"], goal: "y" } }))).toEqual({ consent: "mustConsent" });
  });
});

describe("payload", () => {
  it("sends chips as arrays and drops empty text answers", () => {
    const v = filled({ answers: { sector: "Finance", offer: ["Technology"], need: ["Talent"], goal: " build ", website: "  " } });
    const p = toPayload(company, v, "ar");
    expect(p).toMatchObject({ type: "company", language: "ar", consent: true, email: "mona@example.com" });
    expect(p.answers).toEqual({ sector: "Finance", offer: ["Technology"], need: ["Talent"], goal: "build" });
  });
  it("sends an empty array for an optional multi-choice left blank", () => {
    const investor = trackById("investor")!;
    expect(toPayload(investor, filled(), "en").answers.stages).toEqual([]);
  });
});

describe("prefill from the home page match widget", () => {
  it("keeps only values the track offers", () => {
    expect(fromQuery(company, "?offer=Technology,Nonsense&need=Distribution")).toEqual({ offer: ["Technology"], need: ["Distribution"] });
    expect(fromQuery(diaspora, "?offer=Technology")).toEqual({});
  });
});

describe("steps", () => {
  it("maps an error key to the step that shows it", () => {
    expect(stepOf("email")).toBe(0);
    expect(stepOf("answers.goal")).toBe(1);
    expect(stepOf("consent")).toBe(2);
  });
  it("has ten tracks", () => { expect(TRACKS).toHaveLength(10); });
});
