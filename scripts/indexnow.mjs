// Tells IndexNow search engines (Bing, Yandex, Naver, Seznam, Yep…) that the
// site's pages changed, so they recrawl soon instead of eventually.
//
//   node scripts/indexnow.mjs            # every URL in the live sitemap
//   node scripts/indexnow.mjs /privacy   # just these paths
//
// Run it after a deploy is live. It reads the key from src/lib/site.ts and
// first checks that https://<site>/<key>.txt is served (IndexNow requires it).

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const site = readFileSync(resolve(root, 'src/lib/site.ts'), 'utf8')
const SITE_URL = site.match(/SITE_URL = '([^']+)'/)[1]
const KEY = site.match(/INDEXNOW_KEY = '([^']+)'/)[1]
const host = new URL(SITE_URL).host
const keyLocation = `${SITE_URL}/${KEY}.txt`

const keyRes = await fetch(keyLocation)
const served = keyRes.ok ? (await keyRes.text()).trim() : ''
if (served !== KEY) {
  console.error(`Key file not live yet at ${keyLocation} (HTTP ${keyRes.status}). Deploy first.`)
  process.exit(1)
}

let urls = process.argv.slice(2).map((p) => new URL(p, SITE_URL).href)
if (!urls.length) {
  const xml = await (await fetch(`${SITE_URL}/sitemap.xml`)).text()
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, keyLocation, urlList: urls }),
})
// 200 = accepted, 202 = accepted (key validation pending).
console.log(`IndexNow: HTTP ${res.status} for ${urls.length} URLs`)
urls.forEach((u) => console.log('  ' + u))
if (res.status >= 400) {
  console.error(await res.text())
  process.exit(1)
}
