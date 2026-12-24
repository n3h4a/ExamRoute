// Publish an explicit web-only artifact. No .local, repo metadata or server source.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const zlib=require('node:zlib')
const root=path.resolve(__dirname,'..')
fs.mkdirSync(path.join(root,'.local'),{recursive:true})
const dest=fs.mkdtempSync(path.join(root,'.local','web-'))
const read=name=>fs.readFileSync(path.join(root,name))
const sw=read('sw.js').toString()
const paths=line=>Array.from(sw.split('\n').find(s=>s.startsWith('const '+line+' ')).matchAll(/'\.\/([^']+)'/g),m=>m[1])
const shell=paths('shell'),optional=paths('optional')
const allowed=new Set(['index.html','style.css','jaipur.svg','manifest.webmanifest','icon-192.png','icon-512.png','sw.js'])
const html=read('index.html').toString()
for(const [,src] of html.matchAll(/<script src="([a-z-]+\.js)"/g)){
  assert(shell.includes(src),'Missing offline script '+src)
  allowed.add(src)
}
assert.equal(shell.length+1,allowed.size)
assert.equal(new Set(shell).size,shell.length)
let size=0,gzip=0,lazy=0
function copy(name){
  const data=read(name)
  fs.writeFileSync(path.join(dest,name),data)
  return data
}
for(const name of [...shell,'sw.js']){
  assert(allowed.has(name),'Unexpected shell path '+name)
  // Each classic script shares globals with its neighbours. Only shorten local names.
  const data=name.endsWith('.js')&&name!=='sw.js'
    ?Buffer.from(require('terser').minify_sync(read(name).toString(),{compress:false}).code)
    :read(name)
  fs.writeFileSync(path.join(dest,name),data)
  size+=data.length
  gzip+=Math.min(data.length,zlib.gzipSync(data).length)
}
fs.mkdirSync(path.join(dest,'vendor'))
fs.mkdirSync(path.join(dest,'docs/assets'),{recursive:true})
copy('docs/assets/planner.png')
copy('docs/assets/directory-desktop.png')
const quality=require('./quality.cjs')
const audit=quality.report(process.env.EXAMROUTE_SCAN==='yes'?JSON.parse(read('.local/sources.json')):undefined)
fs.mkdirSync(path.join(dest,'quality'))
for(const file of ['index.html','dashboard.js'])copy('quality/'+file)
fs.writeFileSync(path.join(dest,'quality/sources.json'),JSON.stringify(audit))
quality.writeSummary(audit)
fs.mkdirSync(path.join(dest,'analytics'))
for(const name of ['index.html','style.css','metrics.js','dashboard.js','benchmark.json'])copy('analytics/'+name)
fs.writeFileSync(path.join(dest,'analytics/feedback.json'),'null')
for(const [route,html] of require('./discovery.cjs').build()){
  const file=path.join(dest,route,route.endsWith('/')?'index.html':'')
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,html)
}
// Keep the optional video out of the offline shell and first-load budget.
fs.mkdirSync(path.join(dest,'demo'))
for(const file of ['index.html','poster.jpg','demo-video.mp4','captions.vtt'])copy('demo/'+file)
const upstream={
  'pdf.min.mjs':'pdfjs-dist/legacy/build/pdf.min.mjs',
  'pdf.worker.min.mjs':'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
  'pdf.renderer.min.mjs':'pdfjs-dist/legacy/build/pdf.renderer.min.mjs',
  'tesseract.min.js':'tesseract.js/dist/tesseract.min.js',
  'worker.min.js':'tesseract.js/dist/worker.min.js',
  'tesseract-core-lstm.wasm.js':'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'eng.traineddata.gz':'@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  'hin.traineddata.gz':'@tesseract.js-data/hin/4.0.0_best_int/hin.traineddata.gz'
}
assert.deepEqual(optional.sort(),Object.keys(upstream).map(n=>'vendor/'+n).sort())
for(const [name,source] of Object.entries(upstream)){
  const data=copy('vendor/'+name)
  assert(data.equals(read('node_modules/'+source)),'Reader asset differs from locked package: '+name)
  lazy+=data.length
}
for(const name of fs.readdirSync(path.join(root,'vendor')))if(/LICENSE.*\.(txt|md)$/.test(name))copy('vendor/'+name)
console.log({initialBytes:size,estimatedGzipBytes:gzip,optionalReaderBytes:lazy})
assert(size<=300*1024,'Core app budget is 300 KiB')
assert(gzip<=105*1024,'Compressed estimate budget is 105 KiB')
assert(lazy<=11*1024*1024,'Reader budget is 11 MiB')
console.log('Validated web release:',dest)
if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'site='+dest+'\n')
