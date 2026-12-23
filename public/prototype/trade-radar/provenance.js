import {sourceHostKey} from './live-blueprint.js?v=10'

export const origins=t=>({
  own:t('企業自述','Company statement'),group:t('關聯企業','Affiliate'),
  maker:t('原廠','Manufacturer'),external:t('獨立第三方','Third party'),
  mirror:t('轉載','Reprint'),unknown:t('歸屬待查','Unknown owner')
})
export function origin(s){
  if(sourceHostKey(s.site)===sourceHostKey(s.url))return 'own'
  return ['own','group','maker','external','mirror'].includes(s.origin)?s.origin:'unknown'
}
// Collapse the same site AND the same declared controlling entity.
export function owner(s){
  const kind=origin(s)
  if(kind==='own'||kind==='group')return '@company'
  if(kind==='maker'||kind==='external')return s.owner?.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'')||''
  return ''
}
export function independent(g){
  const seen=new Set(),domains=new Set()
  return g.sources.filter(s=>{
    const key=owner(s),site=sourceHostKey(s.url)
    if(!s.checked||!s.independent||!key||seen.has(key)||domains.has(site))return false
    seen.add(key);domains.add(site);return true
  })
}
export function risks(g,t){
  const tags=new Set()
  for(const s of g.sources){
    const text=s.claim
    if(/expired|lapsed|過期|失效/i.test(text))tags.add(t('核對效期','Check validity'))
    if(/\bMOQ\b|minimum order|per colou?r|起訂|每色|最低量/i.test(text))tags.add(t('區分對客與工廠起訂量','Check whose MOQ applies'))
    if(/\b(TPE|TPR|polyester|nylon)\b|材質不符/i.test(text))tags.add(t('核對材質','Check material'))
    if(/OA\s*\d|open account|賒帳/i.test(text))tags.add(t('財務核准帳期','Credit approval'))
    if(/exclusive|exclusivity|獨家|排他/i.test(text))tags.add(t('核對代理限制','Check exclusivity'))
    if(/free samples?|freight collect|免費樣品|運費到付/i.test(text))tags.add(t('分核樣品與運費','Separate samples and freight'))
    if(/tooling|模具|打樣/i.test(text))tags.add(t('核對打樣成本','Review tooling cost'))
  }
  return [...tags]
}
