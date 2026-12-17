import fs from 'node:fs'
import path from 'node:path'
import {hash, local, need, regular} from './common.mjs'

export function evidence([action,...args]) {
 const verify=action==='verify'
 need(verify||action==='snapshot','用法：evidence snapshot FILE... | evidence verify DIGEST FILE...')
 const expected=verify?args.shift():null
 need(!verify||/^[a-f0-9]{64}$/.test(expected??''),'需要完整 SHA-256 摘要')
 need(args.length>0&&new Set(args).size===args.length,'请提供不重复的文件路径')
 const files=args.sort().map(file=>{
  need(file===path.normalize(file)&&!file.split(path.sep).includes('..'),'使用规范的项目内路径')
  const absolute=local(file)
  need(regular(absolute),'不是普通文件：'+file)
  const bytes=fs.readFileSync(absolute)
  return {path:file,sha256:hash(bytes)}
 })
 const digest=hash(JSON.stringify({format:1,files}))
 need(!verify||digest===expected,'证据已变化或文件集合不一致；重新核验后再请求确认')
 return {format:1,digest,files}
}
