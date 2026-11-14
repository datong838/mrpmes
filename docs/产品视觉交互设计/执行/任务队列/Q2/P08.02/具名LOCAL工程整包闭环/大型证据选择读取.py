# coding: utf-8
"""Read selected fields from a lossless large top-level JSON archive.
No JSON owner reconstruction; this is historical evidence processing only.
"""
import gzip,json,io

def selected_fields(path,names):
    selected={};key=None;depth=0;quoted=False;escaped=False;collect=io.StringIO();key_buffer=[];phase='key';started=False
    with gzip.open(path,'rt',encoding='utf-8') as source:
        while True:
            block=source.read(1024*1024)
            if not block:break
            for c in block:
                if not started:
                    if c.isspace():continue
                    if c!='{':raise ValueError('top-level object required')
                    started=True;continue
                if phase=='key':
                    if quoted:
                        key_buffer.append(c)
                        if escaped:escaped=False
                        elif c=='\\':escaped=True
                        elif c=='"':quoted=False;key=json.loads(''.join(key_buffer));key_buffer=[];phase='colon'
                    elif c=='"':quoted=True;key_buffer=['"']
                    elif c=='}':phase='done'
                    elif c not in ' ,\r\n\t':raise ValueError('invalid key delimiter')
                elif phase=='colon':
                    if c==':':phase='value';depth=0;quoted=False;escaped=False;collect=io.StringIO()
                    elif not c.isspace():raise ValueError('missing colon')
                elif phase=='value':
                    if not quoted and depth==0 and c in ',}':
                        if key in names:selected[key]=json.loads(collect.getvalue())
                        collect=io.StringIO();phase='key' if c==',' else 'done';continue
                    if key in names:collect.write(c)
                    if quoted:
                        if escaped:escaped=False
                        elif c=='\\':escaped=True
                        elif c=='"':quoted=False
                    elif c=='"':quoted=True
                    elif c in '[{':depth+=1
                    elif c in ']}':depth-=1
    if phase!='done':raise ValueError('truncated JSON archive')
    if set(selected)!=set(names):raise ValueError('missing selected fields: '+str(set(names)-set(selected)))
    return selected
