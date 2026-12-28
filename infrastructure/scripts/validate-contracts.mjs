import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function checkPointer(doc, pointer, filePath) {
  if (!pointer) return;
  const parts = pointer.replace(/^#\//, '').split('/');
  let current = doc;
  for (const part of parts) {
    if (current && typeof current === 'object' && Object.prototype.hasOwnProperty.call(current, part)) {
      current = current[part];
    } else {
      throw new Error(`Broken JSON pointer "${pointer}" in ${filePath}`);
    }
  }
}

function checkRefs(node, baseFile, state = { count: 0 }) {
  if (!node || typeof node !== 'object') return state.count;
  if (typeof node.$ref === 'string') {
    const [filePart, pointerPart] = node.$ref.split('#');
    const targetPath = filePart ? path.resolve(path.dirname(baseFile), filePart) : baseFile;
    if (!existsSync(targetPath)) {
      throw new Error(`Missing $ref target "${node.$ref}" referenced from ${baseFile}`);
    }
    const targetDoc = readJson(targetPath);
    checkPointer(targetDoc, pointerPart ? `#/${pointerPart.replace(/^\//, '')}` : '', targetPath);
    state.count += 1;
  }
  for (const value of Object.values(node)) {
    checkRefs(value, baseFile, state);
  }
  return state.count;
}

const jsonFiles = [
  'package.json',
  'turbo.json',
  'packages/shared-config/package.json',
  'packages/shared-config/tsconfig/base.json',
  'packages/shared-config/tsconfig/node.json',
  'packages/shared-config/tsconfig/web.json',
  'contracts/openapi/openapi.json',
  'contracts/asyncapi/asyncapi.json',
  'contracts/json-schema/common/primitives.schema.json',
  'contracts/json-schema/common/problem-details.schema.json',
  'contracts/json-schema/common/pagination.schema.json',
  'contracts/json-schema/common/event-envelope.schema.json',
  'services/core-ts/package.json',
  'services/core-ts/tsconfig.json',
  'services/core-ts/tsconfig.build.json',
  'services/core-ts/.prettierrc.json',
  'apps/web-pwa/package.json',
  'apps/web-pwa/tsconfig.json',
  'apps/web-pwa/.prettierrc.json',
];

for (const file of jsonFiles) {
  readJson(file);
}
console.log(`JSON parse OK (${jsonFiles.length} files)`);

const openApiPath = path.resolve('contracts/openapi/openapi.json');
const openApi = readJson(openApiPath);
if (openApi.openapi !== '3.1.0') {
  throw new Error(`Expected OpenAPI 3.1.0, got ${String(openApi.openapi)}`);
}
if (openApi.jsonSchemaDialect !== 'https://json-schema.org/draft/2020-12/schema') {
  throw new Error(`Unexpected jsonSchemaDialect: ${String(openApi.jsonSchemaDialect)}`);
}
const openApiRefs = checkRefs(openApi, openApiPath);
console.log(`OpenAPI 3.1.0 structure & $ref OK (${openApiRefs} refs)`);

const asyncApiPath = path.resolve('contracts/asyncapi/asyncapi.json');
const asyncApi = readJson(asyncApiPath);
if (typeof asyncApi.asyncapi !== 'string' || !asyncApi.asyncapi.startsWith('3.')) {
  throw new Error(`Expected AsyncAPI 3.x, got ${String(asyncApi.asyncapi)}`);
}
const asyncApiRefs = checkRefs(asyncApi, asyncApiPath);
console.log(`AsyncAPI ${asyncApi.asyncapi} structure & $ref OK (${asyncApiRefs} refs)`);

const schemaFiles = [
  'contracts/json-schema/common/primitives.schema.json',
  'contracts/json-schema/common/problem-details.schema.json',
  'contracts/json-schema/common/pagination.schema.json',
  'contracts/json-schema/common/event-envelope.schema.json',
];

for (const schemaFile of schemaFiles) {
  const fullPath = path.resolve(schemaFile);
  const schema = readJson(fullPath);
  if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') {
    throw new Error(`Expected Draft 2020-12 $schema in ${schemaFile}`);
  }
  const refs = checkRefs(schema, fullPath);
  console.log(`JSON Schema Draft 2020-12 OK: ${schemaFile} (${refs} refs)`);
}
