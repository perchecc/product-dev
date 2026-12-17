import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
export const base=fileURLToPath(new URL('../',import.meta.url))
export const home=os.homedir(), root=process.cwd(), meta=path.join(root,'.product')
export const read=f=>fs.readFileSync(f,'utf8')
export const exists=f=>!!fs.lstatSync(f,{throwIfNoEntry:false})
export const json=f=>JSON.parse(read(f))
export const policy=json(path.join(base,'assets/policy.json'))
export const hash=s=>createHash('sha256').update(s).digest('hex')
export const now=()=>new Date().toISOString()
export function need(ok,msg){if(!ok)throw Error(msg)}
export function regular(f){return exists(f)&&fs.lstatSync(f).isFile()}
export function guard(f){
 let q=path.resolve(f)
 while(true){
  if(exists(q))need(!fs.lstatSync(q).isSymbolicLink(),'拒绝符号链接路径 '+q)
  if(path.dirname(q)===q)break
  q=path.dirname(q)
 }
 return f
}
export function local(rel){
 need(typeof rel==='string'&&rel&&!path.isAbsolute(rel),'请使用项目内相对路径')
 const p=path.resolve(rel)
 need(p.startsWith(root+path.sep)&&!path.relative(root,p).split(path.sep).includes('.git'),'路径越界')
 return guard(p)
}
export function write(f,data){
 guard(f)
 fs.mkdirSync(path.dirname(f),{recursive:true})
 const tmp=f+'.tmp-'+randomUUID()
 fs.writeFileSync(tmp,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:exists(f)?fs.statSync(f).mode:0o600})
 try{fs.renameSync(tmp,f)}finally{fs.rmSync(tmp,{force:true})}
}
export function locked(dir,fn){
 guard(dir)
 fs.mkdirSync(dir,{recursive:true})
 const lock=path.join(dir,'.pd-lock')
 need(!exists(lock),'有并发操作或遗留锁，请核实 '+lock)
 fs.writeFileSync(lock,String(process.pid),{flag:'wx'})
 try{return fn()}finally{fs.rmSync(lock,{force:true})}
}
export function fingerprint(dir,skip=()=>false){
 const h=createHash('sha256')
 function walk(folder){
  for(const n of fs.readdirSync(folder).sort()){
   const p=path.join(folder,n),rel=path.relative(dir,p)
   if(skip(n,rel))continue
   const st=fs.lstatSync(p)
   if(st.isDirectory()){walk(p);continue}
   if(!st.isSymbolicLink()&&!st.isFile())continue
   h.update(JSON.stringify([rel,st.mode&0o111,st.isSymbolicLink()?fs.readlinkSync(p):hash(fs.readFileSync(p))]))
  }
 }
 walk(dir)
 return h.digest('hex')
}
export function sources(){
 return fingerprint(root,(name,rel)=>['.git','node_modules','.next','coverage','dist','.cache','.turbo','playwright-report','test-results','__pycache__','.venv','target','.DS_Store'].includes(name)||['qa.md','delivery.md'].includes(rel)||name.startsWith('.env')||rel.split(path.sep)[0]==='.product')
}
