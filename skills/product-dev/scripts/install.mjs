import fs from 'node:fs'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import {base,home,guard,read,write,policy,exists,regular,json,locked,fingerprint,need} from './common.mjs'
const target=path.join(home,'.agents/skills/product-dev')
const cfg=path.join(home,'.product-dev')
const manifest=path.join(cfg,'install.json')
const codex=process.env.CODEX_HOME||path.join(home,'.codex')
const begin='<!-- product-dev:start -->'
const end='<!-- product-dev:end -->'
const routing='实际软件研发、产品规格、原型、修复及续做时，优先使用 $product-dev 并读取项目状态。普通咨询和纯代码解释不初始化。'
const section='\n\n'+begin+'\n'+routing+'\n'+end+'\n'
export function rules(dir){
 const override=guard(path.join(dir,'AGENTS.override.md'))
 return regular(override)&&read(override).trim()?override:guard(path.join(dir,'AGENTS.md'))
}
export function inject(file,project=false){
 const old=exists(file)?read(file):''
 if(old.includes(begin)){
  need(old.includes(end),'已有规则标记不完整')
  return
 }
 if(exists(file))write(path.join(project?'.product/backups':cfg,'rules-'+randomUUID()+'.bak'),old)
 write(file,old+section)
}
export function install(cmd){
 return locked(cfg,()=>{
  guard(target)
  const info=exists(manifest)?json(guard(manifest)):null
  const file=rules(codex)
  if(info){
   need(file===info.file,'CODEX_HOME 或优先规则文件已变化，先核对原配置')
   need(exists(target)&&fingerprint(target)===info.hash,'已安装副本变化，请先保留本地修改')
   need(read(file).includes(section),'托管指令块发生变化，已保留原文件')
  }else{
   need(cmd==='setup','请先 setup')
   need(!exists(target),'同名 Skill 已存在，保留原目录')
   need(!exists(file)||!read(file).includes(begin),'指令块已存在，拒绝重复接管')
  }
  const archive=path.join(cfg,'previous')
  if(cmd==='uninstall'){
   const rest=read(file).replace(section,'')
   if(rest||info.existed)write(file,rest)
   else fs.unlinkSync(file)
   fs.renameSync(target,path.join(cfg,'uninstalled-'+randomUUID()))
   fs.unlinkSync(manifest)
   return {uninstalled:true,preferences:'保留个人偏好和业务工程'}
  }
  if(cmd==='setup'&&info)return {installed:info.version,target,unchanged:true}
  const prev=info?.previous
  if(cmd==='rollback')need(prev&&exists(guard(archive))&&fingerprint(archive)===prev.hash,'没有可用的上一个版本')
  const staged=path.join(cfg,'staged-'+randomUUID())
  const old=path.join(cfg,'old-'+randomUUID())
  const existed=exists(file),original=existed?read(file):''
  fs.cpSync(cmd==='rollback'?archive:base,staged,{recursive:true})
  need(regular(path.join(staged,'SKILL.md')),'安装源缺失')
  const record={version:json(path.join(staged,'assets/policy.json')).version,file,existed:info?.existed??existed,hash:fingerprint(staged)}
  if(info)record.previous={hash:info.hash,version:info.version}
  fs.mkdirSync(path.dirname(target),{recursive:true})
  try{
   if(info)fs.renameSync(target,old)
   fs.renameSync(staged,target)
   if(!info)inject(file)
   const prefs=guard(path.join(cfg,'preferences.json'))
   if(!exists(prefs))write(prefs,{})
   if(info){
    if(exists(archive))fs.renameSync(archive,archive+'-'+randomUUID())
    fs.renameSync(old,archive)
   }
   write(manifest,record)
  }catch(e){
   if(!exists(staged)&&exists(target))fs.renameSync(target,staged)
   if(info&&!exists(target))fs.renameSync(exists(old)?old:archive,target)
   if(!info&&exists(file)&&read(file)===original+section){
    if(existed)write(file,original)
    else fs.unlinkSync(file)
   }
   throw e
  }
  return {installed:record.version,target,rules:file}
 })
}
