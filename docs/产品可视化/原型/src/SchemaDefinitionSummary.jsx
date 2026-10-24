import React from 'react';
import './schema-definition-summary.css';
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=v=>typeof v==='string'?(v===''?'""（空文本）':v):JSON.stringify(v);
const types={object:'对象',array:'明细集合',string:'文本',integer:'整数',number:'数值',boolean:'是／否',null:'明确空值'};
const formats={date:'日期（date）','date-time':'含时区时刻（date-time）',uuid:'UUID标识（uuid）',uri:'URI引用（uri）'};
const constraints={format:'格式',minLength:'最短字符数',maxLength:'最长字符数',minimum:'最小值（包含）',maximum:'最大值（包含）',exclusiveMinimum:'最小值（不含）',exclusiveMaximum:'最大值（不含）',minItems:'最少条数',maxItems:'最多条数',minProperties:'最少属性数',maxProperties:'最多属性数',multipleOf:'数值步长',uniqueItems:'明细唯一要求',pattern:'原格式表达式'};
export function schemaDefinitionSummary(schema){
 if(!object(schema))return null;
 const rows=[];
 if(Object.hasOwn(schema,'type')){const source=Array.isArray(schema.type)?schema.type:[schema.type];rows.push(['定义类型',source.map(x=>Object.hasOwn(types,x)?types[x]:text(x)).join(' 或 ')]);}
 if(Object.hasOwn(schema,'const'))rows.push(['定义固定值',text(schema.const)]);
 if(Array.isArray(schema.enum))rows.push(['可选定义值',schema.enum.length?schema.enum.slice(0,6).map(text).join('、')+(schema.enum.length>6?' … 共'+schema.enum.length+'项，完整见原结构':''):'原定义明确为空列表']);
 for(const [key,label]of Object.entries(constraints))if(Object.hasOwn(schema,key))rows.push([label,key==='format'&&Object.hasOwn(formats,schema[key])?formats[schema[key]]:text(schema[key])]);
 for(const [key,label]of [['oneOf','互斥分支'],['anyOf','可满足分支'],['allOf','共同约束']])if(Array.isArray(schema[key]))rows.push([label,String(schema[key].length)+' 组，需展开原结构核对']);
 if(Array.isArray(schema.required))rows.push(['当前层必填项',schema.required.length?schema.required.slice(0,8).join('、')+(schema.required.length>8?' … 共'+schema.required.length+'项，完整见原结构':''):'原定义明确为空列表']);
 if(Object.hasOwn(schema,'$ref'))rows.push(['引用原定义',text(schema.$ref)]);
 return rows.length||typeof schema.description==='string'?{description:typeof schema.description==='string'?schema.description:null,rows}:null;
}
export function SchemaDefinitionSummary({schema}){
 const summary=schemaDefinitionSummary(schema);if(!summary)return null;
 return <section className="schema-definition-summary" aria-label="所选原定义速读"><h3>所选原定义速读</h3><p className="schema-definition-note">以下说明字段要求；固定值和可选值均属于定义，不代表业务已发生。</p>{summary.description&&<p>{summary.description}</p>}<dl>{summary.rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value?.length>180?<details><summary>展开完整定义（{value.length}字符）</summary><pre>{value}</pre></details>:value}</dd></div>)}</dl><p className="schema-definition-note">其余嵌套、条件及引用请展开原字段结构。未列出的要求保持未定义，不推默认值或自动填值。</p></section>;
}
