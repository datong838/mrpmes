import React,{useState} from 'react';
import {cuttingCaseTrial,cuttingReviewInput,sameCuttingCaseInput} from './cutting-case-review';
const labels={stockLengthMm:'原料长度',pieceLengthMm:'单件产品长度',headAllowanceMm:'头部余量',tailAllowanceMm:'尾部余量',kerfMm:'每处锯缝宽度',minimumReusableRemnantMm:'可复用余料阈值',maximumPieceCount:'最大件数',lastKerf:'末件计锯缝'};
const partLabels={head:'头部余量',product:'成品总长',kerf:'锯缝总长',tail:'尾部余量',remainder:'剩余料长'};
const colors={head:'#b7c3d4',product:'#748bd7',kerf:'#e4ad57',tail:'#a2b3c9',remainder:'#7bb7a0'};
export function CuttingCaseReview({examples,inputReference,resultReference,source}){
 const cases=examples?.cases||[],[selected,setSelected]=useState(cases[0]?.caseKey||''),[values,setValues]=useState(()=>cases[0]?cuttingReviewInput(cases[0].input):{});
 if(!cases.length||!inputReference||!resultReference)return <p className="notice">尚未定位原案例及完整输入结果，不补造计算参数或结果。</p>;
 const original=cases.find(row=>row.caseKey===selected),trial=cuttingCaseTrial(values),same=original&&sameCuttingCaseInput(values,original.input);
 function choose(row){setSelected(row.caseKey);setValues(cuttingReviewInput(row.input))}
 let position=0;
 return <details className="cutting-case-review"><summary>用原方案手工例看一根材料如何分配</summary>
  <p className="notice">只按320固定一根一维算法做本地精确算术示意。没有实际签发、企业采纳、规则运行、库存变动或多原料组合优化；各原例的阈值与末锯参数可能不同，请逐项核对。</p>
  <div className="segmented">{cases.map(row=><button key={row.caseKey} className={selected===row.caseKey?'active':''} onClick={()=>choose(row)}>原手工例 {row.caseKey}</button>)}</div>
  <div className="cutting-input-grid">{Object.keys(labels).filter(key=>key!=='lastKerf').map(key=><label key={key}>{labels[key]}{key==='maximumPieceCount'?'（件）':'（mm）'}<input inputMode={key==='maximumPieceCount'?'numeric':'decimal'} value={values[key]??''} onChange={e=>setValues({...values,[key]:e.target.value})}/></label>)}<label className="cutting-last-kerf"><input type="checkbox" checked={values.lastKerf===true} onChange={e=>setValues({...values,lastKerf:e.target.checked})}/>{labels.lastKerf}</label></div>
  {trial.kind!=='calculated'?<div className="notice error">{trial.kind==='waiting_input'?'请先补充：'+labels[trial.field]+'；缺项不补0。':trial.kind==='invalid_structure'?'请核对'+labels[trial.field]+'格式：长度按原6位精度非负小数，最大件数为0—1000000整数。':trial.kind==='infeasible'?'头尾余量超过原料长度，本例不可行；不能裁成0件成功。':'单件长度必须大于0，本例暂不能计算。'}</div>:<>
   <div className="stat-grid">{[[trial.output.pieceCount,'件数'],[trial.output.kerfCount,'锯缝次数'],[trial.output.remainingLengthMm+' mm','剩余料长'],[trial.output.remnantKind==='reusable'?'可复用':'废料','按当前阈值分类']].map(([value,label])=><div className="stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
   {trial.normalized.stockLengthMm==='0'?<p>原料长度为0，本例没有可绘图长度。</p>:<div className="cutting-length-diagram"><svg viewBox="0 0 800 60" role="img" aria-label="原料长度在头部成品锯缝尾部与余料之间守恒"><rect x="20" y="18" width="760" height="32" rx="4" fill="#eef2f7"/>{trial.parts.map(part=>{const x=20+position*760;position+=part.width;return <rect key={part.key} x={x} y="18" width={part.width*760} height="32" fill={colors[part.key]}/>})}</svg><p className="footnote">比例仅示意；精确长度见下方，不是实际下料位置图。</p></div>}
   <div className="cutting-part-values">{trial.parts.map(part=><div key={part.key}><i style={{background:colors[part.key]}}/><span>{partLabels[part.key]}</span><strong>{part.length} mm</strong></div>)}</div>
   <p className="notice">守恒核对：头部＋成品＋锯缝＋尾部＋余料＝{trial.normalized.stockLengthMm} mm。余料 {trial.output.remainingLengthMm} mm 与当前阈值 {trial.normalized.minimumReusableRemnantMm} mm 比较；分类不生成库存余料。</p>
  </>}
  <details><summary>原手工预期与当前试算的关系</summary><p>{same?'当前输入与原手工例同值，可并列比较。':'当前参数已调整，原手工预期不能自动套给新输入。'}</p><p>原例{selected}人工预期：{original.expected.pieceCount}件、{original.expected.kerfCount}处锯缝、余料{original.expected.remainingLengthMm} mm、{original.expected.remnantKind==='reusable'?'可复用':'废料'}。这是原方案独立手工预期，不是已运行的业务回执。</p></details>
  <div className="chips"><button onClick={()=>source({title:'切割原手工案例',reference:examples.source,content:original})} data-drilldown-kind="source">原案例与手工预期</button><button onClick={()=>source({title:'切割固定输入',reference:inputReference.source,content:inputReference.schema})} data-drilldown-kind="source">八项原输入依据</button><button onClick={()=>source({title:'切割固定结果',reference:resultReference.source,content:resultReference.schema})} data-drilldown-kind="source">四项原结果依据</button></div>
 </details>;
}
