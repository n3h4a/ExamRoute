// JMRC timetable effective 24 Aug 2023, page 2. Minutes after midnight IST,
// indexed in the same west-to-east order as metroStops, including reverse trips.
function railNetwork(stops,km){
  const services={
    first:[[320,324,328,330,333,336,341,345,348,351,354],
           [355,351,348,345,341,337,333,329,326,323,320]],
    last:[[1341,1344,1347,1349,1351,1354,1358,1362,1365,1367,1369],
          [1369,1365,1363,1361,1359,1356,1352,1349,1346,1343,1341]]
  }
  const graph=stops.map(()=>[])
  if(stops.length!==11)throw Error('Timetable needs review')
  const bounds={first:Infinity,last:Infinity}
  for(let i=0;i<stops.length;i++){
    for(const j of [i-1,i+1]){
      if(!stops[j])continue
      const edge={to:j}
      for(const mode of Object.keys(services)){
        const times=services[mode][Number(j<i)]
        const weight=times[j]-times[i]
        if(!(weight>0))throw Error('Check station order')
        edge[mode]=weight
        bounds[mode]=Math.min(bounds[mode],weight/km(stops[i],stops[j]))
      }
      graph[i].push(edge)
    }
  }
  // No target: Dijkstra to every exit. With target: A* using a lower bound on
  // minutes per straight-line kilometre over all directed edges for that service.
  function paths(start,mode,goal=null){
    if(!Number.isInteger(start)||!graph[start]||!Object.hasOwn(services,mode)||
       goal!==null&&(!Number.isInteger(goal)||!graph[goal]))throw RangeError('Invalid route')
    const estimate=i=>goal===null?0:bounds[mode]*km(stops[i],stops[goal])
    const cost=stops.map(()=>Infinity),prev=stops.map(()=>-1)
    cost[start]=0
    const open=new Set([start])
    while(open.size){
      let u=-1,best=Infinity
      for(const i of open){
        const priority=cost[i]+estimate(i)
        if(priority<best){u=i;best=priority}
      }
      if(u===goal)break
      open.delete(u)
      for(const edge of graph[u]){
        const next=cost[u]+edge[mode]
        if(next>=cost[edge.to])continue
        cost[edge.to]=next
        prev[edge.to]=u
        open.add(edge.to)
      }
    }
    function route(exit){
      const path=[]
      for(let i=exit;i!==-1;i=prev[i])path.push(i)
      path.reverse()
      const count=path.length-1
      // Standard fare matrix effective 31 Jan 2025. Staying outside means no ride.
      const fare=!count?0:count<=2?10:count<=5?15:count<=8?25:30
      const board=count?services[mode][Number(exit<start)][start]:null
      return {path,exit,minutes:cost[exit],fare,board}
    }
    return goal===null?stops.map((_,i)=>route(i)):route(goal)
  }
  function compare(start,point,mode,budget){
    const options=paths(start,mode).filter(r=>r.fare<=budget)
      .map(r=>({...r,km:km(stops[r.exit],point)}))
    // Pareto frontier: another option must be no worse on all three criteria
    // and strictly better on at least one to eliminate a candidate.
    return options.filter(a=>!options.some(b=>
      b.minutes<=a.minutes&&b.fare<=a.fare&&b.km<=a.km&&
      (b.minutes<a.minutes||b.fare<a.fare||b.km<a.km)))
      .sort((a,b)=>a.km-b.km||a.minutes-b.minutes||a.fare-b.fare)
  }
  return {paths,compare}
}
if(typeof module!=='undefined')module.exports=railNetwork
