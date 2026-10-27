# ENG02-PARAM A30 准确B合法Unicode长度补充

新增3项全红，26项累计11绿15红（同类交叉证据不计15个漏洞）。首审源码4文件SHA仍与《稳定首审原证据》完全相同，见《Unicode首红指纹》。旧首审意见不覆写。

准确原native489 `/$defs/8e338d4a82047ca645fd4eb3/$defs/n3796b24739b3abd80372e3d5`：`properties/payload/properties/body/properties/profileCode` minLength1/maxLength64；`members/items/properties/clientLineKey` min1/max128；`properties/reason` min1/max2000，均无字符pattern。JSON Schema长度为Unicode码点，64/128/2000个非BMP emoji仍是合法上界字符串。现model的 `.length` 计UTF16，分别误计128/256/4000，validate错误拒绝；当前实际输入/textarea同数maxLength也阻止键入合法原B值。本反例是准确输入边界，不是来源/角色或Schema新增能力。

最小修复：原合同比较按Unicode码点长度，保不空白领域条件；UI不要以相同UTF16 maxLength隐式截断或缩掉合法码点预算，仍由准确模型核64/128/2000码点。增加上界+超过1码点拒绝回归。原B不改、初红不改。

此外主首脚本末条不可达helper后置已在新《当前复核入口》透明移除，原红脚本保原字节；这不影响确认帧漏history/key的实际首红。其它业务断言均不变。
