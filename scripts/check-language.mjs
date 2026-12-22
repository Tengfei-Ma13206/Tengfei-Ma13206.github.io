import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const code=await readFile(new URL("../assets/language.js",import.meta.url),"utf8");
function scenario({lang="en",path="/",browser="en-US",zone="Asia/Hong_Kong",saved=null}={}){
  let redirected=null,value=saved;
  vm.runInNewContext(code,{
    document:{documentElement:{lang}},
    URL,location:{href:"https://tengfeima.com"+path,replace:url=>{redirected=String(url);}},
    navigator:{languages:browser?[browser]:[],language:browser||undefined},
    localStorage:{getItem:()=>value,setItem:(_,v)=>{value=v;}},
    Intl:{DateTimeFormat:()=>({resolvedOptions:()=>({timeZone:zone})})}
  });
  return {redirected,value};
}
assert.equal(scenario().redirected,null);
assert.equal(scenario({browser:"zh-CN"}).redirected,"https://tengfeima.com/zh.html");
assert.equal(scenario({browser:"zh-Hant-TW",path:"/#work"}).redirected,"https://tengfeima.com/zh.html#work");
assert.equal(scenario({browser:"en-US",saved:"zh"}).redirected,"https://tengfeima.com/zh.html");
assert.equal(scenario({browser:"zh-CN",saved:"en"}).redirected,null);
assert.deepEqual(scenario({browser:"zh-CN",saved:"zh",path:"/index.html?lang=en#work"}),{redirected:null,value:"zh"});
assert.equal(scenario({browser:"",zone:"Asia/Shanghai"}).redirected,"https://tengfeima.com/zh.html");
assert.equal(scenario({browser:"",zone:"America/New_York"}).redirected,null);
assert.equal(scenario({lang:"zh-Hans",path:"/zh.html",browser:"en-US",saved:"en"}).redirected,null);
assert.deepEqual(scenario({lang:"zh-Hans",path:"/zh.html?lang=en",browser:"zh-CN"}),{redirected:"https://tengfeima.com/index.html?lang=en",value:null});
assert.deepEqual(scenario({lang:"zh-Hans",path:"/zh.html?lang=zh#work",saved:"en"}),{redirected:null,value:"en"});
assert.deepEqual(scenario({lang:"en",path:"/index.html?lang=zh#work",browser:"en-US",saved:"en"}),{redirected:"https://tengfeima.com/zh.html?lang=zh#work",value:"en"});
console.log("Language selection: 12 tests passed.");
