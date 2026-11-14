#!/usr/bin/env python3
"""从 P01 现有两份候选重建字段视觉提示，不推断权限或验收。"""
import csv
from pathlib import Path

base = Path(__file__).resolve().parents[1] / 'docs/产品视觉交互设计/设计基础'
with (base / 'P01-583显示字段设计输入.csv').open(encoding='utf-8-sig', newline='') as f:
    fields = list(csv.DictReader(f))
with (base / 'P01-页面族全工作区候选清单-视觉推进.csv').open(encoding='utf-8-sig', newline='') as f:
    pages = {r['工作区']: r for r in csv.DictReader(f)}
with (base / 'P01-56工作区首屏可见字段观察.csv').open(encoding='utf-8-sig', newline='') as f:
    observations = {r['工作区']: r for r in csv.DictReader(f)}
assert len(fields) == 583 and len(pages) == 56 and set(observations) == set(pages)
out = []
for f in fields:
    page = pages[f['现行工作区']]
    name, boundary = f['显示名称'], f['原显示边界']
    state = any(s in name for s in ('状态','结果','结论','进度','是否','标志','余额','余量','剩余','已用','有效','版本'))
    sensitive = any(s in boundary for s in ('敏感','遮蔽','字段权','权限','受权','岗位/目的','档案下载','保护','财务或HR','银行','工资'))
    possible_edit = boundary in ('草稿可编','草稿条件编','申请可编','草稿选择','按原资料登记')
    if '派生投影' in boundary:
        category = '派生只读'
    elif sensitive:
        category = '敏感或范围受限'
    elif possible_edit:
        category = '草稿或申请候选'
    elif '只读' in boundary:
        category = '正式或引用只读'
    else:
        category = '显示边界待核'
    labels = {item.strip() for item in observations[f['现行工作区']]['本次可见标签举例'].split('、') if item.strip()}
    label_match = name in labels
    out.append({
        '工作区':f['现行工作区'], '主责视觉波次':page['主责波次'], '页面入口':page['已有专业路由'],
        '页面族候选':page['候选页面类型'], '字段ID':f['fieldId'], '显示名称':name,
        '显示边界归类':category,
        '列表呈现候选':'可作为列或摘要候选；优先级与授权待实页核',
        '详情呈现候选':'可作为对象详情候选；来源与空值状态待核',
        '编辑呈现候选':'可评估对应草稿/申请控件；具体任务与权源待核' if possible_edit else '先按只读呈现；是否存在独立受控编辑待核',
        '状态结果呈现候选':'名称提示可能适合状态/结果区；语义与时点待核' if state else '是否进入状态/结果区待核',
        '敏感遮蔽候选':'先核对象、字段、用途和岗位范围；无权隐藏或遮蔽，不暴露受限源标识' if sensitive else '敏感性及遮蔽策略待对应页面核',
        '空值与遮蔽':'无权隐藏/遮蔽、NULL、未知、0、false 和不适用分别呈现；具体表达及是否可见待核',
        '首屏同名线索':('标签同名，字段绑定待核' if label_match else '本次样例未确认，非不存在'),
        '原显示边界':boundary, '现行读取来源':f['当前读设计'],
        '验证状态':'自动归类的视觉候选；未实屏核验，不代表可见、可编辑、授权或验收',
    })
output=base/'P01-字段呈现与页面关联候选-视觉推进.csv'
with output.open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=out[0].keys());w.writeheader();w.writerows(out)
from collections import Counter
print(f'{output}: {len(out)} 条字段；{len(pages)} 个工作区；分类 {dict(Counter(r["显示边界归类"] for r in out))}')
