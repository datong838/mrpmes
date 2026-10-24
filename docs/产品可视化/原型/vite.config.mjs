import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const docsRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const localDocs={name:'read-only-local-document-links',configureServer(server){server.middlewares.use((req,res,next)=>{let name;try{name=decodeURIComponent((req.url||'').split('?')[0])}catch{return next()};if(!/^\/(system|dbmodule|project-memory|产品可视化)\//.test(name)&&name!=='/新MES方案导航.html')return next();const file=path.resolve(docsRoot,'.'+name);if(!file.startsWith(docsRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return next();res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.json')?'application/json; charset=utf-8':'text/plain; charset=utf-8');fs.createReadStream(file).pipe(res)})}};


export default defineConfig({
  base: "./",
  build: {
    outDir: "dist/client",
    rollupOptions:{output:{manualChunks(id){
      if(id.includes('/node_modules/'))return 'react-runtime';
      if(/\/src\/(router|design|action-labels)\.js$/.test(id))return 'review-navigation';
      if(/\/src\/(form-(array-state|branch-state|row-branches|null-trial)|(return-(receipt|disposition)|customer-policy|order-change|commodity-trade)-presentation)\.js$/.test(id))return 'form-review-rules';
      if(/\/src\/(quality-measure-delta|quality-case-presentation|purchase-quote-presentation|supplier-quote-presentation|supplier-decision-presentation|supplier-quote-reference|supplier-quote-target-reference|purchase-quote-scope-reference)\.js$/.test(id))return 'form-review-rules';
      if(/\/src\/order-change-reference(?:-fixtures)?\.(js|json)$/.test(id))return 'form-review-rules';
      if(/\/src\/(SupplierQuote(Reference|Target)Picker|PurchaseQuoteScopePicker)\.jsx$/.test(id))return 'supplier-quote-reference-controls';
      if(id.includes('/src/ReviewScenario.jsx'))return 'review-scenario-context';
      if(id.includes('/src/terminal-design.json'))return 'terminal-presentation-directory';
      if(id.includes('/src/knowledge-sources.json'))return 'knowledge-source-content';
      if(/\/(Sales|Engineering|Planning|Shop|Quality)Workspace\.jsx$/.test(id))return 'tasks-order-production';
      if(/\/(Procurement|Warehouse|Mold|Equipment|Energy)Workspace\.jsx$/.test(id))return 'tasks-supply-assets';
      if(/\/(Finance|People|Content|Platform|BusinessManagement)Workspace\.jsx$/.test(id))return 'tasks-finance-governance';
    }}},
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [localDocs,react()],
});
