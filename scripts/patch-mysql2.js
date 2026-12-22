'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Directus 9.11.0 expects DB_CLIENT="mysql" (Client_MySQL in Knex),
 * while modern MySQL 8+ uses caching_sha2_password which the legacy `mysql`
 * package does not support. This postinstall patch switches Knex's MySQL
 * dialect to load `mysql2` while keeping Client_MySQL intact.
 */
const target = path.join(
  __dirname,
  '..',
  'node_modules',
  'knex',
  'lib',
  'dialects',
  'mysql',
  'index.js'
);

if (!fs.existsSync(target)) {
  console.warn('[patch-mysql2] knex mysql dialect not found, skipping:', target);
  process.exit(0);
}

const content = fs.readFileSync(target, 'utf8');
if (content.includes("require('mysql2')")) {
  console.log('[patch-mysql2] knex mysql dialect already patched for mysql2.');
  process.exit(0);
}

const updated = content.replace("return require('mysql');", "return require('mysql2');");
if (updated === content) {
  console.warn('[patch-mysql2] expected require("mysql") line not found in:', target);
  process.exit(1);
}

fs.writeFileSync(target, updated, 'utf8');
console.log('[patch-mysql2] Successfully patched knex mysql dialect to use mysql2.');
