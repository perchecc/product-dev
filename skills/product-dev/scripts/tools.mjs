import fs from 'node:fs'
import path from 'node:path'
import {home,exists,regular,json,read,guard,policy,local,need} from './common.mjs'
const globalPrefs=path.join(home,'.product-dev/preferences.json')
export function preferences(){
 const p=local('.product/config.json')
 return {...policy.preferences,...(regular(globalPrefs)?json(guard(globalPrefs)):{}),...(regular(p)?json(p).preferences:{})}
}
export function stack(){
 let pkg={}
 if(regular(local('package.json')))try{pkg=json('package.json')}catch{}
 const deps={...pkg.dependencies,...pkg.devDependencies}
 const framework=deps['@dcloudio/uni-app']?'uni-app':deps.vue?'vue':deps.react?'react':null
 const lib=['element-plus','antd','ant-design-vue','element-ui','naive-ui','@mui/material','vuetify','@arco-design/web-vue'].find(n=>deps[n])
 return {framework,ui:lib||preferences()[framework]||null,existingUI:!!lib,tests:Object.keys(pkg.scripts||{}).filter(n=>/test|lint|build|check|e2e/.test(n)),specs:exists('openspec/specs')?'openspec':'inspect'}
}
export function doctor(){
 const prefs=preferences(),tools={}
 for(const name of ['codex','openspec','pencil','pencil-cli','ponytail','playwright','vitest']){
  const found=[path.resolve('node_modules/.bin'),...(process.env.PATH||'').split(path.delimiter)].some(dir=>['','.cmd','.exe'].some(ext=>{
   try{const f=path.join(dir,name+ext); fs.accessSync(f,fs.constants.X_OK);return fs.statSync(f).isFile()}catch{return false}
  }))
  const skill=[path.join(home,'.agents/skills'),path.join(home,'.codex/skills'),path.resolve('.agents/skills')].some(p=>regular(path.join(p,name,'SKILL.md')))
  tools[name]={cli:found,skill,status:found||skill?'unverified':'not-found'}
 }
 const config=path.join(process.env.CODEX_HOME||path.join(home,'.codex'),'config.toml')
 const sections=regular(config)?[...read(config).matchAll(/^\s*\[mcp_servers\.["']?([\w-]+)/gm)].map(m=>m[1].toLowerCase()):[]
 for(const n of ['dbx','netcatty'])tools[n]={configuredHint:sections.some(s=>s.includes(n)),status:'verify-in-host'}
 return {node:process.version,skillInstalled:regular(path.join(home,'.agents/skills/product-dev/SKILL.md')),stack:stack(),preferences:prefs,tools,notice:'仅静态发现，MCP 工具及实际权限交由会话核实'}
}
export function access([env,action]){
 need(['test','local','dev','production','unknown','staging'].includes(env),'环境不明确')
 need(['metadata','read','write','restart','publish','delete'].includes(action),'未知操作')
 need(['metadata','read'].includes(action),'未授权操作，需另行明确授权。CLI 不连接外部系统')
 return {mode:'read-only',productionRules:!['local','dev','test'].includes(env),requiresScope:true,connected:false}
}
