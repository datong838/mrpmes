import {readFile} from 'node:fs/promises';
import {load as compatibleLoad} from './mes_json_import_loader.mjs';
export async function load(url,context,nextLoad){
 if(url.endsWith('/engineeringBundle/qualityMethodMaterials.js?qualityBaseline'))return {format:'module',shortCircuit:true,source:await readFile('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/质量方法证明按需核读-20261101/qualityMethodMaterials.js.before','utf8')};
 return compatibleLoad(url,context,nextLoad);
}
