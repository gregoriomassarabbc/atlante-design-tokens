#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const REFERENCE_PREFIXES = {
  color: [["primitives.colors.", "colors", "color"]],
  fontFamily: [["primitives.typography.family.", "typography.family", "fontFamily"]],
  fontSize: [["primitives.typography.size.", "typography.size", "dimension"]],
  fontWeight: [["primitives.typography.weight.", "typography.weight", "fontWeight"]],
  lineHeight: [["primitives.typography.lineHeight.", "typography.lineHeight", "dimension"]],
  letterSpacing: [["primitives.typography.letterSpacing.", "typography.letterSpacing", "dimension"]],
};

function collectReferences(value, references = []) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectReferences(item, references));
  } else if (value && typeof value === "object") {
    if (typeof value.ref === "string") {
      references.push(value.ref);
    } else {
      Object.values(value).forEach((item) => collectReferences(item, references));
    }
  }
  return references;
}

function assertNoAliasCycles(document) {
  const graph = new Map();
  for (const [group, tokens] of Object.entries(document?.semantic ?? {})) {
    if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) continue;
    for (const [name, value] of Object.entries(tokens)) {
      const source = `semantic.${group}.${name}`;
      const targets = collectReferences(value)
        .map((ref) => ref.match(/^semantic\.(colors|typography)\.(.+)$/))
        .filter(Boolean)
        .map(([, targetGroup, targetName]) => `semantic.${targetGroup}.${targetName}`);
      graph.set(source, targets);
    }
  }

  const visiting = new Set();
  const visited = new Set();
  const visit = (node, trail = []) => {
    if (visiting.has(node)) {
      throw new Error(`Token document contains a cyclic alias: ${[...trail, node].join(" -> ")}`);
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const target of graph.get(node) ?? []) visit(target, [...trail, node]);
    visiting.delete(node);
    visited.add(node);
  };
  for (const node of graph.keys()) visit(node);
}

function assertPrimitiveReferencesResolve(document) {
  for (const [group, tokens] of Object.entries(document.semantic)) {
    for (const [name, token] of Object.entries(tokens)) {
      const expected = group === "colors"
        ? { light: "color", dark: "color" }
        : {
            fontFamily: "fontFamily",
            fontSize: "fontSize",
            fontWeight: "fontWeight",
            lineHeight: "lineHeight",
            letterSpacing: "letterSpacing",
          };
      for (const [field, expectedType] of Object.entries(expected)) {
        const reference = token[field]?.ref;
        if (typeof reference !== "string") continue;
        const match = REFERENCE_PREFIXES[expectedType]
          .find(([prefix]) => reference.startsWith(prefix));
        if (!match) {
          throw new Error(`Semantic token "${name}" has a reference of the wrong type at "${field}": ${reference}`);
        }
        const [, categoryPath, actualType] = match;
        const tokenName = reference.slice(match[0].length);
        const target = categoryPath.split(".").reduce((value, part) => value?.[part], document.primitives)?.[tokenName];
        if (!target) {
          throw new Error(`Semantic token "${name}" has an unknown primitive reference at "${field}": ${reference}`);
        }
        if (target.type !== actualType) {
          throw new Error(`Semantic token "${name}" reference "${reference}" must have type "${actualType}"`);
        }
      }
    }
  }
}

export function validateTokenDocument(document, schema) {
  assertNoAliasCycles(document);

  const validate = new Ajv2020({ allErrors: true }).compile(schema);
  if (!validate(document)) {
    const errors = validate.errors.map(({ instancePath, message }) => `${instancePath || "/"} ${message}`).join("; ");
    throw new Error(`Token schema validation failed: ${errors}`);
  }

  assertPrimitiveReferencesResolve(document);
}

export function validateTokenText(text, schema) {
  let document;
  try {
    document = JSON.parse(text);
  } catch (error) {
    throw new Error(`Token document is not valid JSON: ${error.message}`, { cause: error });
  }
  validateTokenDocument(document, schema);
}

async function main() {
  const inputPath = process.argv[2] ?? "tokens.json";
  const schema = JSON.parse(await readFile(new URL("../schema/design-tokens.schema.json", import.meta.url), "utf8"));
  const text = await readFile(inputPath, "utf8");
  validateTokenText(text, schema);
  console.log(`Validated ${inputPath}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
