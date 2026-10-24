// Offline checks of generated navigation data and pure UI functions. No browser or UI automation.
import {fileURLToPath} from 'node:url';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';
const dir=path.dirname(fileURLToPath(import.meta.url)),docs=path.dirname(dir),html=fs.readFileSync(path.join(docs,'新MES方案导航.html'),'utf8');
const data=JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const code=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];new vm.Script(code);
const els=new Map();function el(id){if(!els.has(id))els.set(id,{value:'',checked:false,hidden:false,innerHTML:'',textContent:id==='data'?JSON.stringify(data):'',style:{},offsetWidth:900,offsetHeight:600,clientWidth:1100,clientHeight:650,classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return[]},getBoundingClientRect(){return{left:0,top:0,right:224,height:67}},setAttribute(){}});return els.get(id)}
const context=vm.createContext({document:{getElementById:el,querySelectorAll(){return[]},querySelector(){return null}},requestAnimationFrame(){},location:{hash:''},setTimeout(){},clearTimeout(){},console,URL,URLSearchParams,getComputedStyle(){return{getPropertyValue(){return'#446be7'}}}});
const markdownEngine=html.match(/<script id="markdown-engine">([\s\S]*?)<\/script>/)[1];
vm.runInContext(markdownEngine,context);
vm.runInContext(code.split("$('revision').textContent")[0],context);const run=s=>vm.runInContext(s,context);let cases=[];function record(name,fn){fn();cases.push({name,passed:true})}
record('HTML脚本语法可解析',()=>assert.ok(code.length));record('全部节点ID唯一',()=>assert.equal(new Set(data.nodes.map(n=>n.id)).size,data.nodes.length));
record('主树无漏收且每份原文只有一个主位置',()=>{assert.equal(run('total(tree)'),data.nodes.length);const ids=run('(()=>{let a=[];function f(t){if(!t.children)a.push(t.id);else t.children.forEach(f)}f(tree);return a})()');assert.equal(new Set(ids).size,data.nodes.length)});
record('所有关系端点均为实际节点',()=>{const ids=new Set(data.nodes.map(n=>n.id));assert.ok(data.edges.every(e=>ids.has(e.source)&&ids.has(e.target)))});
record('初始图可收拢到一级分支',()=>{const s=run('folderHTML(tree)');assert.ok(s.includes('data-folder="domains"'));assert.ok(!s.includes('data-doc='))});
const cost=data.nodes.find(n=>n.path.endsWith('/368-U24D2成本模型111规则来源绑定与双操作候选闭合.md'));assert.ok(cost);
record('最新成本详细方案归财务域而不是被泛化规则吞掉',()=>assert.equal(cost.sub,'finance'));
record('打开目标祖先后可生成对应叶片与选中状态',()=>{run(`state.selected=${JSON.stringify(cost.id)};let p=parents.get(state.selected);while(p){state.open.add(p);p=parents.get(p)}`);const s=run('folderHTML(tree)');assert.ok(s.includes(`data-doc="${cost.id}"`));assert.ok(s.includes('selected'))});
record('选择文档写入稳定深链接',()=>{run(`choose(${JSON.stringify(cost.id)},false)`);assert.equal(context.location.hash,'doc='+encodeURIComponent(cost.id))});
record('标题/编号搜索生成真实结果',()=>{el('search').value='成本';run('state.page=0;results()');assert.ok(el('search-results').innerHTML.includes('data-result='))});
record('正文搜索有独立开关',()=>{el('fulltext').checked=true;el('search').value='cost_native.2';run('state.page=0;results()');assert.ok(el('search-results').innerHTML.includes('data-result='))});
record('无命中搜索有明确提示',()=>{el('search').value='NO_DOCUMENT_1A9F2E';run('state.page=0;results()');assert.ok(el('search-results').innerHTML.includes('没有匹配'))});
record('局部网图生成中心及入向出向分栏',()=>{run('state.mode="graph";renderGraph()');const s=el('map').innerHTML;assert.ok(s.includes('data-side="in"')&&s.includes('data-side="out"')&&s.includes(cost.id))});
record('缩放上下界受限',()=>{run('for(let i=0;i<30;i++)zoom(.1)');assert.equal(run('state.zoom'),1.6);run('for(let i=0;i<30;i++)zoom(-.1)');assert.equal(run('state.zoom'),.45)});
record('文档标签和正文不作为HTML执行',()=>assert.equal(run('esc("<script>x</script>")'),'&lt;script&gt;x&lt;/script&gt;'));
record('证据版本副本明确放入历史分支',()=>{const ns=data.nodes.filter(n=>n.path.includes('/证据版本/'));assert.ok(ns.length>0&&ns.every(n=>n.group==='history'))});
record('原文件链接使用本地相对路径',()=>{const h=run(`href(nodes.get(${JSON.stringify(cost.id)}))`);assert.ok(!h.includes('://')&&h.startsWith('system/'))});
record('用户规定的主HTML位于docs下',()=>assert.ok(fs.existsSync(path.join(docs,'新MES方案导航.html'))));

record('Markdown正文按章节、表格、列表和代码渲染',()=>{const n={path:'docs/test.md',body:'# 标题\n\n## 一节\n\n段落 **重点**。\n\n|列一|列二|\n|---|---|\n|甲|乙|\n\n- 第一项\n- 第二项\n\n```sql\nSELECT 1;\n```\n\n## 二节\n\n下文'};const result=run(`markdownReader(${JSON.stringify(n)})`);assert.ok(result.html.includes('doc-section')&&result.html.includes('<table>')&&result.html.includes('<ul>')&&result.html.includes('<pre>')&&result.html.includes('<strong>重点</strong>'));assert.equal(result.outline.length,3)});
record('正文原HTML和危险链接不会执行，图片不自动加载',()=>{const n={path:'docs/test.md',body:'<img src=x onerror=alert(1)>\n\n[危险](javascript:alert%281%29)\n\n![示意图](https://example.com/private.png)'};const result=run(`markdownReader(${JSON.stringify(n)})`);assert.ok(!result.html.includes('<img')&&!result.html.includes('href="javascript:'));assert.ok(result.html.includes('&lt;img'))});
record('相对正文链接解析到原文位置或已登记文档',()=>{const n=data.nodes.find(n=>n.path.endsWith('/00-新MES产品系统总体方案.md'));const result=run(`documentTarget('62-U7计划排程生产执行与纠正详细方案.md',${JSON.stringify(n)})`);assert.ok(result.doc);assert.equal(run(`documentTarget('javascript:alert(1)',${JSON.stringify(n)})`),null)});
record('全部纳管正文均可渲染，目录锚点不重复',()=>{run(`D.nodes.filter(n=>!n.reference).forEach(n=>{const r=markdownReader(n);if(new Set(r.outline.map(h=>h.id)).size!==r.outline.length)throw new Error(n.path)})`)});

const result={passed:true,scope:'离线脚本语法、数据完整性和核心界面函数；不是浏览器DOM布局或实屏验收',browser_interactions_executed:false,cases};fs.writeFileSync(path.join(dir,'静态交互核查结果.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({passed:true,cases:cases.length,browser_interactions_executed:false}));
