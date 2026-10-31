import gzip,json,pathlib,hashlib
p=pathlib.Path('docs/产品视觉交互设计/执行/方法质量实景接续-20261101')
a=json.loads(gzip.decompress((p/'质量界面原记录-1.json.gz').read_bytes())); b=json.loads(gzip.decompress((p/'质量界面原记录-2.json.gz').read_bytes())); h=b['handoff']; v=b['view']; body=h['qualityBody']; rules=h['policy']['body']['sourceRules']
checks=[]
def c(name,ok): checks.append({'name':name,'pass':bool(ok)}); assert ok,name
c('五项具名来源全部签发且各有独审与签发记录',len(a['sources'])==5 and all(x['state']=='issued' and x['review'] and x['issuance'] for x in a['sources']))
c('作者独审签发为三个不同岗位身份',len(set(a['delegation']['roles'].values()))==3)
c('五项依据独审及签发责任与实际授权一致',all(x['review']['actorId']==a['delegation']['roles']['reviewer'] and x['issuance']['actorId']==a['delegation']['roles']['issuer'] for x in a['sources']))
c('两工序完整覆盖且均需检验',{g['routeStepKey'] for g in body['groups']}=={'S1','S2'} and all(g['inspectionRequirement']=='inspect' for g in body['groups']))
lines=[x for g in body['groups'] for x in g['standards']]
c('两项上下限样件及必检与实际输入一致',len(lines)==2 and all(x['lowerLimit']=='9.000000' and x['upperLimit']=='11.000000' and x['sampleSize']==1 and x['required'] is True and x['standardOrigin']=='internal' for x in lines))
c('引用同一实际固定方法第1修订',all(x['samplingMethods']['methods'][0]['methodRevisionId']=='9531c823-ca54-4c2a-a728-c5f7ce7144b0' for x in lines))
c('五项来源保持同一父链',all(x['origin']==v['scope']['origin'] for x in a['sources']))
c('适用规则精确绑定质量第1版及其内容',h['scope']==v['scope'] and h['scope']['qualityDraftVersion']=='1' and h['scope']['qualityDraftId']=='6fe91944-2323-4a72-96d4-dbe9b163206c')
c('适用规则已独审签发且无待核写入',v['state']=='current_received' and v['current'] and v['pending'] is None and v['review']['decision']=='approve' and v['issued'])
c('两项内部要求参与判定且false和null原型保真',len(rules)==2 and all(x['decision']=='include' and x['mandatory'] is False and x['priority'] is None for x in rules))
c('标准要求不冒整包发布或检验放行',h['publicationCreated'] is False and h['qualityReleased'] is False and h['enterpriseIssued'] is False)
c('handoff标准与编制界面标准内容一致',a['body']==body)
out={'scope':'浏览器157实际可见原记录独立核对；本地合成交互，非真实MES运行','checks':checks,'allPass':all(x['pass'] for x in checks),'qualityScope':h['scope'],'issuedReceipt':v['issued']['receiptId'],'limits':['标准完整保存运输原件未单独下载；本次保全界面来源和签发handoff','整包来源仍不全，未接收/校验/审核/发布','未证明全工作区或六端验收']}
(p/'质量实际原记录独立核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print({'pass':len(checks),'receipt':v['issued']['receiptId']})
