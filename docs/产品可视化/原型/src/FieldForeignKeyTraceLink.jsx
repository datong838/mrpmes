import React from 'react';
import {fieldForeignKeyTrace,fieldForeignKeyTraceOpen} from './field-foreign-key-trace';
export function FieldForeignKeyTraceLink({table,model,field,onOpen}){
 const trace=fieldForeignKeyTrace({table,model,field});
 if(!trace)return <small data-field-fk-trace="unavailable">实际外键定义待核，不套用其它模型或字段。</small>;
 if(!trace.count)return <small data-field-fk-trace="none" data-field-fk-column={trace.sourceField} title="原定义未声明数据库外键，仍可能有服务责任。">无实际出向FK</small>;
 return <button type="button" className="text-button" data-field-fk-trace="open" data-field-fk-column={trace.sourceField} disabled={typeof onOpen!=='function'} onClick={()=>fieldForeignKeyTraceOpen({table,model,field,onOpen})}>参与{trace.count}条实际出向FK</button>;
}
