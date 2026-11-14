import React, {useState} from 'react';
import './sharedTerminalDemo.css';

import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function SharedTerminalDemo({onBack}){return <TodoTable title="共享终端换人 · 待办" kicker="终端协同 / 共享终端" rows={[
 {no:'HR-2026-014',item:'共享终端换人 · 甲班 → 乙班',state:'待交接',tone:'warning',owner:'班组长 张师傅',stage:'交接草稿未提交',detail:'结束手头操作后交接草稿；换人只切换页面显示，不等于真实登出。'},
 {no:'HR-2026-015',item:'换人后草稿归属核对',state:'待核对',tone:'info',owner:'仓管 周敏',stage:'重新登录核对',detail:'会话过期后草稿须重新登录核对，不自动归属下一位。'},
]} doc={[['终端','WK-07 · 共享工位'],['当前','甲班 张师傅'],['交接对象','乙班 李师傅'],['待办','2 条']]} hint="换人 ≠ 真实登出；会话过期后草稿须重新登录核对，不自动归属下一位。"/>;}
