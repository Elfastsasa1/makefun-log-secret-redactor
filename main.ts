// Entry point for make.fun's node22 runtime: `node main.ts`.
//
// The whole program is plain JavaScript in main.mjs. Keeping main.ts to this
// single import line keeps Node's TypeScript type-stripping pass off the hot
// path: a main.ts holding the code is parsed, stripped and compiled before a
// single byte of input is read.
import './main.mjs';
