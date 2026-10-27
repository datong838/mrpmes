import source from'./schemaCatalog.json';import{schemaIssues as shapeIssues}from'../ruleDrafts/ruleSchema.js';import{freeze,clone,assertJsonValue}from'./qpolCodec.js';
export const CATALOG=freeze(clone(source.entries));
export const contract=(family,phase)=>CATALOG.find(x=>x.family===family&&x.phase===phase);
export function schemaIssues(schema,value){try{assertJsonValue(value);return shapeIssues(schema,value);}catch(e){return[{path:'',code:'JSON_VALUE',message:e.message}];}}
