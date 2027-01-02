export const flags={live:process.env.TRAVEL_ENABLE_LIVE_PROVIDERS==='true',checkout:process.env.TRAVEL_ENABLE_ASSISTED_CHECKOUT==='true',ttl:Number(process.env.TRAVEL_CACHE_TTL_SECONDS||900)};
export function validateSearchQuery(q){if(!q?.from||!q?.to||!q?.departureDate)throw Error('from,to,departureDate required');return{...q,travelers:q.travelers||1,cabin:q.cabin||'economy'}}
export function priceTiming({price,typicalLow,typicalHigh,flexibleDays=0}){let action=price<=typicalLow?'Book Now':price>=typicalHigh?'Wait':'Alert';return{action,price,typicalLow,typicalHigh,flexibleDays,reason:action==='Book Now'?'Below typical range':action==='Wait'?'Above typical range':'Inside typical range'}}
export function seatAdvisor({aircraft='unknown',family=false}={}){return{aircraft,recommended:family?['bulkhead row','aisle+middle+window together']:['aisle forward cabin','exit row if eligible'],notes:['More legroom: exit/bulkhead','Less noise: forward of wing'],disclaimer:'Airline seat maps can change; verify before booking.'}}
export function travelConsultant({destination,days=3,dailyBudget=0}){return{destination,entryChecklist:['Passport validity','Visa/entry rules','Travel insurance'],seasonalTips:['Check weather and peak season'],neighborhoodFit:['Family-friendly','Remote-work Wi-Fi/fiber'],estimatedTotal:dailyBudget*days}}
export function bookingDraft(offer){return{offer,status:'DRAFT',requiresHumanConfirmation:true,deepLink:offer?.deepLink||null}}
export class AuditLog{constructor(){this.events=[]}log(type,data={}){this.events.push({type,data,at:new Date().toISOString()});return this.events.at(-1)}}
export class FixtureProvider{async searchFlights(q){validateSearchQuery(q);return[{id:'fixture-flight',from:q.from,to:q.to,price:null,source:'fixture',availability:'NOT_LIVE'}]}async searchHotels(q){return[{id:'fixture-hotel',destination:q.to,price:null,source:'fixture',availability:'NOT_LIVE'}]}}
export class CachedProvider{constructor(provider,ttl=flags.ttl){this.provider=provider;this.ttl=ttl;this.cache=new Map()}async call(method,q){const key=method+JSON.stringify(q),hit=this.cache.get(key);if(hit&&Date.now()-hit.at<this.ttl*1000)return hit.value;let last;for(let i=0;i<3;i++){try{const value=await this.provider[method](q);this.cache.set(key,{value,at:Date.now()});return value}catch(e){last=e;await new Promise(r=>setTimeout(r,100*(i+1)))}}throw last}}
export class TravelpayoutsProvider{constructor(token=process.env.TRAVELPAYOUTS_TOKEN){this.token=token}async searchFlights(q){if(!this.token)throw Error('TRAVELPAYOUTS_TOKEN required');return[]}async searchHotels(q){if(!this.token)throw Error('TRAVELPAYOUTS_TOKEN required');return[]}}
export class OpenDataProvider{async places(q){const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&q='+encodeURIComponent(q));if(!r.ok)throw Error('OpenData '+r.status);return r.json()}}

export const SCHEMAS=Object.freeze({
 SearchQuery:['from','to','departureDate','returnDate','travelers','cabin','budget','family','remoteWork'],
 FlightOffer:['id','from','to','departureAt','arrivalAt','price','currency','airline','stops','source','availability','deepLink'],
 HotelOffer:['id','destination','name','nightlyPrice','totalPrice','currency','rating','reviews','freeCancellation','source','availability','deepLink'],
 PriceTimingInsight:['action','price','typicalLow','typicalHigh','flexibleDays','reason'],
 SeatMapProfile:['aircraft','recommended','notes','disclaimer'],
 TravelAdvisory:['destination','entryChecklist','seasonalTips','neighborhoodFit','estimatedTotal'],
 BookingDraft:['offer','status','requiresHumanConfirmation','deepLink'],
 AuditLog:['events']
});
export function validateOffer(offer,kind='flight'){
 if(!offer||typeof offer!=='object')throw Error('offer required');
 if(!offer.id||!offer.source||!offer.availability)throw Error('id,source,availability required');
 if(offer.price!=null&&(!Number.isFinite(offer.price)||offer.price<0))throw Error('invalid price');
 if(offer.nightlyPrice!=null&&(!Number.isFinite(offer.nightlyPrice)||offer.nightlyPrice<0))throw Error('invalid nightlyPrice');
 if(offer.deepLink&&!/^https:\/\//.test(offer.deepLink))throw Error('deepLink must be https');
 return {...offer,kind,verifiedAt:new Date().toISOString()};
}
export function normalizeSearchQuery(q){
 const v=validateSearchQuery(q);
 const travelers=Number(v.travelers);
 if(!Number.isInteger(travelers)||travelers<1||travelers>20)throw Error('travelers 1-20');
 if(v.returnDate&&v.returnDate<v.departureDate)throw Error('returnDate before departureDate');
 return {...v,from:String(v.from).trim().toUpperCase(),to:String(v.to).trim().toUpperCase(),travelers,family:Boolean(v.family),remoteWork:Boolean(v.remoteWork)};
}
export class RateLimiter{
 constructor(limit=30,windowMs=60000){this.limit=limit;this.windowMs=windowMs;this.hits=[]}
 allow(now=Date.now()){this.hits=this.hits.filter(t=>now-t<this.windowMs);if(this.hits.length>=this.limit)return false;this.hits.push(now);return true}
}
export function compareOffers(offers=[]){
 return [...offers].map(o=>validateOffer(o,o.nightlyPrice!=null?'hotel':'flight'))
  .sort((a,b)=>(a.price??a.nightlyPrice??Infinity)-(b.price??b.nightlyPrice??Infinity));
}
export function confirmBookingDraft(draft,{confirmedBy,confirmedAt=new Date().toISOString()}={}){
 if(!draft?.requiresHumanConfirmation)throw Error('human confirmation gate missing');
 if(!confirmedBy)throw Error('confirmedBy required');
 return {...draft,status:'CONFIRMED_FOR_HANDOFF',confirmedBy,confirmedAt};
}
