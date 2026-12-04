export function analyze(rows,budgets,goals,now=new Date()){
 const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
 const today=`${key(now)}-${String(now.getDate()).padStart(2,'0')}`;
 const current=key(now), previous=key(new Date(now.getFullYear(),now.getMonth()-1,1));
 const month=rows.filter(r=>r.date.startsWith(current)&&r.date<=today), prior=rows.filter(r=>r.date.startsWith(previous));
 const sum=(rs,t)=>rs.filter(r=>r.type===t).reduce((s,r)=>s+Math.round(Number(r.amount)*100),0)/100;
 const income=sum(month,'income'),expense=sum(month,'expense'),last=sum(prior,'expense'),rate=income>0?(income-expense)/income:null;
 const active=budgets.filter(b=>b.month.startsWith(current));
 const usage=active.map(b=>({...b,ratio:Number(b.spent)/Number(b.amount)}));
 const score=rate===null?null:Math.round(70*Math.max(0,Math.min(1,rate/0.2))+30*(usage.length?usage.filter(b=>b.ratio<=1).length/usage.length:0));
 const categories=new Map(); for(const r of month.filter(r=>r.type==='expense')) categories.set(r.category,(categories.get(r.category)||0)+Math.round(Number(r.amount)*100));
 const top=[...categories].sort((a,b)=>b[1]-a[1])[0];
 const projections=goals.map(g=>{const remaining=Math.max(0,Number(g.target)-Number(g.saved));return {...g,remaining,months:remaining===0?0:income>expense?Math.ceil(remaining/(income-expense)):null};});
 return {income,expense,last,rate,score,usage,top,projections,change:last>0?(expense-last)/last*100:null};
}
