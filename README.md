# Free will plan

A safety rule stays in charge until it gets a bot killed. The next time the same rule is about to act in the same kind
of situation, the bot holds an election: the rule against its alternatives, by how often each has kept a bot alive.
Every bot shares the record, and a rule can win its place back.

**Status: an idea with a working implementation and no results yet.** [PLAN.md](PLAN.md) is the comparison that will test
it, written before any of its data exists, with the closest existing work we found.

- `src/freewill.js`: the election. No dependencies. `situation()` at the bottom is the only Minecraft-specific part.
- `test/freewill-test.js`: `node test/freewill-test.js`

```js
const { createFreeWill } = require('./src/freewill')
const will = createFreeWill({ file: 'record.jsonl' })           // bots that share the file share the record
const way = will.elect('no weapon', 'zombie', ['run', 'fight']) // the first way is the rule's own
// ... do it; if the bot dies:
will.death()
```

## License

[MIT](LICENSE)
