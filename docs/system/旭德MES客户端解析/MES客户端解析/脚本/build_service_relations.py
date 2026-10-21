# -*- coding: utf-8 -*-
"""生成 服务关系清单.csv（纯本地，事实登记）"""
import os, csv

OUT = r"D:\MES\MES客户端解析\服务关系"
os.makedirs(OUT, exist_ok=True)

rows = [
    # id, 方向, 对端, 协议/端口, 端点或对象, 参数/契约, 用途, 证据
    dict(id="R1", direction="客户端 -> 云主机", peer="121.237.178.165", protocol="TDS / TCP 55310",
         endpoint="SqlConnection(master) -> xdYearDatabase",
         contract="SELECT accYear,databaseName,nowYear,datasetDetail,version,serverIp FROM xdYearDatabase WHERE nowYear='Y'",
         purpose="取年度库名 + 服务端IP（后续所有连接的基准）",
         evidence="XDAPP.exe 内嵌SQL @6764595；实测连接 ESTABLISHED"),
    dict(id="R2", direction="客户端 -> 云主机", peer="121.237.178.165", protocol="TDS / TCP 55310",
         endpoint="SQLOLEDB.1 直连业务库 xd2025",
         contract="Provider=SQLOLEDB.1;User ID=mrp_sa;Initial Catalog=xd2025;Data Source=<host>,55310",
         purpose="全部业务读写（183表/153存储过程）；两层架构，无中间件",
         evidence="进程内存连接串；netstat PID3064 ESTABLISHED"),
    dict(id="R3", direction="客户端 -> 云主机", peer="<serverIp>:7688", protocol="HTTP/WinInet",
         endpoint="GET /xdMrp/FileHasExists.do?validCode=1298214621&path={path}&fileName={fileName}",
         contract="返回 application/json（文件是否存在）",
         purpose="上传/下载前探测服务端文件是否存在（附件、图纸、质检报告）",
         evidence="XDAPP.exe 字符串 @5459228"),
    dict(id="R4", direction="客户端 <- 云主机", peer="<serverIp>:7688", protocol="HTTP/WinInet",
         endpoint="GET /xdMrp/downPdf.do?validCode=1298214621&path={path}&fileName={fileName}",
         contract="下载 PDF 文件流",
         purpose="下载质检报告 / 产品图纸 / 加工图纸到本机展示",
         evidence="XDAPP.exe 字符串 @5461544"),
    dict(id="R5", direction="客户端 -> 云主机", peer="<serverIp>:7688", protocol="HTTP/WinInet (POST)",
         endpoint="POST /xdMrp/ftpPdf.do?validCode=1298214621&path={path}&fileName={fileName}",
         contract="Content-Type: multipart/form-data;boundary=…（form field: fileName）",
         purpose="上传 PDF 到服务端（质检报告/图纸归档、员工附件）",
         evidence="XDAPP.exe 字符串 @5462116"),
    dict(id="R6", direction="客户端 <- 云主机", peer="<serverIp>:7688", protocol="HTTP/WinInet",
         endpoint="GET /xdMrp/getQRCode.do?userCode={userCode}&prjNoAndRow={prjNoAndRow}&validCode=1298214621",
         contract="返回 application/json；响应含 'create_qrcode_ok:' / 'qrcode'",
         purpose="生成二维码（扫码报工 / 工序流转扫码）",
         evidence="XDAPP.exe 字符串 @2308868"),
    dict(id="R7", direction="服务端内部", peer="云主机本机", protocol="FTP（服务端实现）",
         endpoint="ftpPdf.do 落地",
         contract="客户端只调 HTTP；FTP 由服务端 7688 应用执行",
         purpose="附件/PDF 的 FTP 落地存储",
         evidence="端点名 ftpPdf.do；表 pubygxxFiles(serverFileName,ftpDatetime,ftpPerson)"),
    dict(id="R8", direction="客户端 <-> 数据库", peer="xd2025", protocol="TDS",
         endpoint="表 pubygxxFiles / wlQuInfo.ftpFileName",
         contract="insert into pubygxxFiles(ygdm,cx,fileName,serverFileName,ftpDatetime,ftpPerson)",
         purpose="员工附件、客户投诉附件的文件名登记（与 FTP 文件配对）",
         evidence="XDAPP.exe 内嵌SQL @4774334 / @4776562"),
    dict(id="R9", direction="客户端 -> 数据库", peer="xd2025", protocol="TDS",
         endpoint="授权/机器绑定校验",
         contract="TFRMMAIN 提示『软件已到期，请按合同付清余款』『重新注册』；Web端报『认证当前登录电脑失败』",
         purpose="产品授权与机器绑定（隐性外部依赖，指向厂商）",
         evidence="DFM TFRMMAIN 文本；历史侦察记录"),
    dict(id="R10", direction="客户端 -> 数据库", peer="xd2025", protocol="TDS",
         endpoint="操作员机器绑定",
         contract="sys_czy.computer / computer1 / computer2 / computer3",
         purpose="限制账号只能在指定电脑登录",
         evidence="sys_czy.csv 字段"),
    dict(id="R11", direction="— 不存在 —", peer="ERP / 第三方系统", protocol="—",
         endpoint="无",
         contract="未发现任何接口",
         purpose="（结论项）无 ERP / MES 外部系统对接",
         evidence="sys.servers 0 行；153 个过程源码 http/erp 命中 0；EXE 无第三方地址"),
]

with open(os.path.join(OUT, "service_relations.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)
print("rows:", len(rows), "->", OUT)
