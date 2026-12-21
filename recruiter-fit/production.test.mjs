import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSharedLimit, productionHandler } from './production.mjs';
import evidence from './public-evidence.json' with { type: 'json' };

test('shared counter accepts only explicit success and propagates failures', async () => {
  for (const result of [0, 1]) {
    let body;
    const limit = createSharedLimit({ url: 'https://redis.example/', token: 'secret', now: () => 0, fetchImpl: async (_, options) => { body = JSON.parse(options.body); return Response.json({ result }); } });
    assert.equal(await limit(), result === 1);
    assert.equal(body[0], 'EVAL');
    assert.deepEqual(body.slice(-2), ['fit:window:0', 'fit:day:0']);
  }
  for (const payload of [{error:'failure'}, {result:'1'}, {}]) {
    const limit = createSharedLimit({url:'https://redis.example',token:'secret',fetchImpl:async()=>Response.json(payload)});
    await assert.rejects(limit());
  }
});

function response() {
  return { headers:{}, setHeader(k,v){this.headers[k]=v}, writeHead(status,headers){this.status=status;Object.assign(this.headers,headers)},end(body){this.data=JSON.parse(body)} };
}
test('production is disabled without shared protection and rejects foreign origins', async () => {
  const handler = await productionHandler({ANTHROPIC_API_KEY:'secret'});
  const health = response(); await handler({method:'GET',url:'/api/health',headers:{}},health);
  assert.deepEqual(health.data,{configured:false});
  const res = response(); await handler({method:'POST',url:'/api/fit',headers:{origin:'https://evil.example','content-type':'application/json'}},res);
  assert.equal(res.status,403);
  const disabled = response(); await handler({method:'POST',url:'/api/fit',headers:{origin:'https://domenicomoschitto.vercel.app','content-type':'application/json'}},disabled);
  assert.equal(disabled.status,503);
  assert.ok(!JSON.stringify(disabled.data).includes('secret'));
});

test('production validates parsed Vercel bodies and stops before AI when Redis fails', async () => {
  const { createFitServer } = await import('./server.mjs');
  let providerCalls = 0;
  const server = await createFitServer({evidenceRecords:evidence,apiKey:'test-key',production:true,publicOrigin:'https://portfolio.example',sharedLimit:async()=>{throw new Error('offline')},fetchImpl:async()=>{providerCalls++;throw new Error('must not run')}});
  const handler=server.listeners('request')[0];
  const headers={'content-type':'application/json',origin:'https://portfolio.example'};
  const invalid=response();await handler({method:'POST',url:'/api/fit',headers,body:{jobDescription:'short'}},invalid);
  assert.equal(invalid.status,400);
  const unavailable=response();await handler({method:'POST',url:'/api/fit',headers,body:{jobDescription:'Coordinate AI automation projects, stakeholder communications, API integrations and user training across operational teams.'}},unavailable);
  assert.equal(unavailable.status,503);assert.equal(providerCalls,0);
});
