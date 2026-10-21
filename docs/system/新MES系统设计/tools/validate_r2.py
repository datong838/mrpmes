# -*- coding: utf-8 -*-
"""R2来源/引用/合成算术核查，不连接或模拟MES业务实现。"""
from pathlib import Path
import csv,json,hashlib,re
from decimal import Decimal,ROUND_HALF_UP
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'R2证据与台账'
def rows(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
checks=[]
def check(name,ok,detail):checks.append({'name':name,'pass':bool(ok),'detail':detail})
check('本轮方案文档齐备',all(any(ROOT.glob(str(i).zfill(2)+'-*.md')) for i in range(20,26)),'20—25方案/合同/算例/源码决定/核查记录齐备')
cap=rows(OUT/'业务能力组目录.csv');perm=rows(OUT/'214权限逐项承接.csv');forms=rows(OUT/'293窗体承接状态.csv');actions=rows(OUT/'2872动作分类与候选别名.csv');cases=rows(OUT/'16组合成设计算例.csv');capids={x['能力组ID'] for x in cap}
check('能力组与权限键集',len(cap)==70 and len(capids)==70 and len(perm)==214 and {x['权限追溯ID'] for x in perm}=={x['追溯ID'] for x in rows(ROOT/'旧214权限项与新产品对照.csv')} and all(x['能力组ID'] in capids and x['验收']=='未执行' for x in perm),'70目录组，不是70总功能；214项权限保留')
member=[x for c in cap for x in c['来源权限ID'].split(',')]
check('归组未丢失或重复权限',len(member)==214 and len(set(member))==214 and set(member)=={x['权限追溯ID'] for x in perm},'跨模块同业务归组不合并原动作权限')
check('窗体完整及待办真实',len(forms)==293 and {x['窗体追溯ID'] for x in forms}=={x['追溯ID'] for x in rows(ROOT/'旧293窗体与新产品对照.csv')} and sum(not x['能力组候选'] for x in forms)==259 and all(c in capids for x in forms for c in x['能力组候选'].split(',') if c),'34显式候选；259仍待语义对应，未假填覆盖')
oldact=rows(ROOT/'详细控件动作证据台账.csv')
check('动作池完整与分类',len(actions)==2872 and {x['动作候选ID'] for x in actions}=={x['候选ID'] for x in oldact} and sum(x['分类候选']=='分隔符残留，不计独立能力' for x in actions)==202,'不删原候选，202分隔符不算能力')
text=(ROOT/'22-R2核心业务动作详细合同.md').read_text();contractids=set(re.findall(r'^## (CMD-\d+) ',text,re.M));ct=set(re.findall(r'^## (CASE-\d+) ',(ROOT/'23-R2设计算例与异常验收矩阵.md').read_text(),re.M))
check('合同算例引用',len(contractids)==16 and len(cases)==16 and len(ct)==16 and all(i in contractids for x in cases for i in x['合同ID'].split(',')) and all(i in ct for i in re.findall(r'CASE-\d+',text)) and all(i in capids for i in re.findall(r'CAP-\d+',text)),'合同包和合成案例有引用；不表示全部业务已细化')
source=json.loads((ROOT/'来源文件指纹清单.json').read_text());src=Path(source['source_root']);paths={p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file()}
check('客户端资料未变',paths=={x['path'] for x in source['files']} and all(hashlib.sha256((src/x['path']).read_bytes()).hexdigest()==x['sha256'] for x in source['files']),f"{len(paths)}文件集合及哈希")
sql=json.loads((OUT/'R2源码阅读指纹.json').read_text());check('本轮SQL证据未变',len(sql)==9 and all(hashlib.sha256(Path(x['path']).read_bytes()).hexdigest()==x['sha256'] for x in sql),'9个静态过程；未执行')
b=json.loads((ROOT/'数据库候选基线.json').read_text());check('数据库候选未改',hashlib.sha256(Path(b['path']).read_bytes()).hexdigest()==b['sha256'],'只读model.json基线')
# 对文档预期作独立十进制/整数算术核查；无MES状态机实现。
calc=[]
def arithmetic(name,actual,expected):calc.append({'name':name,'actual':str(actual),'expected':str(expected),'pass':actual==expected})
arithmetic('CASE-01每根件数',(6080-80)//(1000+5),5);arithmetic('CASE-01余料',6080-80-5*1000-5*5,975);arithmetic('CASE-01六件所需',80+6*1000+6*5,6110)
arithmetic('CASE-02未转',100-30-25,45);arithmetic('CASE-05剩余',100-40,60);arithmetic('CASE-06理论重量',Decimal(10)*6*Decimal('1.5'),Decimal('90'));arithmetic('CASE-06良品折算',8*2,16);arithmetic('CASE-06工时',2+3,5)
arithmetic('CASE-09未预留',100-20-(30-20),70);arithmetic('CASE-09盘盈',85-80,5);arithmetic('CASE-10未收',100-55,45);arithmetic('CASE-11未返',100-60,40);arithmetic('CASE-12实发',40+70,110)
net=(Decimal('125.50')*Decimal('20.125')).quantize(Decimal('.01'),rounding=ROUND_HALF_UP);tax=(net*Decimal('.13')).quantize(Decimal('.01'),rounding=ROUND_HALF_UP)
arithmetic('CASE-13未税',net,Decimal('2525.69'));arithmetic('CASE-13税',tax,Decimal('328.34'));arithmetic('CASE-13总额',net+tax,Decimal('2854.03'));arithmetic('CASE-14余额',1000-600-300,100);arithmetic('CASE-15工时费用',(2+3)*60,300)
arithmetic('RD-04字面库存分支',10*((1081-80)//(1000+5)),0)
(OUT/'算术复核结果.json').write_text(json.dumps({'status':'PASS_SYNTHETIC_ARITHMETIC_ONLY' if all(x['pass'] for x in calc) else 'FAIL','cases':calc,'old_system_execution':False,'mes_business_test':False},ensure_ascii=False,indent=2)+'\n')
check('独立算术核对',all(x['pass'] for x in calc),f'{len(calc)}项算术，非业务实现测试')
broken=[]
for p in ROOT.glob('*.md'):
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  target=target.strip('<>').split('#')[0]
  if target and not target.startswith(('http://','https://')) and not (p.parent/target).exists():broken.append([p.name,target])
check('文档本地链接',not broken,broken or '全部本地链接可达')
result={'status':'PASS_R2_DOCUMENT_STATIC_ONLY' if all(x['pass'] for x in checks) else 'FAIL','checks':checks,'business_acceptance':False,'real_customer_cases_verified':False,'pending_form_semantics':259,'unlabeled_action_candidates':235}
(OUT/'R2静态核查结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2));raise SystemExit(not all(x['pass'] for x in checks))
