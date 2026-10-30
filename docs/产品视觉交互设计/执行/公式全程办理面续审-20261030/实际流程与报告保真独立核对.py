from pathlib import Path
import json
p=Path(__file__).resolve().parent
j=lambda n:json.loads((p/n).read_text())
a=j('09-完整试算原稿与报告.json');b=j('26-本稿发布完整原件.json');f=b['formula']
assert b==j('40-发布稿原件仍原.json')
assert f['id']=='FORMULA-NEW-7' and f['version']=='5' and f['controlVersion']=='11' and f['phase']==f['status']=='released' and f['binding']['state']=='consumed'
assert len(f['history'])==15 and len(b['checkReports'])==6
old={x['id']:x for x in a['checkReports']};new={x['id']:x for x in b['checkReports']}
assert all(new[k]==v for k,v in old.items())
assert new['CHECK-RUN-9']['outcome']=='incomplete' and len(new['CHECK-RUN-9']['cases'])==1
assert new['CHECK-RUN-10']['outcome']=='failed' and new['CHECK-RUN-10']['cases'][1]['actual']=='999'
assert new['CHECK-RUN-11']['cases'][1]['expected']==new['CHECK-RUN-11']['cases'][1]['actual']=='20'
assert new['CHECK-RUN-17']['cases'][1]['expected']==new['CHECK-RUN-17']['cases'][1]['actual']=='12'
for z in new['CHECK-RUN-17']['cases']:assert int(z['quantity'])*int(z['factor'])==int(z['actual'])==int(z['expected'])
c=j('13-部分批准原稿.json')['formula'];assert c['phase']=='submitted' and c['binding']is None and c['steps']['reviewer1']['status']=='approved' and c['steps']['reviewer2']['status']=='pending'
c=j('24-新提交全部批准原件.json')['formula'];assert c['phase']=='approved' and c['binding']['state']=='active' and all(v['status']=='approved'for v in c['steps'].values()) and c['submission']=='SUBMISSION-18'
assert [h['result'].get('decision')for h in f['history']if h['command']=='formula.approveDraft']==['partial_approved','rejected','partial_approved','all_approved']
assert j('33-旧系数五原试算仍原.json')['originalReport']==new['CHECK-RUN-11']
assert j('31-取消原预约完整资料.json')['formula']['schedule']is None
assert j('37-撤回后原限定绑定.json')['formula']['binding']['state']=='revoked'
assert j('32-到期系统只读结果.json')['result']['state']['formulaStatus']=='retired'
m=j('42-窄屏布局核对.json');assert m['width']==m['document']==390 and len(m['cases'])==2 and all(x['lastInside']and all(c['width']==c['scroll']for c in x['cells'])for x in m['cases'])
assert j('44-末日志.json')==[]
s=(p/'39-发布稿无重复发布按钮.txt').read_text();assert '本稿当前没有需要你办理的动作'in s and 'button "发布已审公式"'not in s
assert j('完整构建结果.json')['exitCode']==0 and j('完整构建结果.json')['sameSourcesAcrossBuild']
print('pass: 15 actual lifecycle writes, 6 immutable reports, independent 4*3=12/4*5=20, partial/all approvals, old reports preserved, narrow layout')
