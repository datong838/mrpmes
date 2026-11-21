# -*- coding: utf-8 -*-
"""
把 _raw/*.json 原始快照 -> 20261121-A/ 脱敏 CSV 交付包。
- 只读本地快照，不连库；可重复运行。
- 脱敏：khdm -> C###；人名列 -> E###；金额乘 0.87（单价与金额同乘保勾稽）。
- 编码 UTF-8 BOM；首行老库原名，中文对照另存 字段中文对照.csv。
"""
import os, json, csv, hashlib, re

BASE = r'D:/MES/部分数据资料补齐'
RAW = os.path.join(BASE, '_raw')
BATCH = os.path.join(BASE, '20261121-A')
os.makedirs(BATCH, exist_ok=True)

FACTOR = 0.87
STAMP = '2026-11-21'
EXTRACTOR = 'MES解析项目组（只读自动导出，脚本 build_deliverable.py）'

# 字段中文对照（老库原名 -> 中文；本批次实际取到的列）
CN = {
 'xsfhdh':'发货单号','fhrq':'发货日期','khdm':'客户代码','bmdm':'部门代码','jzzt':'记账状态','shfs':'收货方式',
 'cx':'行号','wldm':'物料代码','pmno':'品名','iLength':'长度','iColor':'颜色','fhsl':'发货数量','hssl':'含税数量','js':'件数','xsydm':'销售员代码',
 'khddbh':'客户订单编号','wfddbh':'委外订单编号','cpdm':'产品代码','dhsl':'订货数量','dhjg':'订货价','orderAlPrice':'订单铝价','pmFee':'加工费',
 'billId':'账单编号','rowOrder':'行序','sourceBillId':'来源单据号','sourceBillRowOrder':'来源单行序','sourceType':'来源类型(N/Y)','iWeight':'重量','amount':'金额',
 'pjid':'票据ID','je':'金额','bz':'币种','hl':'汇率','fsrq':'发生日期','pjzl':'票据种类','auditState':'审核状态',
 'sourcePjid':'被核销单据','nowAmt':'本次核销额',
 'initQuantity':'期初数量','initReDoQuantity':'期初返工量','initBadQuantity':'期初不良量','inQuantity':'入库量','station':'库位',
 'zmye':'账面余额','wjsye':'未结算余额','wllx':'往来类型','payAmount':'已付金额','ykpje':'已开票金额','initAccDate':'建账日','initBillDate':'单据日',
 'iDate':'日期','topPrice':'高价','downPrice':'低价','pricePlatForm':'价格平台码','makePerson':'录入人',
 'Gydm':'工艺代码','Scsb':'生产设备','scheduleWeight':'计划吨位','finishWeight':'完成吨位',
 'wfddbh':'委外单号','ddhc':'订单行号','gydm':'工艺代码','pccx':'批次','sbdm':'设备代码','schedulQuantity':'计划数量','schedulWeight':'计划吨位','finishQuantity':'完成数量','SchedulState':'排程状态',
 'doDate':'日期','iCount':'班次数',
}
# 金额/单价字段（乘系数）；人数/客户字段（代号化）
MONEY = {'dhjg','orderAlPrice','pmFee','amount','je','nowAmt','zmye','wjsye','payAmount','ykpje','topPrice','downPrice'}
CUST  = {'khdm'}
PERSON= {'makePerson','xsydm'}
# 时间窗与用途说明
META = {
 'xsfhdml':('A1 对账','2026-08-01 ~ 2026-11-30','发货单头（近 4 个月）'),
 'xsfhdnr':('A1 对账','同上（按头的单号回连）','发货单行'),
 'khddnr':('A1 对账','jhsj 2026-08-01 ~ 2026-12-31','订单价税（按 cpdm，非 wldm）'),
 'sailBillDet':('A1 对账','全表 TOP 20000（2024-06 单号）','账单明细；与 2026 发货不同期，仅作金额形状样例，不参与跨表勾稽'),
 'hkhl':('A2 回款','fsrq 2026-02-01 ~ 2026-11-30','回款票据'),
 'hkhlHonourDet':('A2 回款','全量','核销明细'),
 'yearInitStoreForMegerPh':('A3 期初','全量','库存期初'),
 'wlkqcye':('A3 期初','全量','应收期初'),
 'yfkqcye':('A3 期初','全量','应付期初'),
 'cjAlPrice':('A4 铝价','2026-01-01 ~ 2026-08-31','铝价日线；仅高/低价，均价=(高+低)/2'),
 'scheduleTotalInfo':('A5 排程','2024-09-01 ~ 2024-11-30','排程日汇总（库内数据止于 2024-11）'),
 'orderSchedulDetails':('A5 排程','全表','订单工序级排程明细（库内 0 行）'),
 'scbzSchedule':('A5 排程','全量','设备班次日历'),
}

# 每份料的抽样键（单号/主键）与金额字段：用于 §8「每份料附 3 条人工核对样本」
SAMPLE_KEYS = {
 'xsfhdml':('xsfhdh',),
 'xsfhdnr':('xsfhdh','cx'),
 'khddnr':('khddbh','wfddbh'),
 'sailBillDet':('billId','rowOrder'),
 'hkhl':('pjid',),
 'hkhlHonourDet':('pjid','sourcePjid'),
 'yearInitStoreForMegerPh':('wldm','station'),
 'wlkqcye':('khdm','bz'),
 'yfkqcye':('khdm','bz'),
 'cjAlPrice':('iDate','pricePlatForm'),
 'scheduleTotalInfo':('iDate','Scsb'),
 'orderSchedulDetails':('wfddbh','ddhc'),
 'scbzSchedule':('sbdm','doDate'),
}
SAMPLE_AMT = ['je','amount','nowAmt','dhjg','orderAlPrice','pmFee','zmye','wjsye','payAmount','ykpje',
              'topPrice','downPrice','fhsl','initQuantity','finishWeight','iWeight','hssl']

def write_samples(manifest):
    out = os.path.join(BATCH,'抽样核对样本.csv')
    with open(out,'w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f)
        w.writerow(['料组','表名','单号/键字段','单号/键值','金额或数量字段','值','说明'])
        for m in manifest:
            tbl=m['table']; cols=m['columns']
            with open(os.path.join(BATCH,tbl+'.csv'),encoding='utf-8-sig') as fh:
                rows=list(csv.DictReader(fh))
            keys=[c for c in SAMPLE_KEYS.get(tbl,()) if c in cols]
            if not keys: keys=[cols[0]]
            amt=next((c for c in SAMPLE_AMT if c in cols), '')
            if not rows:
                w.writerow([m['group'],tbl,'/'.join(keys),'（空表 0 行）','', '', '该表当前无数据，无样本可附'])
                continue
            for r in rows[:3]:
                kv=' + '.join('%s=%s'%(k,r.get(k,'')) for k in keys)
                w.writerow([m['group'],tbl,'/'.join(keys),kv,amt,r.get(amt,''),
                            '从本批 CSV 摘录，供人工核对（非人工已核）'])
    print('抽样核对样本 =',out)

def norm(v, col, cmap, emap):
    if v is None or v == '': return ''
    s = str(v)
    if col in CUST:
        if s not in cmap: cmap[s] = 'C%03d' % (len(cmap)+1)
        return cmap[s]
    if col in PERSON:
        if s not in emap: emap[s] = 'E%03d' % (len(emap)+1)
        return emap[s]
    if col in MONEY:
        try:
            f = float(s) * FACTOR
            return ('%.2f' % f).rstrip('0').rstrip('.') if abs(f) < 1e15 else s
        except ValueError:
            return s
    return s

def main():
    cmap, emap = {}, {}
    manifest = []
    for fn in sorted(os.listdir(RAW)):
        if not fn.endswith('.json'): continue
        tbl = fn[:-5]
        d = json.load(open(os.path.join(RAW, fn), encoding='utf-8'))
        cols = d['columns']; rows = d['rows']
        if rows and not isinstance(rows[0], list): rows = [rows]
        out = os.path.join(BATCH, tbl + '.csv')
        with open(out, 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            w.writerow(cols)
            for r in rows:
                w.writerow([norm(v, c, cmap, emap) for v, c in zip(r, cols)])
        h = hashlib.sha256(open(out,'rb').read()).hexdigest()
        grp, window, note = META.get(tbl, ('','',''))
        manifest.append({'table':tbl,'group':grp,'window':window,'note':note,
                         'rows':len(rows),'columns':cols,'sha256':h,
                         'elapsed_ms':d.get('elapsed_ms'),'sql':d.get('sql','')})
    # 中文对照
    used = sorted({c for m in manifest for c in m['columns']})
    with open(os.path.join(BATCH,'字段中文对照.csv'),'w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f); w.writerow(['老库原名','中文含义'])
        for c in used: w.writerow([c, CN.get(c,'（待确认）')])
    # 脱敏对照（单独保管，不随交付外发 —— 放上级目录）
    with open(os.path.join(BASE,'脱敏代号对照表_不随交付外发.csv'),'w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f); w.writerow(['类型','原值','代号'])
        for k,v in cmap.items(): w.writerow(['客户',k,v])
        for k,v in emap.items(): w.writerow(['人员',k,v])
    # manifest
    write_samples(manifest)
    obj = {'batch':'20261121-A','stamp':STAMP,'purpose':'新系统设计演示数据替换（脱敏）',
           'source':'xd2025 / SQL Server 2008 R2','mode':'SELECT only / ReadOnly / NOLOCK / TOP n / <=10s',
           'extractor':EXTRACTOR,'sample_file':'抽样核对样本.csv',
           'desensitize':{'customer':'khdm -> C###','person':'人名列 -> E###','amount_factor':FACTOR,
                          'rule':'单价与金额同乘系数，保金额=单价×数量勾稽'},
           'files':manifest}
    with open(os.path.join(BATCH,'manifest.json'),'w',encoding='utf-8') as f:
        json.dump(obj,f,ensure_ascii=False,indent=2)
    print('CSV files =',len(manifest),' rows total =',sum(m['rows'] for m in manifest))
    print('客户代号',len(cmap),' 人员代号',len(emap))
    for m in manifest: print('  %-28s %6d  %s'%(m['table'],m['rows'],m['group']))

if __name__=='__main__': main()
