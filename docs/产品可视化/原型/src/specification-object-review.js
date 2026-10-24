export function specificationObjectReview(objectKey,{spec='draft',param='length',drawing='valid'}={}){
 const draftView=spec!=='published',record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values});
 const parameter=param==='enum'?{value_kind:'text',number_value:null,uom_id:null}:{value_kind:'numeric',number_value:param==='mass'?(draftView?'2.100000':'2.000000'):(draftView?'1200.000000':'1000.000000')};
 return {kind:'specification-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,draftView,param,drawing,
  item:record('item','ITEM','实际物料主档与主单位尚未读取',{}),
  formal:record('product_spec_revision','FORMAL','原固定正式修订3的部分合成例',{revision_no:3,length_mm:'1000.000000',linear_mass_kg_m:'2.000000',pieces_per_pack:20}),
  draft:record('domain_draft','DRAFT','规格草稿当前头与并发版尚未读取',{}),
  proposed:draftView?record('product_spec_revision','PROPOSED','拟正式字段的部分例值；尚无正式修订号',{length_mm:'1200.000000',linear_mass_kg_m:'2.100000'}):null,
  parameter:record('engineering_parameter_value','PARAMETER','本次参数类型与部分候选值',parameter),
  definitionType:param==='enum'?'enum':'numeric',unitHint:param==='enum'?null:param==='mass'?'kg/m':'mm',
  displayedLength:draftView?1200:1000,actualPieceMass:null,actualTolerance:null,actualMeasurement:null,actualDefinitionRevision:null,actualDrawingUseAllowed:null,actualCurrentEligibility:null,
  conversionExample:{from:'mm',to:'m',factor:'0.001000',fromQuantity:'1000',toQuantity:'1'},actualConversion:null,
  newFormalRevisions:[],newDefinitions:[],newConversions:[],oldFormalOverwritten:false};
}
