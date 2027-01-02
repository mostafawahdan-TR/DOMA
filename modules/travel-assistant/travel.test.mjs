import assert from 'node:assert';import{validateSearchQuery,priceTiming,seatAdvisor,travelConsultant,bookingDraft,AuditLog,FixtureProvider,CachedProvider}from'./travel.mjs';
assert.equal(validateSearchQuery({from:'KWI',to:'DXB',departureDate:'2027-01-16'}).travelers,1);
assert.equal(priceTiming({price:50,typicalLow:60,typicalHigh:90}).action,'Book Now');
assert.match(seatAdvisor({family:true}).disclaimer,/can change/);
assert.equal(travelConsultant({destination:'Dubai',days:3,dailyBudget:100}).estimatedTotal,300);
assert.equal(bookingDraft({deepLink:'https://example.com'}).requiresHumanConfirmation,true);
const log=new AuditLog();log.log('draft');assert.equal(log.events.length,1);
const p=new CachedProvider(new FixtureProvider());assert.equal((await p.call('searchFlights',{from:'KWI',to:'DXB',departureDate:'2027-01-16'}))[0].availability,'NOT_LIVE');
console.log('TRAVEL_TESTS_PASS');
