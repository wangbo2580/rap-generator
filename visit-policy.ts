// Use only trusted edge geography. Return the decision, never the visitor's location.
// Keep this in sync with the approved CS2 visit policy. Do not reuse for ads or replay.
const askFirst = new Set((
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB UK CH GG JE IM GI AX GF GP MQ RE YT BL MF ' +
  'AL RS ME MK BA XK TR CN VN RU BY KZ MD UA BR TH MY ID KR ZA SA QA EG DZ MA TN NG KE CO PE UY EC'
).split(' '))

export function visitPolicy(request: Request & {cf?: {country?:string, regionCode?:string, isEUCountry?:boolean|string}}) {
  const edge = request.cf
  const country = edge?.country
  const supplied = request.headers.get('cf-ipcountry')
  const blocked = request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1'
  const uncertain = !country || !/^[A-Z]{2}$/.test(country) || ['XX','ZZ','EU','UN','T1'].includes(country)
    || (supplied !== null && country !== supplied) || !!edge?.isEUCountry && String(edge.isEUCountry) !== '0'
    || (country === 'CA' && (!edge?.regionCode || edge.regionCode === 'QC'))
  const mode = blocked ? 'off' : uncertain || askFirst.has(country || '') ? 'ask' : 'automatic'
  return Response.json({mode}, {headers: {
    'Cache-Control':'private, no-store, max-age=0', 'X-Robots-Tag':'noindex, nofollow',
    'X-Content-Type-Options':'nosniff'
  }})
}
