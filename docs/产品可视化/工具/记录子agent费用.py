#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Keep one last verifiable cumulative usage per directly delegated session."""
from pathlib import Path
from decimal import Decimal
import json
ROOT=Path(__file__).resolve().parents[3]
parent='01a15dd9-9d55-7653-956d-33998aa41131'
allowed={'/root/quality_result_pages','/root/warehouse_result_pages','/root/finance_result_pages','/root/people_result_pages'}
ledger=ROOT/'docs/dbmodule/对话Token与非缓存市场价记录.json'
data=json.loads(ledger.read_text());records={}
for log in (Path.home()/'.codex/sessions').glob('*/*/*/*.jsonl'):
 try:
  with log.open() as stream:
   meta=json.loads(next(stream)).get('payload',{})
   agent=meta.get('agent_path')
   if meta.get('parent_thread_id')!=parent or agent not in allowed:continue
   sid=meta.get('id');usage=None;cutoff=None
   if not sid:continue
   for line in stream:
    try:item=json.loads(line)
    except json.JSONDecodeError:continue
    payload=item.get('payload',{})
    if payload.get('type')=='token_count' and payload.get('info',{}).get('total_token_usage'):
     usage=payload['info']['total_token_usage'];cutoff=item.get('timestamp')
   if usage is None:continue
 except (OSError,StopIteration,json.JSONDecodeError):continue
 inp=Decimal(str(usage.get('input_tokens',0)));out=Decimal(str(usage.get('output_tokens',0)))
 price_in=Decimal(str(data['input_usd_per_million']));price_out=Decimal(str(data['output_usd_per_million']))
 record={'threadId':sid,'agentPath':agent,'parentThreadId':parent,'sourceLog':str(log),'cutoffUtc':cutoff,'usage':usage,'referenceInputUsdPerMillion':str(price_in),'referenceOutputUsdPerMillion':str(price_out),'referenceUsd':str((inp*price_in+out*price_out)/Decimal(1000000)),'basis':'本子会话最后可证累计一次；全部input按原非缓存历史参考价，缓存/推理不重复加计；非实际账单'}
 if sid not in records or (record['cutoffUtc'] or '')>(records[sid]['cutoffUtc'] or ''):records[sid]=record
ordered=sorted(records.values(),key=lambda r:(r['agentPath'],r['threadId']))
if not ordered:
 print('No verifiable delegated-session usage; no amount invented')
else:
 subtotal=sum((Decimal(r['referenceUsd']) for r in ordered),Decimal(0))
 data['visualization_subagent_usage']={'scope':'本root直接授权的四领域子agent会话；各会话只取最后累计一次，连续followup仍同会话不重计；与主对话、旧四日志及goal计量分列，不合成实际账单','records':ordered,'sessionCount':len(ordered),'referenceSubtotalUsd':str(subtotal),'actualBilledUsd':None,'parentAndGoalTotalsAdded':False}
 ledger.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 start='<!-- VIS-SUBAGENT-USAGE-START -->';end='<!-- VIS-SUBAGENT-USAGE-END -->'
 rows=['|领域子agent|子会话|累计token|日志截至UTC|非缓存历史参考USD|','|---|---|---:|---|---:|']
 for r in ordered:rows.append('|'+r['agentPath']+'|'+r['threadId']+'|'+str(r['usage'].get('total_tokens','未给出'))+'|'+str(r['cutoffUtc'])+'|'+r['referenceUsd']+'|')
 block=start+'\n## 四领域子agent独立会话用量\n\n'+('\n'.join(rows))+f'\n\n各子会话仅取最后可证累计一次，同会话followup继续累计，不叠加截点。以上{len(ordered)}个子会话非缓存历史参考小计USD {subtotal}；与主对话、旧四日志及goal计量分列，不合成实际账单。缓存已在input、推理已在output，不再加计；未获实际账单和未知工具费用不补造。仍执行中的会话以后续可证事件更新。\n'+end
 md=ledger.with_suffix('.md');text=md.read_text()
 if start in text:text=text[:text.index(start)]+block+text[text.index(end)+len(end):]
 else:text+='\n\n'+block+'\n'
 md.write_text(text)
 print('delegated sessions',len(ordered),'reference subtotal USD',subtotal)
