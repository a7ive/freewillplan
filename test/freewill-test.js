// node test/freewill-test.js : a rule is binding until it has killed her, then she elects, and learns the better way
const assert = require('assert'); const fs = require('fs'); const os = require('os'); const { createFreeWill, situation } = require('../src/freewill'); const file = `${os.tmpdir()}/fw-${process.pid}.jsonl`; let t = 1e6; let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 } // the same draws every run
const mk = () => createFreeWill({ file, now: () => t, rnd })
const W = mk(); const ways = ['run', 'fight']; for (let i = 0; i < 5; i++) { assert.equal(W.elect('no weapon', 'melee', ways), 'run'); t += 40_000 } // never killed her: binding
assert.equal(W.elect('no weapon', 'melee', ways), 'run'); W.death(); t += 1000; let other = 0; for (let i = 0; i < 40; i++) { other += W.elect('no weapon', 'melee', ways) === 'fight'; t += 40_000 } assert(other > 0, 'after a death the other way gets a chance'); assert.equal(W.elect('no weapon', 'archers', ways), 'run', 'other situations stay as they were'); t += 40_000
const V = mk(); assert(V.record()['no weapon|melee'].run.died === 1, 'all bots share the record')
// a world where running kills 60% and fighting 10%: she should end up fighting
let f = 0; for (let i = 0; i < 300; i++) { const w = V.elect('low health', 'melee', ways); if (i >= 200) f += w === 'fight'; if (rnd() < (w === 'run' ? 0.6 : 0.1)) V.death(); t += 40_000 } assert(f > 85, `chose the better way ${f}/100`)
assert.equal(situation(['creeper', 'zombie', 'zombie']), 'creeper crowd'); assert.equal(situation(['skeleton'], { armed: false }), 'archers, no weapon'); fs.unlinkSync(file); console.log(`ok (better way chosen ${f} of the last 100)`)
