export function marketRiskReview(objectKey,{series='missing',sourceMode='successor',riskMode='incompatible',cut='same',owner='entity',contract='different',trade='pending',lots='4',closed=6,reversed=0,otherCloseUse=true}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 const proposed=/^[1-9]\d*$/.test(String(lots))&&Number.isSafeInteger(Number(lots))&&Number(lots)<=2147483647?Number(lots):null;
 return {kind:'market-risk-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{series,sourceMode,riskMode,cut,owner,contract,trade},
  series:rec('market_price_series','原系列单位币种及交易日历尚未读取'),observation:rec('market_price_observation','原价格观察与更正链尚未读取'),
  economic:rec('exposure_economic_source','真实经济根及阶段后继来源尚未读取'),snapshot:rec('exposure_snapshot','原冻结敞口量与政策尚未读取'),context:rec('exposure_snapshot_context','原完整上下文及双截点尚未读取'),root:rec('exposure_snapshot_root','完整经济根风险分量尚未读取'),
  view:rec('exposure_coverage_view','当前覆盖分析账与真实CAS尚未读取'),coverage:rec('exposure_match_allocation','全部根腿覆盖及原反向尚未读取'),
  trade:rec('commodity_trade','真实已有成交所有者与冻结合约尚未读取'),close:rec('commodity_close_allocation','原开平腿全部匹配尚未读取'),settlement:rec('trade_settlement','原结算损益及财务联系尚未读取'),planLine:rec('fund_plan_line','原预测资金行及实际联系尚未读取'),
  riskExample:{long:60,short:60,gross:120,signedNet:riskMode==='compatible'?0:null},
  phaseExample:{original:100,remaining:40,successor:60,combined:100},
  coverageExample:{legRiskTonnes:40,currentViewUsed:25,legacyNullViewUsed:5,remaining:10},
  closeExample:{openLots:10,allMatchedLots:closed+(otherCloseUse?1:0),reversedLots:reversed,remainingLots:10-closed-(otherCloseUse?1:0)+reversed,proposedLots:proposed},
  actualMarketObservation:null,actualExposure:null,actualCoverageAvailable:null,actualCloseAvailable:null,actualProfit:null,
  newPriceApprovals:[],newSnapshots:[],newCoverageMatches:[],newTrades:[],newCloseMatches:[],newPayments:[]};
}
