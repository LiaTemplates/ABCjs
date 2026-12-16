// Bundles src/index.ts into dist/index.js for LiaScript.
//
// esbuild bundles (it cannot lower let/const), then SWC transpiles the bundle
// for Firefox 48, the engine of KaiOS 2.5 phones, and minifies it.
//
//   node build.mjs           build once
//   node build.mjs --watch   rebuild on every change

import * as esbuild from 'esbuild'
import { transform } from '@swc/core'
import { writeFile } from 'node:fs/promises'

const TARGET = 'firefox 48'

const lower = {
  name: 'firefox48',
  setup(build) {
    build.onEnd(async (result) => {
      if (result.errors.length) return
      const code = result.outputFiles[0].text
      const out = await transform(code, {
        env: { targets: TARGET },
        jsc: { parser: { syntax: 'ecmascript' }, minify: { compress: false, mangle: false } },
        minify: true,
        isModule: false,
      })
      await writeFile('dist/index.js', out.code)
      console.log(`dist/index.js: ${(out.code.length / 1024).toFixed(0)} kB`)
    })
  },
}

const options = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  format: 'iife',
  target: 'es2017',
  loader: { '.css': 'text' },
  legalComments: 'none',
  minify: true,
  outfile: 'dist/index.js',
  write: false,
  plugins: [lower],
}

if (process.argv.includes('--watch')) {
  const ctx = await esbuild.context(options)
  await ctx.watch()
} else {
  await esbuild.build(options)
}
