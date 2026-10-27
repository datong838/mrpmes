"""Finite offline canonical tool. No product imports, Schema/issuer/DB authority.
468 serialization is implemented; 306 fixed escaping is ONLY a named proposal.
"""
import json,hashlib
MAX_BYTES=4*1024*1024;SAFE=9007199254740991
class CanonicalRefusal(ValueError):pass
class PhysicalJsonbRefusal(CanonicalRefusal):pass

def parse_strict(raw):
 if isinstance(raw,bytes):
  try:raw=raw.decode('utf-8','strict')
  except UnicodeError as e:raise CanonicalRefusal('invalid UTF8')from e
 if not isinstance(raw,str):raise CanonicalRefusal('raw JSON text required')
 try:size=len(raw.encode('utf-8','strict'))
 except UnicodeError as e:raise CanonicalRefusal('raw lone surrogate')from e
 if size>MAX_BYTES or raw.startswith('\ufeff'):raise CanonicalRefusal('finite byte profile/BOM')
 def pairs(items):
  out={}
  for k,v in items:
   if k in out:raise CanonicalRefusal('duplicate decoded JSON key')
   out[k]=v
  return out
 def integer(token):
  if token=='-0':raise CanonicalRefusal('negative-zero token outside finite tool profile; source spelling not settled')
  n=int(token)
  if abs(n)>SAFE:raise CanonicalRefusal('unsafe integer')
  return n
 def reject(x):raise CanonicalRefusal('float/nonfinite numeric token rejected')
 try:return json.loads(raw,object_pairs_hook=pairs,parse_int=integer,parse_float=reject,parse_constant=reject)
 except (ValueError,RecursionError)as e:
  if isinstance(e,CanonicalRefusal):raise
  raise CanonicalRefusal('strict JSON parse failed')from e

def fixed_bytes(value,physical_jsonb=False,declared_keys=None):
 """Exact468 byte encoding within local size/depth profile; NOT Schema validation.
 declared_keys maps object JSON paths to actual declared ASCII key names. A map
 is a test aid, not proof that a caller possesses a published Schema.
 """
 ancestors=set()
 def string(s):
  if any(0xd800<=ord(c)<=0xdfff for c in s):raise CanonicalRefusal('lone surrogate')
  if physical_jsonb and '\x00'in s:raise PhysicalJsonbRefusal('JSON canonical can escape NUL; physical PostgreSQL JSONB cannot represent it')
  return json.dumps(s,ensure_ascii=False,separators=(',',':'))
 def enc(x,path='$',depth=0):
  if depth>64:raise CanonicalRefusal('finite depth profile')
  if x is None:return'null'
  if type(x)is bool:return'true'if x else'false'
  if type(x)is int:
   if abs(x)>SAFE:raise CanonicalRefusal('unsafe integer')
   return str(x)
  if type(x)is str:return string(x)
  if type(x)not in[dict,list]:raise CanonicalRefusal('nonJSON type/float')
  if id(x)in ancestors:raise CanonicalRefusal('cyclic object')
  ancestors.add(id(x))
  if type(x)is list:out='['+','.join(enc(v,path+'/'+str(i),depth+1)for i,v in enumerate(x))+']'
  else:
   if any(type(k)is not str or not k.isascii()for k in x):raise CanonicalRefusal('nonASCII object key not supported by corresponding ASCII-key profile; do not alter original public B')
   if declared_keys is not None and(path not in declared_keys or not set(x)<=set(declared_keys[path])):raise CanonicalRefusal('object key not proved by supplied declared-key policy')
   out='{'+','.join(string(k)+':'+enc(x[k],path+'/'+k.replace('~','~0').replace('/','~1'),depth+1)for k in sorted(x,key=lambda k:k.encode('ascii')))+'}'
  ancestors.remove(id(x));return out
 result=enc(value).encode('utf-8')
 if len(result)>MAX_BYTES:raise CanonicalRefusal('finite output byte profile')
 return result

def execution_witness(raw,physical_jsonb=True,declared_keys=None):
 value=parse_strict(raw);b=fixed_bytes(value,physical_jsonb,declared_keys)
 return{'algorithm':'mes.execution-context.1','canonicalUtf8':b.decode(),'utf8Hex':b.hex(),'digest':hashlib.sha256(b).hexdigest(),'serializationSource':'468 section3','serializationStatus':'source-defined-within-finite-profile','schemaValidated':False,'issuerProven':False,'writerEligible':False}

def command_witness(raw,physical_jsonb=True,fixed_choice=False,declared_keys=None):
 value=parse_strict(raw)
 if not fixed_choice:return{'algorithm':'mes.command-envelope.1','digest':None,'status':'306-fixed-escaping-byte-details-unresolved','schemaValidated':False,'writerEligible':False}
 b=fixed_bytes(value,physical_jsonb,declared_keys)
 return{'algorithm':'mes.command-envelope.1','fixedEscapingProposal':'MesCommandEnvelopeFixedEscapingBinding.local.1','canonicalUtf8':b.decode(),'utf8Hex':b.hex(),'candidateDigest':hashlib.sha256(b).hexdigest(),'status':'local-fixed-choice-only-not-original306-compatibility-proof','schemaValidated':False,'issuerProven':False,'writerEligible':False}
