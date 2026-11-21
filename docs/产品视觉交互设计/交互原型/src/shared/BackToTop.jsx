import React, {useEffect, useState} from 'react';
import {ArrowUp} from '@phosphor-icons/react';
import './backToTop.css';

// 长页回到顶部：全站共用，只在滚过一屏后出现。
// 为什么需要：页面顶栏与页签条都不是吸顶（全站静态布局），#costing 这类 4 屏长页
// 往下看明细后，要切页签或点「提交/签认」必须先手动滚回顶部——员工会漏，演示会卡。
// 刻意不改布局：不做 sticky，避免与顶栏、左右分栏的层级打架；只加一个可点的小圆钮。
const SHOW_AFTER = 700; // 约一屏

export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return <button
    type="button"
    className="back-to-top"
    data-show={show ? '1' : '0'}
    aria-label="回到顶部"
    aria-hidden={!show}
    tabIndex={show ? 0 : -1}
    title="回到顶部（Ctrl/⌘ + ↑ 同效）"
    onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
  ><ArrowUp size={18} weight="bold"/></button>;
}
