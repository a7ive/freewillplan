// FREE WILL (owner 12-22: "There should be a free will election if a rule caused a death and it's about to repeat").
// Reflexes are fixed rules. Each time one takes over, it is noted; if she dies within 30 s of it, that rule is on record
// for that kind of situation, for every bot (rl/runs/freewill.jsonl). The next time the same rule is about to act in
// the same kind of situation she is no longer bound by it: she elects between the rule and the other things she could
// do. The votes are results: each choice is drawn by how often it has kept her alive there (Thompson sampling), so an
// untried way gets its chance and a rule that really is best wins its place back.
const fs = require('fs')
const WINDOW = 30_000
function createFreeWill ({ file, log = () => {}, bot = () => '?', now = Date.now, rnd = Math.random }) {
  const R = {} // "rule|situation" -> { choice: { n, died } }
  let off = 0; let open = []
  const add = r => { const k = `${r.rule}|${r.sit}`; const c = ((R[k] ||= {})[r.choice] ||= { n: 0, died: 0 }); c.n++; if (r.died) c.died++ }
  function read () { // everybody's results
    try { const size = fs.statSync(file).size; if (size <= off) return; const fd = fs.openSync(file, 'r'); const b = Buffer.alloc(size - off); fs.readSync(fd, b, 0, b.length, off); fs.closeSync(fd); const t = b.toString(); const e = t.lastIndexOf('\n'); if (e < 0) return; off += Buffer.byteLength(t.slice(0, e + 1)); for (const l of t.slice(0, e).split('\n')) { try { add(JSON.parse(l)) } catch {} } } catch {}
  }
  const close = (o, died) => { try { fs.appendFileSync(file, JSON.stringify({ t: now(), bot: bot(), rule: o.rule, sit: o.sit, choice: o.choice, elected: o.elected, died: died ? 1 : 0 }) + '\n') } catch {} }
  function settle () { const t = now(); const due = open.filter(o => t - o.t > WINDOW); if (due.length) { open = open.filter(o => t - o.t <= WINDOW); due.forEach(o => close(o, false)) } read() }
  const gamma = k => { let x = 0; for (let i = 0; i < k; i++) x -= Math.log(1 - rnd()); return x }
  const beta = (a, b) => { const x = gamma(Math.min(a, 150)); return x / (x + gamma(Math.min(b, 150))) }
  // rule: what is about to act; sit: the kind of situation; ways: [the rule's own way, other ways she could take now]
  function elect (rule, sit, ways) {
    settle(); const same = open.find(o => o.rule === rule && o.sit === sit)
    if (same && ways.includes(same.choice)) { same.t = now(); return same.choice } // one choice per emergency, no dithering
    const rec = R[`${rule}|${sit}`] || {}; const bound = !(rec[ways[0]]?.died > 0) || ways.length < 2; let choice = ways[0]
    if (!bound) {
      const v = ways.map(w => ({ w, p: beta(1 + (rec[w]?.n || 0) - (rec[w]?.died || 0), 1 + (rec[w]?.died || 0)) })).sort((a, b) => b.p - a.p); choice = v[0].w
      log(`free will: the rule "${ways[0]}" (${rule}, ${sit}) has cost ${rec[ways[0]].died} of ${rec[ways[0]].n}; she chooses "${choice}"`)
    }
    open.push({ rule, sit, choice, elected: !bound, t: now() }); return choice
  }
  // the last rule that took over before a death answers for it, not every one of the past half minute
  function death () { const t = now(); const last = open.filter(o => t - o.t <= WINDOW).sort((a, b) => b.t - a.t)[0]; for (const o of open) close(o, o === last); open = []; read(); return last || null }
  read(); return { elect, death, settle, record: () => { settle(); return R } }
}
const RANGED = /^(skeleton|stray|bogged|parched|pillager|witch|blaze|ghast)$/
// coarse on purpose: few kinds of situation, so results add up
function situation (names, { armed = true, roofed = false } = {}) { const k = names.includes('creeper') ? 'creeper' : names.some(n => RANGED.test(n)) ? 'archers' : names.length ? 'melee' : 'alone'; return `${k}${names.length >= 3 ? ' crowd' : ''}${armed ? '' : ', no weapon'}${roofed ? ', underground' : ''}` }
module.exports = { createFreeWill, situation }
