import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {policy,write,json,exists,hash,read,local,need,regular,root,now,sources,home,locked,meta} from './common.mjs'
import {rules,inject} from './install.mjs'
import {stack} from './tools.mjs'
const state='.product/state.json'
const id=s=>need(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(s||'')&&!Object.hasOwn(Object.prototype,s),'标识应使用英文、数字、短横线或下划线')
const digest=files=>hash(JSON.stringify(files.map(f=>{
 const file=local(f)
 need(regular(file)&&fs.statSync(file).size>0,'缺失或为空 '+f)
 return [f,hash(fs.readFileSync(file))]
})))
const dir=c=>'.product/changes/'+c.slug
const save=s=>{s.updated=now();s.version=policy.version;write(state,s)}
const reset=(c,stage)=>{
 const i=c.steps.indexOf(stage)
 for(const k of c.steps.slice(i))delete c.records[k]
 if(i<=c.steps.indexOf('test'))c.links={}
 if(i<=c.steps.indexOf('check'))c.checks={}
 if(i<=c.steps.indexOf('review'))delete c.snapshot
 delete c.archived
}
function validateShape(s){
 need(s.format===1&&s.owner==='product-dev'&&s.project,'状态不兼容，请检查备份或 migrate')
 const c=s.change
 if(!c)return
 need(typeof c.slug==='string'&&typeof c.mode==='string','无效标识')
 id(c.slug)
 need(Object.hasOwn(policy.flows,c.mode)&&JSON.stringify(c.steps)===JSON.stringify(policy.flows[c.mode])&&c.links&&c.records&&c.checks,'无效的研发状态')
}
function position(c){
 if(!c)return {stage:'idle'}
 const stale=(stage,reason)=>({stage,reason:'失效或变更 '+reason})
 for(const k of c.steps){
  if(k==='archive'){
   if(!c.archived)return {stage:k}
   if(c.archived!==digest([dir(c)+'/receipt.json']))return stale(k,'receipt')
   return {stage:'done'}
  }
  if(k==='test'){
   const links=Object.entries(c.links)
   if(!links.length)return {stage:k}
   for(const [key,l] of links){
    if(digest([l.spec,l.test])!==l.digest)return stale(k,key+' 规格或测试')
    if(!l.green||l.green.exit!==0||(l.red?.exit!==1&&!l.baseline))return {stage:k,pending:key}
   }
   continue
  }
  if(k==='check'){
   if(!Object.keys(c.checks).length||Object.values(c.checks).some(t=>t.exit!==0))return {stage:k}
   continue
  }
  const r=c.records[k]
  if(!r)return {stage:k}
  if(digest(r.files)!==r.digest)return stale(k,k)
  if(k==='review'&&c.snapshot!==sources())return stale(k,'代码，重新审查并执行回归')
  if(policy.human.includes(k)&&r.approved!==r.digest)return {stage:k,digest:r.digest,waiting:true}
 }
}
function status(s){
 const c=s.change,p=position(c)
 return {project:s.project,stack:s.stack,slug:c?.slug,mode:c?.mode,...p,next:p.waiting?'等待用户明确确认 '+p.stage:policy.registry[p.stage]?.[0]||'start',blocker:s.blocker||null,note:s.note||null,checks:c?.checks,version:s.version}
}
function init(){
 const config=local('.product/config.json')
 const rule=rules(root)
 if(exists(local(state))){
  const s=json(state);validateShape(s);return status(s)
 }
 need(!exists(config)&&!exists(local('.product/changes')),'已有 .product 资产，先核对，未覆盖')
 need(fs.readdirSync(meta).every(n=>n==='.pd-lock'),'已有非空 .product，暂停初始化')
 const s={owner:'product-dev',project:randomUUID(),format:1,stack:stack(),change:null}
 inject(rule,true)
 write(local('.product/.gitignore'),'backups/\n.pd-lock\n*.tmp-*\n')
 write(config,{preferences:{},notes:'只覆盖当前项目的个别工具偏好'})
 save(s)
 return status(s)
}
function invoke(args){
 need(args.length>0,'缺少测试命令')
 const r=spawnSync(args[0],args.slice(1),{encoding:'utf8',shell:false,timeout:600000,maxBuffer:16*1024*1024,env:{...process.env,NO_COLOR:'1'}})
 const out=(r.stdout||'')+'\n'+(r.stderr||'')
 process.stderr.write(out.slice(-3000))
 return {out,exit:r.status??-1,error:r.error,proof:{exit:r.status??-1,at:now(),outputHash:hash(out),commandHash:hash(JSON.stringify(args))}}
}
function redactable(args){
 need(!args.some(a=>/password|token=|secret=|api[_-]?key=|:\/\/[^/\s]+@/i.test(a)),'勿在测试参数存入凭据')
}
function execute(s,args){
 const c=s.change
 const [kind,key,marker]=args
 id(key)
 const p=position(c)
 const cmd=args.slice(args.indexOf('--')+1)
 need(args.includes('--')||kind==='green','需要 -- 后跟命令')
 if(kind==='check'){
  need(['check','qa','delivery','archive'].includes(p.stage)&&!p.reason,'请先完成测试和 review')
  reset(c,'qa')
  const r=invoke(cmd)
  c.checks[key]=r.proof
  save(s)
  need(!r.error&&r.exit===0,'检查失败 '+key)
  return
 }
 need(p.stage==='test'&&!p.reason,'请核对测试、规格或使用 rewind test 重新开始')
 const l=c.links[key]
 need(l&&['red','green','baseline'].includes(kind),'请先 link 或检查测试模式')
 need(!l.green,'此用例已验证，重做需明确 rewind test')
 if(kind==='baseline'){
  need(!l.red&&args[3]==='--'&&marker?.length>=6,'已有实现需要明确依据，禁止跳过已有 RED')
  const r=invoke(cmd)
  need(!r.error&&r.exit===0,'基线必须先通过')
  l.baseline=marker;l.green=r.proof
 }else if(kind==='red'){
  need(marker?.length>=4&&args[3]==='--','RED 必须指定目标断言标识')
  redactable(cmd)
  need(!l.red,'已有 RED，请继续 GREEN 或回退重测')
  const r=invoke(cmd)
  l.lastAttempt=r.proof
  save(s)
  need(!r.error&&r.exit===1&&r.out.includes(marker)&&digest([l.spec,l.test])===l.digest&&!/(MODULE_NOT_FOUND|SyntaxError:|ReferenceError:|ERR_MODULE_NOT_FOUND|command not found|No test files found|Cannot find module|ENOENT)/i.test(r.out),'无效 RED，检查目标错误和环境')
  l.red={...r.proof,marker}
 }else{
  need(l.red&&digest([l.spec,l.test])===l.digest,'缺少 RED 或测试已失效')
  need(args[2]==='--'&&hash(JSON.stringify(cmd))===l.red.commandHash,'请显式传入与 RED 相同的命令')
  const r=invoke(cmd)
  l.lastAttempt=r.proof
  save(s)
  need(!r.error&&r.exit===0&&digest([l.spec,l.test])===l.digest,'GREEN 未通过或测试变化')
  l.green=r.proof
 }
}
function main(cmd,args){
 const [a,b,d]=args
 if(cmd==='init')return init()
 need(regular(local(state)),'请先 product-dev init')
 const s=json(state)
 if(cmd==='migrate'){
  if(s.format===0&&s.owner==='product-dev'&&!s.change){
   write(local('.product/backups/legacy-'+randomUUID()+'.json'),s)
   s.format=1;s.project||=randomUUID();s.stack||=stack();s.change=null
   save(s)
  }
  validateShape(s)
  if(s.version!==policy.version){write(local('.product/backups/state-'+randomUUID()+'.json'),s);save(s)}
  return status(s)
 }
 validateShape(s)
 if(cmd==='status')return status(s)
 const c=s.change
 if(cmd==='start'){
  need(!c||c.archived,'已有活跃变更')
  need(Object.hasOwn(policy.flows,a),'模式 '+Object.keys(policy.flows).join(', '))
  id(b)
  const change={slug:b,mode:a,steps:policy.flows[a],records:{},links:{},checks:{},started:now()}
  const dest=local(dir(change))
  need(!exists(dest),'该变更标识已使用')
  fs.mkdirSync(dest,{recursive:true})
  s.change=change;s.note=null;s.blocker=null
  save(s);return status(s)
 }
 need(c,'请先 start')
 if(cmd==='trace')return {slug:c.slug,steps:c.steps,records:c.records,links:c.links,checks:c.checks}
 if(cmd==='validate'){
  const p=status(s)
  need(!s.blocker&&!p.reason&&(p.stage==='done'||p.stage==='archive'||a==='--ready'&&p.stage==='delivery'&&p.waiting),p.reason||'验收尚未完成 '+p.stage)
  return p
 }
 need(!c.archived,'已归档，请 start 新变更')
 if(cmd==='rewind'){
  need(c.steps.includes(a)&&a!=='archive'&&b,'需要阶段及回退原因')
  reset(c,a);s.note=args.slice(1).join(' ')
 }else if(cmd==='note'||cmd==='block'){
  s[cmd==='note'?'note':'blocker']=args.join(' ')||null
 }else{
  need(!s.blocker,'阻塞中，解决后使用 block 清除')
  if(cmd==='submit'){
   need(c.steps.includes(a)&&!['test','check','archive'].includes(a),'无效提交阶段')
   const p=position(c)
   need(a===p.stage,'当前阶段 '+p.stage)
   need(b,'缺少证据文件')
   const files=args.slice(1),h=digest(files)
   reset(c,a)
   c.records[a]={files,digest:h,submitted:now()}
   if(a==='review')c.snapshot=sources()
  }else if(cmd==='approve'){
   const p=position(c)
   need(p.waiting&&p.stage===a&&p.digest===b,'确认失效，请重新提交或核对摘要')
   c.records[a].approved=b;c.records[a].at=now()
  }else if(cmd==='link'){
   need(position(c).stage==='test'||(position(c).stage==='review'&&c.steps.includes('test')&&!c.records.review),'当前不在 test 阶段')
   id(a);need(b&&d&&b!==d,'需要规格和测试路径')
   need(!Object.hasOwn(c.links,a),'用例已存在，需要重做时 rewind test')
   need(regular(local(b))&&read(local(b)).split(/[^A-Za-z0-9_-]+/).includes(a),'规格缺少用例编号 '+a)
   c.links[a]={spec:b,test:d,digest:digest([b,d])}
  }else if(cmd==='run')execute(s,args)
  else if(cmd==='archive'){
   need(position(c).stage==='archive','请先完成交付验收')
   const receipt=dir(c)+'/receipt.json'
   need(!exists(local(receipt)),'已有回执，避免覆盖')
   write(local(receipt),{...c,accepted:now(),project:s.project})
   c.archived=digest([receipt])
  }else throw Error('未知命令，参见 help')
 }
 save(s)
 return status(s)
}
export function workflow(cmd,args){
 need(root!==path.parse(root).root&&root!==home,'请在具体项目根目录使用')
 if(['status','trace','validate'].includes(cmd))return main(cmd,args)
 if(cmd!=='init')need(regular(local(state)),'请先 product-dev init')
 return locked(meta,()=>main(cmd,args))
}
