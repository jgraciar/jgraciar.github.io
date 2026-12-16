import re, subprocess, hashlib, json, pathlib, sys
if len(sys.argv) != 3:
    raise SystemExit("Uso: python3 extract-asic-oracle.py SimuladorDigital_095.exe asic-oracle.json")
EXE=sys.argv[1]
source_hash=hashlib.sha256(pathlib.Path(EXE).read_bytes()).hexdigest()
if source_hash!="5fca6c30d9cfb741c5051883cd73fde3a9262ef990c94ec0c125dfeae713bae5":
    raise SystemExit("El ejecutable no coincide con la versión contrastada")
regions=[(0x4180a8,0x41849b),(0x418504,0x41896a),(0x4189d2,0x418cb2),(0x418d1a,0x419161)]
init=[0x4180a8,0x418504,0x4189d2,0x418d1a];func=[0x4180c8,0x418512,0x418a06,0x418d28]
code={}
for a,b in regions:
 s=subprocess.check_output(['objdump','-d','-Mintel',f'--start-address={a}',f'--stop-address={b}',EXE],text=True)
 for l in s.splitlines():
  m=re.match(r'^\s*([0-9a-f]+):\s+((?:[0-9a-f]{2}\s+)+)\s*([a-z][a-z0-9]+)\s*(.*)$',l)
  if m:
   addr,raw,op,args=m.groups();code[int(addr,16)]=(len(raw.split()),op,args.split(' <')[0].strip().split(',') if args else [])
R32={'eax','ebx','ecx','edx','esi','edi','ebp','esp'};R8={'al':('eax',0),'ah':('eax',8),'bl':('ebx',0),'bh':('ebx',8),'cl':('ecx',0),'ch':('ecx',8),'dl':('edx',0),'dh':('edx',8)}
MASK=0xffffffff

def signed(v):return (v&MASK)-((v>>31)&1)*2**32

def call(i,b,initial=False):
 regs={k:0 for k in R32};mem={};regs['esp']=0x8000;start=0x1000
 for j,x in enumerate(b):mem[start+j]=x
 def write_mem(a,v,n):
  assert (start<=a and a+n<=start+20) or (0x7000<=a and a+n<=0x9000),hex(a)
  for j in range(n):mem[a+j]=(v>>(8*j))&255
 def read_mem(a,n):
  assert (start<=a and a+n<=start+20) or (0x7000<=a and a+n<=0x9000),hex(a)
  return sum(mem.get(a+j,0)<<(8*j) for j in range(n))
 write_mem(0x8000,0xdeadbeef,4);write_mem(0x8004,0,4);write_mem(0x8008,start,4)
 def address(s):
  expression=s[s.index('[')+1:s.index(']')]
  # Intel addressing, no general Python evaluation.
  total=0
  for term in re.findall(r'[+-]?[^+-]+',expression):
   sign=-1 if term.startswith('-') else 1;term=term.lstrip('+-');v=1
   for item in term.split('*'):v*=regs[item] if item in regs else int(item,0)
   total+=sign*v
  return total&MASK
 def get(s):
  s=s.strip()
  if s in regs:return regs[s]
  if s in R8:
   r,k=R8[s];return (regs[r]>>k)&255
  if '[' in s:return read_mem(address(s),1 if s.startswith('BYTE') else 4)
  return int(s,0)
 def put(s,v):
  s=s.strip();v&=MASK
  if s in regs:regs[s]=v
  elif s in R8:
   r,k=R8[s];regs[r]=(regs[r]&~(255<<k))|((v&255)<<k)
  elif '[' in s:write_mem(address(s),v,1 if s.startswith('BYTE') else 4)
  else:raise ValueError(s)
 def push(v):regs['esp']-=4;write_mem(regs['esp'],v,4)
 def pop():v=read_mem(regs['esp'],4);regs['esp']+=4;return v
 pc=init[i] if initial else func[i];z=False;gt=False
 for _ in range(5000):
  length,op,a=code[pc];nxt=pc+length
  if op=='ret':assert pop()==0xdeadbeef;break
  elif op=='push':push(get(a[0]))
  elif op=='pop':put(a[0],pop())
  elif op=='leave':regs['esp']=regs['ebp'];regs['ebp']=pop()
  elif op in ('mov','movzx'):put(a[0],get(a[1]))
  elif op=='lea':put(a[0],address(a[1]))
  elif op in ('add','sub','and','sar','shr','inc'):
   x=get(a[0]);y=get(a[1]) if len(a)>1 else 1
   result={'add':lambda:x+y,'sub':lambda:x-y,'and':lambda:x&y,'sar':lambda:signed(x)>>y,'shr':lambda:x>>y,'inc':lambda:x+1}[op]()
   put(a[0],result);z=(result&MASK)==0;gt=signed(result)>0
  elif op=='cmp':x,y=get(a[0]),get(a[1]);z=x==y;gt=signed(x)>signed(y)
  elif op=='test':x=get(a[0])&get(a[1]);z=x==0;gt=signed(x)>0
  elif op in ('setg','setne'):put(a[0],int(gt if op=='setg' else not z))
  elif op in ('jmp','je','jne','jg'):
   if op=='jmp' or op=='je' and z or op=='jne' and not z or op=='jg' and gt:nxt=int(a[0],16)
  else:raise ValueError((hex(pc),op,a))
  pc=nxt
 else:raise RuntimeError('Instruction limit')
 r=bytearray(read_mem(start+j,1) for j in range(20));assert all(x in [0,1] for x in r);return r

outs=[[8,9,10,11,12,13],[5,4,3,2,13,12,11,10,9,8,6],[13,12,11,10,9,8,6,5],[2,3,4,5,6,10,11,12,13]]
ins=[[1,2],[1],[1],[1,8,9]]
models={}
for i in range(4):
 key=lambda b:tuple(b[j] for j in outs[i]+[15]+([16,17,18,19] if i==2 else []))
 b=bytearray(20);b[14]=1;b=call(i,b,True)
 states=[b];idx={key(b):0};table=[];values=[];latches=[]
 for s in states:
  assert len(states)<1000
  values.append("".join(str(s[j]) for j in outs[i]));latches.append(s[15]);row=[]
  for mask in range(1<<len(ins[i])):
   v=bytearray(s)
   for j,pin in enumerate(ins[i]):v[pin]=(mask>>j)&1
   v=call(i,v);k=key(v)
   if k not in idx:idx[k]=len(states);states.append(v)
   row.append(idx[k])
  table.append(row)
 models[str(74801+i)]={'inputs':ins[i],'outputs':outs[i],'values':values,'latches':latches,'transitions':table}
 print('States',74801+i,len(states),'transitions',len(states)*(1<<len(ins[i])))
out={'source_sha256':hashlib.sha256(pathlib.Path(EXE).read_bytes()).hexdigest(),'models':models}
pathlib.Path(sys.argv[2]).write_text(json.dumps(out,indent=2)+"\n",encoding="utf-8")
