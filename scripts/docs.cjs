const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const folders=['','docs','data','tests','scripts','service','vendor','demo']
let checked=0
for(const folder of folders){
  const dir=path.join(root,folder)
  for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.md')&&!n.includes('LICENSE'))){
    const file=path.join(dir,name)
    const source=fs.readFileSync(file,'utf8').replace(/```[\s\S]*?```/g,'')
    for(const [,link] of source.matchAll(/(?:\]\(|(?:href|src)=")([^"\s)]+)/g)){
      if(/^(https?:|mailto:)/.test(link))continue
      const [target,anchor]=link.split('#')
      const dest=target?path.resolve(dir,target):file
      if(!fs.existsSync(dest))throw Error(file+' missing '+link)
      if(anchor&&dest.endsWith('.md')){
        const headings=fs.readFileSync(dest,'utf8').match(/^#+ .+$/gm)||[]
        const ids=headings.map(h=>h.replace(/^#+ /,'').toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-'))
        if(!ids.includes(anchor))throw Error(file+' missing heading '+link)
      }
      checked++
    }
  }
}
console.log('Checked '+checked+' local documentation references')
