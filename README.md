# imslp-instrumentation

Reads the instrumentation and language codes in [IMSLP](https://imslp.org)'s tags, so `cl 2vn va vc` is "clarinet, 2 violins, viola and cello". In English, with no dependencies.

```sh
npm install imslp-instrumentation
```

## Use

```ts
import {
  describeInstrumentation,
  languageName,
  nameInstrumentation,
  parseInstrumentation,
} from 'imslp-instrumentation'

describeInstrumentation('cl 2vn va vc') // "clarinet, 2 violins, viola and cello"
describeInstrumentation('open 2sop bass') // "3 open parts (2 treble and bass)"

nameInstrumentation('2vn va vc') // "string quartet"
nameInstrumentation('vn orch') // undefined

parseInstrumentation('2vn va vc (arr)')
// {
//   parts: [
//     { code: 'vn', count: 2 },
//     { code: 'va', count: 1 },
//     { code: 'vc', count: 1 },
//   ],
//   arranged: true,
// }

languageName('de') // "German"
```

## License

The code is under the [MIT License](LICENSE). The tables in `src/data.json` are adapted from IMSLP's and are under [CC BY-SA 4.0](LICENSE-DATA.md).

This is an unofficial package, not made or endorsed by IMSLP.
