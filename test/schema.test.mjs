import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import Ajv2020 from "ajv/dist/2020.js";

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

test("the initial token example conforms to the versioned schema", async () => {
  const [schema, example] = await Promise.all([
    readJson("../schema/design-tokens.schema.json"),
    readJson("../tokens.example.json"),
  ]);
  const validate = new Ajv2020({ allErrors: true }).compile(schema);

  assert.equal(validate(example), true, JSON.stringify(validate.errors, null, 2));
});
