import {createJourney} from '../wallpaper-seven-days/journey.js?v=auto'
export const acts=[
 {choices:['replace','parallel','wait']},
 {choices:['rush','upgrade','conditional'],defaults:{extra:0,writing:false,hold:false},inputs:{extra:[0,9999],writing:[false,true],hold:[false,true]}},
 {choices:['deduct','advance','freeze'],defaults:{rate:false,terms:false},inputs:{rate:[false,true],terms:[false,true]}},
 {choices:['labour','cut','trade'],defaults:{jobs:40,free:false,local:false},inputs:{jobs:[30,40],free:[false,true],local:[false,true]}},
 {choices:['retail','cap','allowance','exit'],defaults:{returns:60,verified:10,bps:100,history:false,exclusive:false,report:false,consent:false},inputs:{returns:[20,60,100],verified:[0,10,20],bps:[50,100,200],history:[false,true],exclusive:[false,true],report:[false,true],consent:[false,true]}}
]
export const {fresh,revise,canEnter}=createJourney(acts)
// All monetary values are integer cents. The disputed invoice and repeat order are separate.
export function model(a,wholesale=false){
 const [,s,b,o,r]=a
 const upgrade=3500+s.extra
 const alternative=s.choice==='rush'?10000:s.choice==='conditional'&&(s.extra||!s.writing)?null:upgrade
 const advance=b.choice==='advance'&&b.rate&&b.terms?36000:0
 const unit=o.choice==='cut'?2750:2850,invoice=2000*unit
 const labour=80*200+o.jobs*6000,cut=120*200+200000
 const kits=o.free?0:120*200, wages=o.local?0:o.jobs*6000, trade=kits+wages
 const exposure=r.returns*(wholesale?unit:9999),cap=r.verified*unit,allowance=invoice*r.bps/10000
 const ready=r.consent&&r.report&&r.exclusive&&r.history
 return {upgrade,alternative,advance,labour,cut,trade,kits,wages,unit,invoice,exposure,cap,allowance,ready}
}
