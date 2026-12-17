import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const repo=fileURLToPath(new URL('../',import.meta.url))
const manifest=['architecture','code-review','domain-modeling','handoff','prd','product-dev','prototype','qa','spec','tdd']
const cli=path.join(repo,'skills/product-dev/scripts/pd.mjs')
test('the ten skills are independently discoverable with standard metadata',()=>{
 assert.deepEqual(fs.readdirSync(path.join(repo,'skills')).sort(),manifest)
 for(const name of manifest){
  const body=fs.readFileSync(path.join(repo,'skills',name,'SKILL.md'),'utf8')
  assert.match(body,new RegExp('^---\\nname: '+name+'\\ndescription: [^\\n]+\\n---\\n'))
  assert.match(body,name==='product-dev'?/No CLI, Node or project initialization is required/:/No CLI required/)
 }
})
test('evidence snapshot is deterministic, read-only, detects staleness and rejects unsafe paths',t=>{
 const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'pd-evidence-')))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const run=(...args)=>spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8'})
 fs.writeFileSync(path.join(root,'spec.md'),'revision A')
 fs.writeFileSync(path.join(root,'test.mjs'),'example')
 const first=run('evidence','snapshot','test.mjs','spec.md')
 assert.equal(first.status,0,first.stderr)
 const value=JSON.parse(first.stdout)
 assert.match(value.digest,/^[a-f0-9]{64}$/)
 assert.deepEqual(JSON.parse(run('evidence','snapshot','spec.md','test.mjs').stdout),value)
 assert.equal(run('evidence','verify',value.digest,'spec.md','test.mjs').status,0)
 assert.deepEqual(fs.readdirSync(root).sort(),['spec.md','test.mjs'])
 fs.writeFileSync(path.join(root,'spec.md'),'revision B')
 assert.notEqual(run('evidence','verify',value.digest,'spec.md','test.mjs').status,0)
 fs.symlinkSync(path.join(root,'test.mjs'),path.join(root,'link.md'))
 for(const file of ['link.md','../outside','missing','.git/config','./test.mjs'])
  assert.notEqual(run('evidence','snapshot',file).status,0,file)
 assert.notEqual(run('evidence','snapshot','test.mjs','test.mjs').status,0)
 assert.notEqual(run('evidence','snapshot').status,0)
})
