/* Sigurno numeričko čitanje odgovora iz V3. Ne izvršava korisnički unos kao JavaScript. */
 function parseMath(input){
  if(typeof input!=='string'||input.length>140)throw Error('Zapis je predugačak.');
  let s=input.toLowerCase().trim().replace(/\\pi/g,'pi').replace(/π/g,'pi').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/[×·]/g,'*').replace(/√\s*(\d+(?:\.\d+)?)/g,'sqrt($1)').replace(/√/g,'sqrt').replace(/sqrt\s*(\d+(?:\.\d+)?)/g,'sqrt($1)').replace(/\s+/g,'');
  if(!s)throw Error('Najprije upiši odgovor.');
  const tokens=s.match(/sqrt|pi|(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/^]/g)||[];
  if(tokens.join('')!==s)throw Error('Koristi brojeve, pi, sqrt i računske znakove.');
  let i=0;
  function primary(){const t=tokens[i++];if(t==='('){const v=expression();if(tokens[i++]!==')')throw Error('Provjeri zagrade.');return v;}if(t==='pi')return Math.PI;if(t==='sqrt'){if(tokens[i++]!=='(')throw Error('Korijen napiši kao sqrt(3).');const v=expression();if(tokens[i++]!==')')throw Error('Provjeri zagrade.');if(v<0)throw Error('Pod korijenom treba biti nenegativan broj.');return Math.sqrt(v);}if(t&&/^\d|^\./.test(t))return Number(t);throw Error('Provjeri zapis broja.');}
  function power(){let v=primary();if(tokens[i]==='^'){i++;v=Math.pow(v,unary());}return v;}
  function unary(){if(tokens[i]==='+'){i++;return unary();}if(tokens[i]==='-'){i++;return -unary();}return power();}
  function term(){let v=unary();while(i<tokens.length){let op=tokens[i];if(op==='*'||op==='/'){i++;const w=unary();v=op==='*'?v*w:v/w;}else if(op==='('||op==='pi'||op==='sqrt'||/^(\d|\.)/.test(op)){v*=unary();}else break;}return v;}
  function expression(){let v=term();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],w=term();v=op==='+'?v+w:v-w;}return v;}
  const result=expression();if(i!==tokens.length||!Number.isFinite(result))throw Error('Provjeri zapis i nazivnik.');return result;
 }

