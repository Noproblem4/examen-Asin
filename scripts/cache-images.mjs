#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { basename, extname, join } from 'node:path'
import http from 'node:http'
import https from 'node:https'

const projectRoot = new URL('..', import.meta.url).pathname
const publicDir = join(projectRoot, 'public')
const htmlPath = join(publicDir, 'prueba.html')
const outDir = join(publicDir, 'images')
const manifestPath = join(publicDir, 'images-manifest.json')

function uniqueName(url) {
  const u = new URL(url)
  const name = basename(u.pathname)
  const ext = extname(name) || '.bin'
  const slug = u.hostname.replaceAll(/[^a-z0-9]/gi, '-') + '-' +
    u.pathname.replaceAll(/[^a-z0-9]/gi, '-').replace(/^-+|-+$/g, '')
  return (slug || 'img') + ext
}

async function download(url, destPath) {
  const client = url.startsWith('https') ? https : http
  await new Promise((resolve, reject) => {
    const req = client.get(url, {
      headers: {
        // Try to avoid hotlink blocking
        'User-Agent': 'Mozilla/5.0 (+quiz-react)'
      }
    }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        // follow redirect
        download(res.headers.location, destPath).then(resolve).catch(reject)
        return
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${url}`))
        return
      }
      const file = createWriteStream(destPath)
      res.pipe(file)
      file.on('finish', () => file.close(resolve))
      file.on('error', reject)
    })
    req.on('error', reject)
  })
}

function extractImageUrls(html) {
  const urls = new Set()
  const re = /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi
  let m
  while ((m = re.exec(html)) !== null) {
    const src = m[1]
    if (/^https?:\/\//i.test(src)) urls.add(src)
  }
  return Array.from(urls)
}

async function main() {
  const html = await readFile(htmlPath, 'utf-8')
  const urls = extractImageUrls(html)
  if (!urls.length) {
    console.log('No external images found in prueba.html')
    await writeFile(manifestPath, JSON.stringify({}, null, 2))
    return
  }
  await mkdir(outDir, { recursive: true })
  const manifest = {}
  for (const url of urls) {
    const filename = uniqueName(url)
    const dest = join(outDir, filename)
    try {
      await download(url, dest)
      manifest[url] = `/images/${filename}`
      console.log('Cached:', url, '->', manifest[url])
    } catch (e) {
      console.warn('Failed:', url, e.message)
    }
  }
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2))
  console.log('Wrote manifest to', manifestPath)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
