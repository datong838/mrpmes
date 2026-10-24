import finance from './finance-branch-business-labels.json';
import people from './people-branch-business-labels.json';
import quality from './quality-branch-business-labels.json';
const catalogs=[finance,people,quality];
const sameSource=(a,b)=>!!a&&!!b&&['path','sha256','pointer'].every(k=>a[k]===b[k]);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function position(field,context){const f=context?.form,m=context?.modelSource;if(!f||f.selectedDeltas?.length||f.overlayFields?.length||f.semanticDelta||!field?.source||field.path?.includes('[]'))return null;for(const c of catalogs){if(m?.path!==c.modelSource?.path||m?.sha256!==c.modelSource?.sha256)continue;const p=c.forms.find(p=>p.unit===f.unit&&p.av===f.av&&p.code===f.code&&p.selection===f.selection&&sameSource(p.rootSource,f.rootSource));if(!p)continue;const entry=p.fields.find(x=>x.path===field.path&&sameSource(x.source,field.source)&&equal(x.constraints||{},field.constraints||{}));if(entry)return entry;}return null;}
export const branchBusinessFieldLabel=(field,context)=>position(field,context)?.label||null;
export function branchBusinessOptionLabel(field,value,context){const p=position(field,context);if(!p)return null;const c=p.constraints||{};if(!(Object.hasOwn(c,'const')&&equal(c.const,value))&&!c.enum?.some(v=>equal(v,value)))return null;return p.options?.[String(value)]||null;}
