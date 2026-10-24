export function energyAllocationObjectReview(objectKey,{boundary='components',reservation='original',valuation='quantity_only',priceTask='first',expenseBudget='over'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 const total=boundary==='children'?90:100,line=total-10-(reservation==='reverse'?20:0),reserved=reservation==='release'?0:10;
 return {kind:'energy-allocation-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{boundary,reservation,valuation,priceTask,expenseBudget},
  boundary:rec('energy_boundary_control','原计量边界与当前控制尚未读取'),decomposition:rec('energy_boundary_revision','原互斥分解与版本尚未读取'),
  component:rec('energy_boundary_component','稳定来源分量与完整子集尚未读取'),run:rec('energy_allocation_run','原分摊批次与量价尚未读取'),
  line:rec('energy_allocation_line','原目标行与基数尚未读取'),use:rec('energy_allocation_source_use','原来源使用与未分摊保留尚未读取'),
  adjustment:rec('energy_allocation_valuation_adjustment','原独立补价与调价尚未读取'),charge:rec('energy_charge_source','唯一原费用经济根尚未读取'),
  chargeEvent:rec('energy_charge_event','原确认费用与实际金额尚未读取'),
  quantityExample:{total,line,reserved,netConsumed:line+reserved,available:total-line-reserved},
  quantityOnlyExample:{amount:null,currency_code:null,valuation_id:null},
  repriceExample:{before:200,after:220,amount_delta:20,quantity_delta:0},
  economicExample:{budget:100,direct:60,energy:expenseBudget==='valid'?40:50},
  actualAvailableQuantity:null,actualNetAmount:null,actualEconomicRemaining:null,
  newRuns:[],newReversals:[],newReleases:[],newAdjustments:[],newPayments:[]};
}
