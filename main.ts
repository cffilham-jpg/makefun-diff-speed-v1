import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setFlagsFromString } from 'node:v8';

setFlagsFromString('--no-incremental-marking');
const { run } = await import('./solve.js');
const source = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const cases = JSON.parse(readFileSync(join(source, 'cases.json'), 'utf8'));
const answers = cases.map((entry: { input: { old: string; new: string } }) => run(entry.input));
writeFileSync(join(destination, 'answers.json'), JSON.stringify(answers));
