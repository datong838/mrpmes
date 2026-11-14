# coding: utf-8
from pathlib import Path
from decimal import Decimal
import json
r=Path(__file__).parent;x=json.loads((r/'三源合并-a60修后独立正例完整原文.json').read_text());d=x['data'];checks=[]
for p in d['payments']:
 b=next(b for b in x['initialBudgets'] if b['payment']['paymentId']==p['id']);a=[a for a in d['payrollAllocations'] if a['payment_id']==p['id']];used=sum((Decimal(a['payment_amount'])*(-1 if a['allocation_kind']=='reverse' else 1) for a in a),Decimal(0));remaining=Decimal(p['amount'])-used;assert Decimal(b['payment']['payrollNetUsed'])==used and Decimal(b['payment']['remainingAmount'])==remaining
 recipients=[]
 for line in [l for l in d['lines'] if l['payment_id']==p['id']]:
  rev=next(v for v in d['revisions'] if v['id']==line['current_revision_id']);lineUsed=sum((Decimal(a['payment_amount'])*(-1 if a['allocation_kind']=='reverse' else 1) for a in a if a['payment_counterparty_line_id']==line['id']),Decimal(0));expected=Decimal(rev['actual_amount'])-lineUsed;actual=next(v for v in b['recipients'] if v['lineId']==line['id']);assert Decimal(actual['usedAmount'])==lineUsed and Decimal(actual['remainingAmount'])==expected;recipients.append({'lineId':line['id'],'currency':line['currency_code'],'used':str(lineUsed),'remaining':str(expected),'passed':True})
 assert b['sourceCompletenessEstablished'] is False and b['currentWriterAuthorized'] is False
 checks.append({'paymentId':p['id'],'currency':p['currency_code'],'direction':p['direction'],'originalAmount':p['amount'],'used':str(used),'remaining':str(remaining),'recipients':recipients,'passed':True})
assert x['composition']['semanticReferenceClosureVerified'] is True and x['composition']['liveSourceCompletenessEstablished'] is False and x['doesNotGrantExecution'] is True
report={'scope':'Independent Decimal initial-root and stable-line budget recalculation of current a60 fresh positive, never sum unlike currencies or claim external source/writer authority.','checks':checks,'payments':len(checks),'lines':sum(len(c['recipients']) for c in checks),'allPassed':True};(r/'三源合并-a60根行预算独立重算.actual.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'payments':report['payments'],'lines':report['lines'],'allPassed':True}))
