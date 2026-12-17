import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateTokenDocument, validateTokenText } from "../scripts/validate-tokens.mjs";

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const schema = await readJson("../schema/design-tokens.schema.json");
const canonical = await readJson("../tokens.json");
const copy = () => structuredClone(canonical);

test("the canonical token document validates", () => {
  assert.doesNotThrow(() => validateTokenDocument(canonical, schema));
});

test("malformed token JSON is rejected with a parse error", async () => {
  const malformed = await readFile(new URL("./fixtures/malformed.json", import.meta.url), "utf8");
  assert.throws(() => validateTokenText(malformed, schema), /valid JSON/);
});

test("schema-invalid token values are rejected", () => {
  const tokens = copy();
  tokens.primitives.colors["light/bg"].value = "not-a-color";

  assert.throws(() => validateTokenDocument(tokens, schema), /schema validation failed/);
});

test("non-negative design dimensions reject negative radii", () => {
  const tokens = copy();
  tokens.primitives.radius["radius/sm"].value = -1;

  assert.throws(() => validateTokenDocument(tokens, schema), /schema validation failed/);
});

test("semantic colors require both light and dark aliases", () => {
  const tokens = copy();
  delete tokens.semantic.colors["color/bg/canvas"].dark;

  assert.throws(() => validateTokenDocument(tokens, schema), /schema validation failed/);
});

test("unknown primitive aliases are rejected", () => {
  const tokens = copy();
  tokens.semantic.colors["color/bg/canvas"].light.ref = "primitives.colors.light/missing";

  assert.throws(() => validateTokenDocument(tokens, schema), /unknown primitive reference/);
});

test("semantic aliases cannot form cycles", () => {
  const tokens = copy();
  tokens.semantic.colors["color/bg/canvas"].light.ref = "semantic.colors.color/bg/surface";
  tokens.semantic.colors["color/bg/surface"] = {
    type: "color",
    light: { ref: "semantic.colors.color/bg/canvas" },
    dark: { ref: "primitives.colors.dark/bg" },
  };

  assert.throws(() => validateTokenDocument(tokens, schema), /cyclic alias/);
});

test("the canonical source has no domain-label palette or incomplete display style", () => {
  assert.equal("labels" in canonical.semantic, false);
  assert.equal(Object.keys(canonical.semantic.colors).some((name) => name.includes("label")), false);
  assert.equal("display" in canonical.semantic.typography, false);
});
