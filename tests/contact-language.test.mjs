import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const rateLimit = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../src/lib/rate-limit.ts', import.meta.url), 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, {exports:rateLimit});
const translations = JSON.parse(fs.readFileSync(new URL('../src/lib/i18n/en.json', import.meta.url)));
const source = fs.readFileSync(new URL('../src/app/api/contact/route.ts', import.meta.url), 'utf8');
function handler({ confirmationError = false } = {}) {
  const sent = [];
  const testModule = { exports: {} };
  const mockResend = class { emails = { send: async data => { sent.push(data); return {error: confirmationError && sent.length===2 ? {message:'simulated'} : null}; } }; };
  vm.runInNewContext(ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, {
    module: testModule, exports: testModule.exports,
    require: name => name==='@/lib/rate-limit'?rateLimit:name==='resend'?{Resend:mockResend}:name==='next/server'?{NextResponse:{json:(body,options={})=>({body,status:options.status||200})}}:{translate:(text,locale)=>locale==='en'?(translations[text]||text):text},
    process:{env:{RESEND_API_KEY:'mock-key',CONTACT_FROM_EMAIL:'Rino <sender@example.test>',CONTACT_TO_EMAIL:'inbox@example.test'}},
    console:{error:()=>{}},
  });
  return {send:body=>testModule.exports.POST({json:async()=>body}),sent};
}
const form={name:'Test Person',email:'person@example.test',company:'Example',message:'Discuss a project'};
test('English confirmation uses English copy and /en; delivery addresses stay server-controlled',async()=>{const h=handler();const r=await h.send({...form,locale:'en',to:'untrusted@example.test'});assert.equal(r.status,200);assert.equal(h.sent.length,2);assert.equal(h.sent[0].to,'inbox@example.test');assert.equal(h.sent[1].to,form.email);assert.match(h.sent[1].html,/<html lang="en">/);assert.match(h.sent[1].html,/Hello, Test!/);assert.match(h.sent[1].html,/https:\/\/rcdesign.com.br\/en/);assert.doesNotMatch(h.sent[1].html,/Recebemos|Visitar|Mensagem recebida/);});
test('Existing submissions without a language retain Portuguese',async()=>{const h=handler();assert.equal((await h.send(form)).status,200);assert.match(h.sent[1].html,/<html lang="pt-BR">/);assert.match(h.sent[1].subject,/Recebemos/);});
test('Invalid language and invalid email do not send mail',async()=>{const h=handler();assert.equal((await h.send({...form,locale:'fr'})).status,400);const r=await h.send({...form,locale:'en',email:'invalid'});assert.equal(r.body.message,'Invalid email address');assert.equal(h.sent.length,0);});
test('HTML is escaped and confirmation failure does not cause duplicate lead submissions',async()=>{const h=handler({confirmationError:true});const r=await h.send({...form,locale:'en',name:'<script>alert(1)</script>',message:'<img src=x onerror=alert(1)>'});assert.equal(r.status,200);assert.doesNotMatch(h.sent[0].html,/<img src=x/);assert.match(h.sent[0].html,/&lt;img/);assert.equal(h.sent.length,2);});
test('Honeypot submissions are accepted silently without sending mail',async()=>{const h=handler();const r=await h.send({...form,website:'https://spam.example'});assert.equal(r.status,200);assert.equal(h.sent.length,0);});
test('The same address is limited to three submissions per hour',async()=>{const h=handler();for(let i=0;i<3;i++)assert.equal((await h.send(form)).status,200);const r=await h.send({...form,email:'PERSON@example.test'});assert.equal(r.status,429);assert.equal(h.sent.length,6);});
test('Leads are still delivered after the hourly confirmation limit',async()=>{const h=handler();for(let i=0;i<31;i++)assert.equal((await h.send({...form,email:`person${i}@example.test`})).status,200);assert.equal(h.sent.length,61);});
test('Rate limit window expires',()=>{const allow=rateLimit.createRateLimiter({limit:1,windowMs:100});assert.equal(allow('a',0),true);assert.equal(allow('a',50),false);assert.equal(allow('a',100),true);});
