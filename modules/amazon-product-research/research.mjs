export function scoreProduct(p){let score=0;if(p.price>=15&&p.price<=80)score+=25;if(p.reviews<=300)score+=25;if(p.rating>=4.2)score+=20;if(p.margin>=.3)score+=30;return{score,decision:score>=70?'Go':score>=45?'Watch':'Drop'}}
export function margin({price,cost=0,fbaFee=0,referralRate=.15}){const profit=price-cost-fbaFee-price*referralRate;return{profit,margin:price?profit/price:0}}
