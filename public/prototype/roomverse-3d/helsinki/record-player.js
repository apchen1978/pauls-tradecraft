import * as T from "../vendor/three.module.min.js";

// Room 01's record player (app.js buildRoom01RecordPlayer, itself from Room
// 03), same parts and sizes, in this room's finishes: birch plinth, matt
// black plate, brass trim. Its own frame has the cabinet top at y = .815 and
// its front towards -x.
const birch=[0xe2cba8,1], brass=[0xbd9a62,3], alloy=[0xb4b8b8,11], vinyl=[0x1f1f25,7];
const black=0x1d1f22, soft=0x2a2d30, mist=0x6d8194, cream=0xe9dfcd, ochre=0xa67f45;
const TOP=.815, platter=[0,-.055], pivot=[.113,.884,.151], elbow=[.11,.892,.106], tip=[.072,.876,.022];
const REST=-.52, SWING=650, TURN=33.333/60*2*Math.PI;
const spot=([x,y,z])=>new T.Vector3(x,y,z);

// The still parts join the cabinet's batch. Call moving() in the same local
// frame once that batch is finished: the platter and the arm are two small meshes of their own.
export function recordPlayer({local,put,box,check,finish},x,shelf) {
  const place=build=>local(x,shelf-TOP,0,Math.PI/2,build);
  const disc=(m,r,h,y,[a,b],n=32,top=r)=>put(m,new T.CylinderGeometry(top,r,h,n).translate(a,y,b));
  const block=(m,w,h,d,a,y,b)=>put(m,new T.BoxGeometry(w,h,d).translate(a,y,b));
  const ring=(m,r,t,y,[a,b],n=48,arc=2*Math.PI,phase=0)=>put(m,new T.TorusGeometry(r,t,5,n,arc).rotateZ(phase).rotateX(Math.PI/2).translate(a,y,b));
  const arm=new T.CatmullRomCurve3([pivot,elbow,tip].map(spot));
  let body;
  place(()=>{
    for(const a of [-.12,.12]) for(const b of [-.17,.17]) {
      const foot=disc(black,.012,.025,.825,[a,b],16,.011);
      foot.computeBoundingBox();
      check("turntable feet",foot.boundingBox.min.y-shelf);
      check("turntable isolators",foot.boundingBox.max.y-shelf-(.83-TOP),.005,.01);
    }
    body=box(birch,0,.844,0,.32,.028,.42,.003);
    block(black,.308,.004,.408,0,.8595,0);
    // Speed knob with a brass cap, two switches and the standby lamp.
    disc(soft,.012,.009,.8655,[-.118,.158],24,.011);
    disc(brass,.0075,.002,.8705,[-.118,.158],20);
    block(soft,.014,.005,.026,-.125,.8635,.118);
    block(soft,.016,.006,.018,-.125,.864,.082);
    disc(brass,.0042,.0026,.8628,[-.126,.184],14);
    // Brass: a thin frame, a line along the front, the platter's rim.
    for(const s of [-1,1]) {
      block(brass,.318,.0026,.004,0,.8625,s*.205);
      block(brass,.004,.0026,.406,s*.155,.8625,0);
    }
    block(brass,.0022,.0024,.37,-.1601,.8445,0);
    ring(brass,.1392,.0018,.8692,platter,64);
    disc(soft,.012,.024,.87,[pivot[0],pivot[2]],20);
    disc(brass,.0085,.0022,.8832,[pivot[0],pivot[2]],20);
    // The parked arm lies on a slim post set 1 mm into the plate.
    const at=arm.getPoint(.72), off=new T.Vector3(at.x-pivot[0],0,at.z-pivot[2]).applyAxisAngle(new T.Vector3(0,1,0),REST);
    const high=at.y-.002, low=.86;
    disc(soft,.0032,high-low,(high+low)/2,[pivot[0]+off.x,pivot[2]+off.z],10,.0026);
  });
  return function moving() {
    // Recentre each mesh on its axis so that turning it is one angle.
    const part=(name,build)=>{
      let axis;
      place(()=>{ axis=build(); });
      const mesh=finish(name);
      mesh.geometry.translate(-axis.x,0,-axis.z);
      mesh.position.set(axis.x,0,axis.z);
      return mesh;
    };
    let record, needle;
    const plate=part("Record platter",()=>{
      disc(alloy,.1359,.01,.864,platter,64,.138);
      disc(soft,.132,.002,.87,platter,48);
      record=disc(vinyl,.132,.0022,.8712,platter,64);
      record.computeBoundingBox();
      for(const [k,r] of [.036,.047,.06,.074,.087,.096,.107,.117,.126].entries()) ring(k%2?0x31363c:0x4a5058,r,k%2?.0005:.0007,.8723,platter,64);
      // Open arcs and the half-round label show the turn.
      for(const [r,arc,phase] of [[.052,1.7,.4],[.066,2.6,2.3],[.08,1.4,4.1],[.1,3.2,1],[.121,2,5]]) ring(0x6d7378,r,.0008,.8724,platter,36,arc,phase);
      disc(mist,.031,.001,.8728,platter,40);
      disc(cream,.023,.0012,.873,platter,32);
      put(ochre,new T.CylinderGeometry(.023,.023,.0014,24,1,false,1.5,2.5).translate(platter[0],.8731,platter[1]));
      block(0x5c5044,.014,.0004,.004,.011,.874,platter[1]-.006);
      disc(brass,.003,.012,.879,platter,12,.0032);
      return record.boundingBox.getCenter(new T.Vector3());
    });
    const lever=part("Tonearm",()=>{
      const tube=put(brass,new T.TubeGeometry(arm,24,.0034,10)).attributes.position;
      const back=new T.Vector3(pivot[0]-elbow[0],0,pivot[2]-elbow[2]).normalize();
      const along=(m,r,h,d,n)=>put(m,new T.CylinderGeometry(r,r,h,n).rotateX(Math.PI/2).lookAt(back).translate(pivot[0]+back.x*d,pivot[1],pivot[2]+back.z*d));
      along(black,.0095,.018,.022,20);
      along(brass,.0034,.022,.011,10);
      needle=block(black,.012,.01,.015,tip[0],.8779,tip[2]);
      needle.computeBoundingBox();
      const first=new T.Vector3();
      for(let i=0;i<10;i++) first.add(new T.Vector3().fromBufferAttribute(tube,i));
      return first.divideScalar(10);
    });
    check("stylus above record",needle.boundingBox.min.y-record.boundingBox.max.y,0,.002);
    const reach=Math.hypot(tip[0]-platter[0],tip[2]-platter[1]);
    check("stylus on the grooves",reach,.036,.126);
    const parked=new T.Vector3(tip[0]-pivot[0],0,tip[2]-pivot[2]).applyAxisAngle(new T.Vector3(0,1,0),REST);
    check("parked stylus clear of platter",Math.hypot(pivot[0]+parked.x-platter[0],pivot[2]+parked.z-platter[1])-.141,.008,.08);
    lever.rotation.y=REST;
    body.computeBoundingBox();
    const base=body.boundingBox.getCenter(new T.Vector3());
    check("platter over plinth",Math.hypot(plate.position.x-base.x,plate.position.z-base.z)-.055);
    check("arm pivot over plinth",Math.hypot(lever.position.x-base.x,lever.position.z-base.z)-Math.hypot(pivot[0],pivot[2]));
    let on=false, from=REST, began=-SWING, last=0;
    return {
      plate,lever,
      box:body.boundingBox.clone().union(new T.Box3().setFromObject(plate)),
      swinging:()=>lever.rotation.y!==(on?0:REST),
      play(next,t) { on=next; from=lever.rotation.y; began=t; last=t; },
      // still: reduced motion. The arm takes its place at once, nothing turns.
      step(t,still) {
        const goal=on?0:REST, k=still?1:Math.min(1,Math.max(0,(t-began)/SWING));
        lever.rotation.y=k===1?goal:from+(goal-from)*k*k*(3-2*k);
        if(on && !still) plate.rotation.y=(plate.rotation.y-TURN*Math.min(.1,Math.max(0,t-last)/1000))%(2*Math.PI);
        last=t;
      }
    };
  };
}
