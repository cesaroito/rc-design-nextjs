import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function route() {
 const calls=[]; const exports={};
 const code=ts.transpileModule(fs.readFileSync('src/app/api/revalidate/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
 vm.runInNewContext(code,{exports,process:{env:{SANITY_REVALIDATE_SECRET:'test-only'}},console,require:(name)=>name==='next/cache'?{revalidateTag:(...a)=>calls.push(['tag',...a]),revalidatePath:(...a)=>calls.push(['path',...a])}:{NextResponse:{json:(data,options)=>({data,status:options?.status??200})}}});
 return {calls,post:(secret,body)=>exports.POST({nextUrl:new URL('https://example.test?secret='+secret),json:async()=>body})};
}
test('invalid credentials and payload cannot invalidate cache',async()=>{const r=route();assert.equal((await r.post('invalid',{_type:'post'})).status,401);assert.equal((await r.post('test-only',null)).status,400);assert.equal(r.calls.length,0);});
test('post webhook expires tags immediately and invalidates blog listing and detail routes',async()=>{const r=route();assert.equal((await r.post('test-only',{_type:'post'})).status,200);assert.deepEqual(JSON.parse(JSON.stringify(r.calls)),[['tag','sanity',{expire:0}],['tag','posts',{expire:0}],['path','/blog'],['path','/en/blog'],['path','/blog-sitemap.xml'],['path','/(en)/en/blog/[slug]','page'],['path','/(pt)/(site)/blog/[slug]','page']]);});
test('other document types retain their tags without invalidating blog routes',async()=>{const r=route();await r.post('test-only',{_type:'product'});assert.deepEqual(JSON.parse(JSON.stringify(r.calls)),[['tag','sanity',{expire:0}],['tag','products',{expire:0}]]);});
