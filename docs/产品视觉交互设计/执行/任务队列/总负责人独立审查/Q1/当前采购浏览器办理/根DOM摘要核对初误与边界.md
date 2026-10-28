# 根DOM原件核对的初误与更正

根首个核对器将页面固定正文T的裸canonical SHA与R.result.contentDigest比较而触发AssertionError。两件实际key、L.originalBusiness=B、T与B.payload除draft/contentDigest后相等均已通过；失败是根误选摘要职责，不归产品红，不重做浏览器案例。

根随后实读当前已采writer4d第138—143行：contentDigest为purchaseAuthorDigest('content', {schemaPins,tenantId,legalEntityId,businessDate,T,lines,references})，不是裸T SHA。页面未给完整该私有preimage，本线不独立重算它、不把裸T SHA冒完整内容摘要。根初次比较得到create裸T c91c60b8…659e而R d32ce49c…e9a3、revise裸T0e494a50…9694而Raf8b270e…1c98，差异按准确职责保留，不能改R或T使其相等。

最终只校实际DOM可证明的三项关联、R1逐字冻结、原R/R键与显示版本、文件物理SHA；底层完整内容摘要及16表存储沿既有准确核心独审，不冒本轮新增已验。原AssertionError见工具首输出，未覆盖原B/L/T/R。
