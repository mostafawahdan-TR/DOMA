export const RESULT_SOURCES=Object.freeze({IMPORTED_MEASURED:'IMPORTED_MEASURED',CALCULATED:'CALCULATED',ESTIMATE:'ESTIMATE'});
const finiteNonNegative=(value)=>Number.isFinite(value)&&value>=0;
export function scoreProduct(p){let score=0;if(p.price>=15&&p.price<=80)score+=25;if(p.reviews<=300)score+=25;if(p.rating>=4.2)score+=20;if(p.margin>=.3)score+=30;return{score,decision:score>=70?'Go':score>=45?'Watch':'Drop',source:RESULT_SOURCES.CALCULATED}}
export function margin({price,cost=0,fbaFee=0,referralRate=.15,extraFees=0}){const profit=price-cost-fbaFee-price*referralRate-extraFees;return{profit,margin:price?profit/price:0,source:RESULT_SOURCES.CALCULATED}}
// FBA is estimated only when the caller supplies explicit local rate assumptions.
export function calculateFbaFee({weightKg,dimensionsCm,baseFee=0,weightRatePerKg=0,volumeRatePerLiter=0}){
 if(!finiteNonNegative(baseFee)||!finiteNonNegative(weightRatePerKg)||!finiteNonNegative(volumeRatePerLiter))throw Error('FBA rates must be non-negative finite numbers');
 if(weightKg==null&&!dimensionsCm)throw Error('weight or dimensions required');
 if(weightKg!=null&&!finiteNonNegative(weightKg))throw Error('invalid weightKg');
 let volumeLiters=0;
 if(dimensionsCm){const {length,width,height}=dimensionsCm;if(![length,width,height].every(finiteNonNegative))throw Error('invalid dimensionsCm');volumeLiters=(length*width*height)/1000;}
 const billableWeight=weightKg??0;
 return{value:baseFee+billableWeight*weightRatePerKg+volumeLiters*volumeRatePerLiter,source:RESULT_SOURCES.ESTIMATE,assumptions:{baseFee,weightRatePerKg,volumeRatePerLiter,weightKg:weightKg??null,volumeLiters}};
}
export function calculateProductEconomics(product,{fbaRates}={}){
 if(!product||typeof product!=='object')throw Error('product required');
 const price=product.price,cost=product.cost??product.unitCost;
 if(!finiteNonNegative(price)||!finiteNonNegative(cost))throw Error('valid price and cost required');
 let fba;
 if(product.fbaFee!=null){if(!finiteNonNegative(product.fbaFee))throw Error('invalid fbaFee');fba={value:product.fbaFee,source:RESULT_SOURCES.IMPORTED_MEASURED};}
 else if(fbaRates&&(product.weightKg!=null||product.dimensionsCm)){fba=calculateFbaFee({weightKg:product.weightKg,dimensionsCm:product.dimensionsCm,...fbaRates});}
 else{fba={value:null,source:RESULT_SOURCES.ESTIMATE,reason:'FBA rate assumptions or imported FBA fee are required'};}
 const extraFees=product.extraFees??0;
 if(!finiteNonNegative(extraFees))throw Error('invalid extraFees');
 const referralRate=product.referralRate??.15;
 if(!finiteNonNegative(referralRate)||referralRate>1)throw Error('invalid referralRate');
 const economics=fba.value==null?{profit:null,margin:null,source:RESULT_SOURCES.ESTIMATE}:{...margin({price,cost,fbaFee:fba.value,referralRate,extraFees}),source:RESULT_SOURCES.CALCULATED};
 return{
  fbaFee:fba.value,
  profit:economics.profit,
  margin:economics.margin,
  weightKg:product.weightKg??null,
  dimensionsCm:product.dimensionsCm??null,
  extraFees,
  sources:{
   price:product.priceSource||RESULT_SOURCES.IMPORTED_MEASURED,
   cost:product.costSource||RESULT_SOURCES.IMPORTED_MEASURED,
   weightKg:product.weightKg==null?RESULT_SOURCES.ESTIMATE:RESULT_SOURCES.IMPORTED_MEASURED,
   dimensionsCm:product.dimensionsCm==null?RESULT_SOURCES.ESTIMATE:RESULT_SOURCES.IMPORTED_MEASURED,
   extraFees:product.extraFees==null?RESULT_SOURCES.ESTIMATE:RESULT_SOURCES.IMPORTED_MEASURED,
   fbaFee:fba.source,
   profit:economics.source,
   margin:economics.source
  },
  fbaAssumptions:fba.assumptions??null
 };
}
