import {fieldForeignKeyTrace} from './field-foreign-key-trace';
export function fieldForeignKeyScopedLinks({table,model,direction,links,scope}){
 if(!Array.isArray(links))return [];
 if(!scope)return links;
 if(direction!=='out'||scope.sourceTable!==table?.name)return [];
 const trace=fieldForeignKeyTrace({table,model,field:scope.sourceField});
 if(!trace)return [];
 const tableIndex=model.tables.indexOf(table);
 return links.filter(link=>link?.owner===table.name&&link.modelTableIndex===tableIndex&&trace.foreignKeyIndexes.includes(link.modelForeignKeyIndex));
}
