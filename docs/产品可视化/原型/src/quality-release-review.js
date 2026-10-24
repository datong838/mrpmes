export function qualityReleaseObjectReview(objectKey,{rights='unknown',scope='customerA',disposition='rework'}={}){
 const complete=rights==='disjoint',scopeMatches=scope==='customerA'?true:scope==='customerB'?false:null;
 return {kind:'quality-release-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,disposition,
  release:{table:'quality_release',key:objectKey+':RELEASE',title:'特定客户用途放行的部分独立例',values:{released_qty:'20.000000',purpose:'specified_customer'},displayOnly:{uom_id:'kg（量纲示意，真实单位身份未读）'}},
  rightsExample:{physical:100,ordinary:70,special:20,restricted:10,complete,scopeMatches,quantityForPurpose:complete&&scopeMatches!==null?(scopeMatches?90:70):null},
  quotaExample:{authorized:10,used:7,reversed:2,restored:0,available:3},
  originExample:{original:20,stock:8,custody:4,consumed:5,delivered:3},
  actualAvailableQuantity:null,actualBasisControl:null,actualRemainingAllowance:null,
  actualScopeAccounts:'not_read',actualPhysicalSelection:null,actualDispositionEffect:null,
  newReleases:[],newUses:[],newReversals:[],newStockTransactions:[],newScopeMovements:[]};
}
