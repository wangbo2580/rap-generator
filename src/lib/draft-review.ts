export function reviewDraft(text: string) {
  const groups: {label: string; start: number; lines: number}[] = [];
  const repeats: {line: number; first: number; start: number}[] = [];
  const long: {line: number; start: number}[] = [];
  const first = new Map<string,number>();
  let start = 0;
  for (const [i,row] of text.split("\n").entries()) {
    const body = row.trim();
    const label = body.match(/^\[([^\]\n]{1,64})\]$/);
    if (label) groups.push({label:label[1],start,lines:0});
    else if(body){
      if(!groups.length) groups.push({label:"Opening lines",start,lines:0});
      groups[groups.length-1].lines++;
      const key=body.toLowerCase().replace(/\s+/g," ");
      const seen=first.get(key);
      if(seen) repeats.push({line:i+1,first:seen,start});
      else first.set(key,i+1);
      if(body.split(/\s+/).length>16) long.push({line:i+1,start});
    }
    start+=row.length+1;
  }
  return {groups,repeats,long};
}
