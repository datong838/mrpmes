# -*- coding: utf-8 -*-
"""Read-only archived observation audit; never creates live owners or business rows."""
import json, hashlib
from pathlib import Path
ROOT = next(p for p in Path(__file__).resolve().parents if (p/'docs/project-memory/README.md').is_file())
BASE = ROOT / 'docs/产品视觉交互设计'
HERE = Path(__file__).resolve().parent
load = lambda p: json.loads(p.read_text())
canon = lambda x: json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
sha = lambda x: hashlib.sha256(canon(x)).hexdigest()
raw = load(HERE/'同父浏览器BOM第2版原读材料.json')['observation']
catalogs = {'spec':'productSpecification/specContractCatalog.json','route':'engineeringBundle/routeContractCatalog.json','bom':'engineeringBundle/bomContractCatalog.json'}
roles={}
for role, name in catalogs.items():
    catalog=load(BASE/'交互原型/src/domains'/name)
    records=[]
    for original in raw['roles'][role]['records']:
        command=original['input']['identity']['command']
        identity=next(v for v in catalog['identities'].values() if v['command']==command)
        records.append({'head':original['head'],'inputIdentity':original['input']['identity'],'selection':identity['selection'],
            'schemaSources':[v for v in catalog['manifest'] if v['command']==command],
            'schemas':identity['schemas'],'contentDigestMatchesBody':sha(original['head']['body'])==original['head']['digest'],
            'lineReferenceRegistry':{'state':'incomplete','reason':'正文稳定键不自证持久line/ref行或正式codec注册'},
            'scope':'archived synthetic received original; not a live source capability'})
    roles[role]={'records':records,'codecState':'head body canonical SHA only; formal line/ref codec and registry not proven'}
sources=raw['roles']['bom']['sources']
pairs=[]
for f,p in [('formula','program'),('executionFormula','executionProgram')]:
    formula,program=sources[f],sources[p]
    pairs.append({'formula':formula['id'],'program':program['id'],'basis':program['outputBasis'],
        'formulaDigest':sha(formula['original'])==formula['contentDigest'],
        'programDigest':sha(program['original'])==program['contentDigest'],
        'binding':program['formulaRevisionId']==formula['id'] and program['formulaContentDigest']==formula['contentDigest'],
        'formalGovernance':'incomplete; local original is not formal compile/adoption/Scope evidence'})
revoked=load(HERE/'同父浏览器撤规格读后的BOM材料.json')['observation']
restored=load(HERE/'同父浏览器恢复规格读仍失写材料.json')['observation']
checks={'all_body_digests':all(v['contentDigestMatchesBody'] for r in roles.values() for v in r['records']),
        'program_pairs':all(x['formulaDigest'] and x['programDigest'] and x['binding'] for x in pairs),
        'source_revocation':revoked['roles']['spec']['state']=='denied' and revoked['roles']['route']['state']=='denied' and all(x['routeSource'] is None for x in revoked['roles']['bom']['records']),
        'restore_same_all_originals':all(raw['roles'][r]['records']==restored['roles'][r]['records'] for r in ['spec','route','bom']),
        'no_writer_restore':not restored['roles']['spec']['authority']['author'] and not restored['roles']['bom']['authority']['author']}
out={'scope':'exact archived material/source audit, not formal checker/report or current owner reconstruction','roles':roles,
     'programPairs':pairs,'nestedClosure':'incomplete as explicit child source completeNestedClosure=false',
     'quality':'external_missing','checks':checks,'passed':all(checks.values())}
(HERE/'同父材料准确Schema与源摘要核查.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':checks,'passed':out['passed']},ensure_ascii=False))
assert out['passed']
