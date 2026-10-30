from pathlib import Path
import json
p=Path(__file__).resolve().parent
j=lambda n:json.loads((p/n).read_text())
t=lambda n:(p/n).read_text()
assert j('10-正式原排队结果.json')==j('21-正式原排队仍原.json')
assert j('16-原标签任务资料.json')==j('20-原标签任务仍原.json')
for n,snap,kind,key in [('06-诊断原排队结果.json','SNAPSHOT-DIAGNOSTIC','diagnostic','3'),('10-正式原排队结果.json','SNAPSHOT-COMPLETE','formal','4'),('29-零行原排队结果.json','SNAPSHOT-EMPTY','formal','5')]:
 x=j(n);a=x['result'];assert x['originalKey']=='DOC03-ORIGINAL-'+key and a['snapshotId']==snap and a['outputClass']==kind and a['jobState']=='queued' and a['outputJobId']=='OUTPUT-JOB-'+key and a['snapshotSubjectId']!=a['outputJobSubjectId']
x=j('30-零行排队原输入.json');a=x['originalJob'];assert x['sealedSnapshot']['complete'] and x['sealedSnapshot']['rowCount']=='0' and a['originalSnapshot']==x['sealedSnapshot'] and a['artifact'] is None and a['state']=='queued'
x=j('28-当前补打任务原字段.json')['originalJob'];assert x['id']=='REPRINT-JOB-6' and x['artifact'] is None and x['state']=='queued';a=x['intent'];assert a['originalJob']['id']=='JOB-LABEL-READY' and a['originalExecution']['state']=='succeeded' and a['intent']['copyCount']==2 and a['intent']['printerBindingId']=='PRINTER-BOUND-01' and a['intent']['terminalId']=='TERMINAL-DESKTOP-01'
for n,term in {'02-数据集原稿发布.txt':'这一版数据集已发布','03-报表模板原稿发布.txt':'这一版模板已发布','04-缺源不生成正式任务.txt':'数据没有收齐，不能作为正式报表','07-正式任务结果未知.txt':'暂时没有明确结果','08-首查仍未知.txt':'暂时还没有查到明确结果','12-查看权不授导出.txt':'当前的权限不能导出','13-PDF模板不冒CSV.txt':'文件格式不配套','14-原打印未知不得补打.txt':'上一次是否打印成功还不明确','15-改份数不能借补打批准.txt':'没有对应的有效批准','22-已发布不再催发布.txt':'按已发布版本核对封存资料','27-模板版本与后继.txt':'选择与本版配套的封存资料和输出格式','26-窄屏任务号可读.txt':'当前标签任务号：REPRINT-JOB-6'}.items():assert term in t(n),(n,term)
s=t('19-撤权遮蔽.txt');assert '当前不能读取或办理这份资料' in s and '记录6 ·'not in s and 'REPRINT-JOB-6'not in s
m=j('24-窄屏栏目布局.json');assert m['viewport']==m['document']==390 and len(m['cards'])==2 and all(c['lastInside'] and all(v['scroll']==v['width'] and v['whiteSpace']=='normal'for v in c['cells'])for c in m['cards'])
assert j('32-末日志.json')==[]
b=j('完整构建结果.json');assert b['exitCode']==0 and b['sameSourcesAcrossBuild']
print('actual page evidence: original results preserved; missing/zero/unknown/reprint boundaries and 390 layout passed')
