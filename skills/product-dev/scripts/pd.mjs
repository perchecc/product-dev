#!/usr/bin/env node
import {policy} from './common.mjs'
import {install} from './install.mjs'
import {workflow} from './flow.mjs'
import {evidence} from './evidence.mjs'
import {doctor,access} from './tools.mjs'
const [cmd,...args]=process.argv.slice(2)
try{
 let result
 if(!cmd||cmd==='help'||cmd==='--help'||cmd==='-h'){
  result={version:policy.version,global:['setup','doctor','update','rollback','uninstall'],evidence:['snapshot FILE...','verify DIGEST FILE...'],project:['init [--setup]','status','start MODE SLUG','submit STAGE FILE...','approve STAGE DIGEST','link ID SPEC TEST','run red ID MARKER -- CMD...','run green ID -- CMD...','run baseline ID REASON -- CMD...','run check NAME -- CMD...','trace','validate [--ready]','archive','rewind STAGE REASON','note [TEXT]','block [REASON]','migrate','access ENV ACTION'],flows:policy.flows}
 }else if(cmd==='--version'||cmd==='version')result=policy.version
 else if(['setup','update','rollback','uninstall'].includes(cmd))result=install(cmd)
 else if(cmd==='evidence')result=evidence(args)
 else if(cmd==='doctor')result=doctor()
 else if(cmd==='access')result=access(args)
 else {
  if(cmd==='init'&&args.includes('--setup'))install('setup')
  result=workflow(cmd,args)
 }
 console.log(JSON.stringify(result,null,2))
}catch(e){console.error('Product Dev · '+e.message);process.exitCode=1}
