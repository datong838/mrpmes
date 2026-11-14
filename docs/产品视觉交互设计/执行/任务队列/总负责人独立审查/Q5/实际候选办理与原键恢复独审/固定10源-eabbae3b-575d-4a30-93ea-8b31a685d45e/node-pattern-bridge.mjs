// Isolated stdio-only ECMAScript Unicode RegExp bridge; no network or source writes.
import readline from 'node:readline';
const patterns=new Map();
for await(const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
 try{const {pattern,value,syntaxOnly=false}=JSON.parse(line);let regex=patterns.get(pattern);if(!regex){regex=new RegExp(pattern,'u');patterns.set(pattern,regex);}process.stdout.write(JSON.stringify({ok:true,matched:syntaxOnly?null:regex.test(value)})+'\n');}
 catch(error){process.stdout.write(JSON.stringify({ok:false,error:String(error)})+'\n');}
}
