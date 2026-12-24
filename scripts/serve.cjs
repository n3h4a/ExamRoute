// Serve only files the PWA ships. Never expose the working tree or review database.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const guides=require('./discovery.cjs').build()
const types = { svg:'image/svg+xml', mjs:'text/javascript', gz:'application/gzip', js: 'text/javascript', html: 'text/html', css: 'text/css', png: 'image/png', webmanifest: 'application/manifest+json' }
const assets = new Set(['sw.js', ...Array.from(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')
  .matchAll(/'\.\/((?:vendor\/)?[\w.-]+)'/g), match => match[1])])
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0]
  if (url === '/' || url === '/ExamRoute') return res.writeHead(302, { Location: '/ExamRoute/' }).end()
  const file = url.startsWith('/ExamRoute/') ? url.slice(11) || 'index.html' : ''
  if(file==='analytics/feedback.json'){
    res.writeHead(200,{'Content-Type':'application/json'})
    return res.end('null')
  }
  if(['analytics/','analytics/style.css','analytics/metrics.js','analytics/dashboard.js','analytics/benchmark.json'].includes(file)){
    const name=file==='analytics/'?'analytics/index.html':file
    res.writeHead(200,{'Content-Type':(types[name.split('.').pop()]||'application/json')+'; charset=utf-8'})
    return res.end(fs.readFileSync(path.join(root,name)))
  }
  if(file==='quality/sources.json'){
    const snapshot=path.join(root,'.local/sources.json')
    const audit=require('./quality.cjs').report(fs.existsSync(snapshot)?JSON.parse(fs.readFileSync(snapshot)):undefined)
    res.writeHead(200,{'Content-Type':'application/json'})
    return res.end(JSON.stringify(audit))
  }
  if(file==='quality/'||file==='quality/dashboard.js'){
    res.writeHead(200,{'Content-Type':file==='quality/'?'text/html; charset=utf-8':'text/javascript'})
    return res.end(fs.readFileSync(path.join(root,file==='quality/'?'quality/index.html':file)))
  }
  if(guides.has(file)){
    const type=file.endsWith('.xml')?'application/xml':'text/html'
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
    return res.end(guides.get(file))
  }
  if(['demo/','demo/demo-video.mp4','demo/captions.vtt','demo/poster.jpg'].includes(file)){
    const mime={'demo/':'text/html','demo/demo-video.mp4':'video/mp4','demo/captions.vtt':'text/vtt','demo/poster.jpg':'image/jpeg'}
    res.writeHead(200,{'Content-Type':mime[file]})
    return fs.createReadStream(path.join(root,file==='demo/'?'demo/index.html':file)).pipe(res)
  }
  if (!assets.has(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-store' })
  res.end(fs.readFileSync(path.join(root, file)))
})
if (require.main === module) server.listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173/ExamRoute/'))
module.exports = server
