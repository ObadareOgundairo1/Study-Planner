import { cp } from 'node:fs/promises'

await cp('dist/index.html', 'index.html')
await cp('dist/assets', 'assets', { recursive: true })
