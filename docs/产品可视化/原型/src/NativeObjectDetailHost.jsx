import React from 'react';
import {nativeObjectDetailComponent} from './native-object-details';
export default function NativeObjectDetailHost(props){
 const Component=nativeObjectDetailComponent(props.detail?.kind);
 return Component?<Component {...props}/>:<section className="card" role="status"><h2>此对象详情仍待核对</h2><p>当前类型没有已登记的详情视图，请沿字段与方案依据查看；不会套用其它业务对象。</p></section>;
}
