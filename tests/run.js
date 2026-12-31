// Runs every tests/*.test.js (each in its own process, four at a time, 5 min limit each) and prints a summary.
// Usage: node tests/run.js            exit code 1 if anything failed
const {execFile}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const files=fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')).sort();
let next=0,failed=0;
const run=f=>new Promise(done=>execFile(process.execPath,[path.join(__dirname,f)],{encoding:'utf8',timeout:300000},(err,stdout,stderr)=>{
  const out=stdout+stderr,pass=(out.match(/^PASS /gm)||[]).length;
  const bad=out.split('\n').filter(l=>/^FAIL |Error|STUCK/.test(l)),hung=err&&err.killed;
  if(bad.length||err)failed++;
  console.log(`${bad.length||err?'✗':'✓'} ${f.padEnd(34)} ${pass} pass${bad.length?`, ${bad.length} fail`:''}${hung?', timed out':''}`);
  bad.forEach(l=>console.log('    '+l));
  done();
}));
const worker=async()=>{while(next<files.length)await run(files[next++])};
Promise.all(Array.from({length:Math.min(4,os.cpus().length)},worker)).then(()=>{
  console.log(failed?`\n${failed} test file(s) failed`:'\nall tests passed');
  process.exit(failed?1:0);
});
