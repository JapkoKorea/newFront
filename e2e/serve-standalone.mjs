// 스모크 테스트용 서버. 운영 이미지(Dockerfile 의 runner 단계)와 같은 방식으로 띄운다.
//
// next build 가 만든 .next/standalone 에는 public 과 .next/static 이 들어 있지 않다.
// Dockerfile 이 따로 복사하듯 여기서도 복사한 뒤 standalone 의 server.js 를 연다.
// 포트와 주소는 playwright.config.js 의 webServer.env(PORT, HOSTNAME)로 받는다.
import { cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const standalone = path.join(root, '.next', 'standalone')
const server = path.join(standalone, 'server.js')

if (!existsSync(server)) {
  console.error('.next/standalone/server.js 가 없습니다. 먼저 pnpm build 를 실행하세요.')
  process.exit(1)
}

const copies = [
  [path.join(root, 'public'), path.join(standalone, 'public')],
  [path.join(root, '.next', 'static'), path.join(standalone, '.next', 'static')],
]
for (const [from, to] of copies) {
  rmSync(to, { recursive: true, force: true })
  cpSync(from, to, { recursive: true })
}

await import(pathToFileURL(server).href)
