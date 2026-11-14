"""Build review-only copies/diff. Never edits shared checkout source."""
from pathlib import Path
import hashlib,json,difflib,argparse
R=next(p for p in Path(__file__).resolve().parents if(p/'HANDOFF.md').is_file());P=Path(__file__).parent
TASK='docs/产品视觉交互设计/交互原型/src/shared/taskRoute.js';APP='docs/产品视觉交互设计/交互原型/src/App.jsx'
def sha(b):return hashlib.sha256(b).hexdigest()
def build():
 taskRaw=(R/TASK).read_bytes();appRaw=(R/APP).read_bytes();task=taskRaw.decode();app=appRaw.decode();before={TASK:sha(taskRaw),APP:sha(appRaw)}
 target="  const raw = (hash || '').replace(/^#/, '');"
 assert task.count(target)==1
 task=task.replace(target,"  // Non-string inputs never call user-provided replace/toString.\n  const raw = (typeof hash === 'string' ? hash : '').replace(/^#/, '');")
 old="  return { route, taskKey, taskRequested, taskUnavailable: taskRequested && (!taskKey || !supported) };"
 new="""  const taskUnavailable = taskRequested && (!taskKey || !supported);
  // Keep the legacy task parser above unchanged for string hashes. It reads only
  // the first '?' segment; the new navigation whitelist checks the ENTIRE hash.
  const navigation = readReceiptPriceNavigation(hash, raw, taskUnavailable);
  return { route, taskKey, taskRequested, taskUnavailable, ...navigation };"""
 assert task.count(old)==1;task=task.replace(old,new)
 helper="""
function readReceiptPriceNavigation(hash, raw, taskUnavailable) {
  const noNavigation = { navigationIntent: null, navigationNotice: null };
  const rejected = () => ({ navigationIntent: null,
    navigationNotice: '导航链接未通过安全核对，未切换到计价任务。请保留当前任务和原键，从仓储的计价入口继续；此导航不授予读取或办理资格。' });
  if (typeof hash !== 'string') return noNavigation;
  // Deliberately reject encoded aliases, missing '#', alternate spelling,
  // duplicated/empty/extra keys, trailing separators and any second '?'.
  if (hash === '#warehouse?intent=receipt-price' && !taskUnavailable) {
    return { navigationIntent: 'receipt-price', navigationNotice: null };
  }
  const queryAt = raw.indexOf('?');
  if (queryAt < 0) return noNavigation;
  const fullQuery = raw.slice(queryAt + 1);
  if (!fullQuery) return noNavigation;
  // A notice belongs only to an actual decoded intent KEY. Other modules'
  // case/filter/object queries must retain their previous quiet behavior.
  // Inspect every literal '?' segment so hidden later intent cannot be ignored;
  // text or encoded '?' inside a value is never promoted to a query key.
  const intentRequested = fullQuery.split('?').some(segment => new URLSearchParams(segment).has('intent'));
  return intentRequested ? rejected() : noNavigation;
}
"""
 assert task.count('export function taskHref(')==1;task=task.replace('export function taskHref(',helper+'\nexport function taskHref(')
 anchor='<TaskContextBar location={location}/>'
 notice="{location.navigationNotice&&(route!=='warehouse'||location.taskUnavailable)&&<div className=\"inline-note warning\" role=\"status\" aria-live=\"polite\">{location.navigationNotice}</div>}"
 assert app.count(anchor)==1;app=app.replace(anchor,anchor+'\n      '+notice)
 oldview='<DomainView taskKey={location.taskKey}/>'
 newview="{route==='warehouse'&&!location.taskUnavailable?<ReceivingWorkspace taskKey={location.taskKey} navigationIntent={location.navigationIntent} navigationNotice={location.navigationNotice}/>:<DomainView taskKey={location.taskKey}/>}"
 assert app.count(oldview)==1;app=app.replace(oldview,newview)
 patch=''.join(difflib.unified_diff(taskRaw.decode().splitlines(True),task.splitlines(True),fromfile='a/'+TASK,tofile='b/'+TASK))+''.join(difflib.unified_diff(appRaw.decode().splitlines(True),app.splitlines(True),fromfile='a/'+APP,tofile='b/'+APP))
 # Huge-line replacement witnesses are local to exact original anchors; full
 # original file SHA remains mandatory before any future integration.
 segments={anchor:sha(anchor.encode()),oldview:sha(oldview.encode())}
 return {'taskRoute.candidate.mjs':task,'App.candidate.jsx':app,'WH01-navigation.candidate.patch':patch,'源与替换前置.json':json.dumps({'purpose':'review only; no source mutation or HMR','sourceBefore':before,'replacementSegmentSha256':segments,'candidateSha256':{'taskRoute.candidate.mjs':sha(task.encode()),'App.candidate.jsx':sha(app.encode())},'integrationPreconditions':['root explicit integration window','all impacted modules preserve actual original B/R/key/screenshots/unknown/private owner evidence','current shared source SHA equals sourceBefore exactly; otherwise rebase candidate from new source, never overwrite others','patch --check succeeds against matching exact files; do not apply whole App copy','module3 separately accepts navigationIntent/navigationNotice in Receiving; no business/source data in URL'],'applied':False},ensure_ascii=False,indent=2)+'\n'}
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args();out=build()
 for name,text in out.items():
  if args.check:assert(P/name).read_text()==text,('candidate or source drift',name)
  else:(P/name).write_text(text)
 print(json.dumps({'mode':'check'if args.check else'generate','artifacts':len(out),'sourceModified':False}))
if __name__=='__main__':main()
