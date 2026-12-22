// Engine settings uses SmartQuote runtime values and a separate read-only Zion mapping.
window.mountEngineSettings = function (root,vars,records,helpers) {
const source=`#Item Handling
:Weight & size limits
36|acceptableWeightLb|Acceptable weight|40 lb|Standard weight limit for one item.|Confirm how items over 40 lb are handled.
3|MaxOnePersonWeightLb|One-person weight limit|100 lb|Maximum weight one mover can carry.
2|UnacceptableWeightLb|Unacceptable weight|200 lb|Weight at which an item may be rejected.|Confirm whether the limit includes 200 lb and how it applies to heavy items.
4|MaxOnePersonSumOfThreeDimensionsFt|One-person size limit|11 ft|Maximum combined length, width and height for one mover.
:Handling categories
45|HeavyTreshhold|Heavy threshold|100 lb|Minimum weight for the Heavy category.|Confirm the unit and whether exactly 100 lb qualifies.
44|ExtraHeavyTreshhold|Extra Heavy threshold|300 lb|Weight at which the Extra Heavy category starts.|Confirm the unit and how this relates to the 200 lb limit.
51|MaxExtraHeavyTreshhold|Extra Heavy upper limit|500 lb|Maximum weight in the Extra Heavy category.|Confirm the unit and handling rules above this limit.
46|BukyMesurementSumInFutes|Bulky size threshold|11 ft|Combined dimensions that qualify an item as Bulky.|Confirm the unit and which dimensions are added.
:Handling adjustments
48|FragileAddQuef|Fragile|+10%|Adjustment for fragile items.|Confirm the base amount and how adjustments combine.|0.1
49|NonStackAddQuef|Non-stackable|+25%|Adjustment for items that cannot support other cargo.|Confirm the base amount and order of application.|0.25
50|CrateAddQuef|Crated|+15%|Adjustment for items packed in a crate.|Confirm the base amount and order of application.|0.15
#Loading & Time
:Minimum time
9|MinLoadingTimeMinutes|Minimum loading time|40 min|Minimum time allowed for loading at pickup.
28|MinUnLoadingTimeMinutes|Minimum unloading time|30 min|Minimum time allowed for unloading at delivery.
:Pickup time curve
7|ThresholdVolume1|Loading volume threshold|80 ft³|Shipment volume at which the loading time formula changes.|Confirm that Zion uses the same transition as SmartQuote.
25|ThresholdVolume1Time|Loading time at threshold|73.13 min|Loading time for a shipment of 80 ft³.|Confirm whether Zion derives this value from A and B.
8|GPTQuefA|Curve coefficient A (GPT)|205.57 min|Sets the scale of the loading time curve below the threshold.|The unit follows the SmartQuote formula.
27|GPTQuefB|Curve coefficient B (GPT)|144.87 ft³|Controls the shape of the curve below the threshold.|The unit follows the SmartQuote formula.
:Handling rates
21|UnloadingTimePer1CuFtMin|Unloading by volume|0.5 min/ft³|Time to unload one cubic foot.
6|PackagingLoadingUnloadingTimePer1LbMin|Handling by weight|0.2 min/lb|Time per pound for packing, loading and unloading.
14|WarehouseHandelingPerCuFtMin|Warehouse by volume|0.28 min/ft³|Warehouse handling time per cubic foot.
15|WarehouseHandelingPerLbMin|Warehouse by weight|0.1 min/lb|Warehouse handling time per pound.
16|TruckLoadingPerCuFtMin|Truck loading by volume|0.6 min/ft³|Time to load a truck at the warehouse per cubic foot.
17|TruckLoadingPerLbMin|Truck loading by weight|0.1125 min/lb|Time to load a truck at the warehouse per pound.
#Labor & Wages
:Mover compensation
34|currentWageBaselineMover|Mover hourly wage|$28.66/h|Base hourly pay for one mover.
10|WagePerMinute|Wage per minute|$0.48/min|Labor cost per minute for one mover.|Confirm the source rate and rounding precision.
11|WagePerMile|Wage per mile · Pickup|$0.64/mi|Travel pay per mile during pickup.|Confirm the average speed and whether the rate applies per mover or per crew.
20|TotalInterstateDriverCostPerMile|Interstate driver cost|$0.57/mi|Total driver cost per mile for interstate travel.|Confirm daily costs, average speed and driving hours.
35|specialLabor|Special labor|$50/person-hour|Hourly rate for additional labor.|Confirm whether this rate applies per person-hour.
#Vehicles & Routing
:Fleet & fuel
47|DefaultInterstateVehicleID|Default Interstate vehicle|Penske 26 ft|Default vehicle for interstate shipments.||5
37|fallbackPlannedUtilization|Fallback utilization|75%|Planned capacity use when no specific estimate is available.|Confirm when the fallback applies.|0.75
1|FuelPriceSourceURL|Fuel price source|AAA · URL|Source of fuel prices in the Fuel directory.||https://gasprices.aaa.com/?state=US
:Service options
40|directPickupBulkVolumeCuFt|Direct Pickup threshold|250 ft³|Shipment volume that triggers direct pickup.|Confirm whether exactly 250 ft³ qualifies.
41|dierctPickupFixFee|Direct Pickup fee|$300/vehicle|Fixed charge for a dedicated pickup vehicle.
29|ExclusiveDeliveryMultiplier|Exclusive Delivery|×1.35|Multiplier for exclusive delivery.|Which part of the price does this multiplier affect?
#Packaging & Protection
:Packaging & storage
18|PackagingPer1Shipment|Packaging|$6.32/shipment|Packing cost per shipment.
26|CostForStoragingPerCuFtPerDay|Storage|$0.03333/(ft³·day)|Daily storage cost per cubic foot.
:Repairs & insurance
22|RepairCostPerCuFt|Repair by volume|$0.18/ft³|Repair allowance per cubic foot.
23|RepairCostPerLb|Repair by weight|$0.04/lb|Repair allowance per pound.
52|CostPercentForIns|Insurance rate|1.5%|Share of shipping cost used to calculate insurance.
5|BrokerFixedFeeForInsurance|Broker insurance fee|$15 fixed|Fixed broker fee for insurance.|Confirm how often this fee applies per order.
#Access & Services
:Address charges
30|coiFee|Certificate of Insurance|$35/point|Cost to issue a certificate of insurance for a location.|Confirm whether each selected location incurs a fee.
31|stairsFeePerFloor|Stairs|$18/floor|Charge for each billable floor.
32|narrowAccessFee|Narrow access|$20/point|Charge for handling cargo through a narrow passage.|Confirm whether the fee applies per location.
33|longCarryFeePer50Ft|Long carry|$12/50 ft|Charge for each 50 ft of carrying distance.|Confirm the free distance and how partial increments are rounded.
#Fees & Pricing
:Broker & dispatch
24|BrokerFeeRate|Broker fee|4%|Broker commission on shipping services.|Confirm the commission base and how it enters the final price.
12|DispatchFeePerShipment|Dispatch fee|5 / shipment|Dispatcher payment per shipment.|Confirm whether 5 represents a flat USD amount or a percentage.
:Management
13|ManagementFeePerShipment|Management fixed fee|$15/shipment|Fixed management payment per completed shipment.
54|ManagementFeePerShipmentInPercentPickup|Management · Pickup|3%|Management payment for coordinating pickup.|Confirm the base amount and whether the fixed fee also applies.
55|ManagementFeePerShipmentInPercentDelivery|Management · Delivery|3%|Management payment for coordinating delivery.|Confirm the base amount and whether the fixed fee also applies.
53|InterstateManagerFeePerTruck|Management · Interstate|$125/truck|Management payment per interstate truck.|Confirm the currency and how often this fee applies.
:Price formation
19|MarginRate|Stage markup|30%|Approved markup is 35% of cost. The snapshot shows the previous value.|Use 35% for #19. Crate gross margin #58 stays at 30%.
#Warnings & Approval
:Deviation limits
38|informationalMaxDeltaPercent|Informational limit|10%|Maximum deviation for an informational notice.|Confirm the percentage scale, comparison base and boundary rule.|0.1
39|reviewRequiredMaxDeltaPercent|Review required limit|20%|Maximum deviation in the manual review range.|Confirm the percentage scale and action above the limit.|0.2
#Crate Calculator
:Labor
73|LaborRate|Labor rate|$35/person-hour|Hourly cost of one worker assembling a crate.
59|BaseLaborHours|Base labor|2 person-hours|Standard labor time to build a crate.
64|FragileLaborHours|Fragile labor|0.5 person-hours|Extra labor for fragile items.
68|ExtraHeavyLaborHours|Extra Heavy labor|1 person-hour|Extra labor for particularly heavy items.
:Frame & fasteners
61|BaseBattenPricePerFoot|Batten|$0.41875/ft|Cost per linear foot of batten.
62|BasePlywoodPricePerSquareFoot|Plywood|$0.8690625/ft²|Plywood cost per square foot.
60|BaseScrewPoundsPerSquareFoot|Screw usage|0.03 lb/ft²|Weight of screws required per square foot.
63|BaseScrewPricePerPound|Screws by weight|$10.98/lb|Cost per pound of standard screws.
:Lining & wrap
65|FoamPricePerSquareFoot|EPS lining|$0.544375/ft²|Cost per square foot of foam lining.
66|WrapPricePerSquareFoot|PE wrap|$0.2748/ft²|Cost per square foot of polyethylene wrap.
67|TapePricePerFoot|Packing tape|≈ $0.02033/ft|Cost per linear foot of packing tape.||0.02032967032967033
:Reinforcement
69|ReinforcementLumberPricePerFoot|Reinforcement lumber|$0.4975/ft|Cost per linear foot of reinforcement lumber.
70|ReinforcementPlywoodPricePerSquareFoot|Reinforcement plywood|$1.3121875/ft²|Cost per square foot of reinforcement plywood.
71|ReinforcementScrewPricePerPiece|Reinforcement screws|≈ $0.087/pc|Cost per screw used for reinforcement.||0.08700239808153477
:Cost & margin
72|MaterialAllowance|Material allowance|30%|Extra material for cutting and waste.||0.3
56|OtherOrderExpenses|Other order expenses|$40/order|Other expenses per crate order.
57|ContingencyRate|Contingency rate|0%|Reserve for unexpected expenses.||0
58|GrossMargin|Crate gross margin|30%|Target gross margin for crate production.||0.3`;
const $=s=>document.getElementById(s), icons=[
'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
'M12 2l10 5v11l-10 5-10-5V7z M2 7l10 5 10-5 M12 12v11 M7 4.5l10 5',
'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2 M19 4q5 3 0 6 M20 14q3 1 3 6',
'M2 17V5h13v12H8 M15 9h4l4 5v3h-2 M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',
'M2 21h5v-6h5V9h5V3h5 M3 3h6v6 M9 3L2 10',
'M21 7a9 4 0 1 1-18 0 9 4 0 1 1 18 0 M3 7v10a9 4 0 0 0 18 0V7 M3 12a9 4 0 0 0 18 0',
'M10 4Q12 1 14 4L23 20Q23 22 21 22H3Q1 22 1 20Z M12 9v5 M12 18v.1',
'M4 2h16v20H4z M8 6h8 M8 11h.1 M12 11h.1 M16 11h.1 M8 15h.1 M12 15h.1 M16 15h.1 M8 18h.1 M12 18h.1 M16 18h.1',
'M21 11a9 9 0 0 1-12 9l-7 2 2-6a9 9 0 1 1 17-5 M8 11h.2 M12 11h.2 M16 11h.2',
'M9 6l6 6-6 6','M6 15l6-6 6 6','M6 9l6 6 6-6'];
const icon=(n,c='')=>'<svg aria-hidden="true" class="'+c+'" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>';
const groups=['All coefficients'], rows=[], closed=new Set();
let sub;
for(const line of source.split('\n')){
 if(line.startsWith('#'))groups.push(line.slice(1));
 else if(line.startsWith(':'))sub=line.slice(1);
 else{
 let [id,key,name,val,note,check,raw]=line.split('|'),g=groups.length-1;
 if(g===9)key='crateCrateCalculator.'+key;
 rows.push({id:+id,key,name,val,note,check,raw:raw||val.match(/[\d.]+/)[0],g,sub});
 }}
const byId=id=>rows.find(r=>r.id===id), norm=s=>s.toLowerCase().trim();
function displayFields(r){
 const v=r.val;
 if(r.id===1)return ['AAA','URL'];
 if(r.id===47)return [v,'Vehicle name'];

 if(r.id===12)return [r.raw,'Unconfirmed'];
 if(r.id===5)return [r.raw,'USD · fixed'];
 if(r.id===19)return ['35','%'];
 if(v.includes('%'))return [v.replace('%',''),'%'];
 if(v.startsWith('×'))return [v.slice(1),'Multiplier'];
 if(v.includes('$')){
  const unit='USD'+v.slice(v.indexOf('/'));
  return [r.raw,unit];
 }
 return [r.raw,v.slice(r.raw.length).trim().replace('person-hours','person-hour')];
}
for(const r of rows)[r.active,r.unit]=displayFields(r);
const sections=[
 ['All settings',0,'Browse every pricing parameter and reference table.',[5,4,0,1,2,3]],
 ['Vehicles & Fuel',4,'Capacity, mileage and fuel prices',[5,4]],
 ['Routes & Coverage',6,'Warehouses, zones, ZIP codes and direct pickup',[0,1,2,3]],
 ['Labor & Time',2,'Loading, unloading and driver pay',[]],
 ['Items & Handling',1,'Weight limits, crew size and handling rules',[]],
 ['Access & Services',5,'Stairs, long carry, insurance certificates and delivery',[]],
 ['Packaging & Protection',5,'Packing, storage, repairs and insurance',[]],
 ['Crate Calculator',9,'Materials, labor, allowances and gross margin',[]],
 ['Pricing & Fees',7,'Markup, commissions and management fees',[]],
 ['Warnings & Approval',8,'Deviation limits and approval rules',[]]
];
const at=r=>r.g===4?([40,41].includes(r.id)?2:r.id===29?5:1):[0,4,3,3,1,6,5,8,9,7,10][r.g];
// Area and formula group together identify each independent calculation.
const groupOrder=[104,204,303,302,401,506,504,605,709,807,908];
const names=['','Item limits & adjustments','Loading & unloading','Labor & travel pay','Vehicle & service settings','Packing, storage & protection','Address charges','Fees & pricing','Review thresholds','Crate cost inputs','Communications'];
const basis={
 1:'Fuel prices',2:'One item',3:'One mover per item',4:'Length + width + height',5:'Insurance',6:'Weight handled',
 7:'Pickup volume',8:'Pickup time curve',9:'Pickup',10:'One mover',11:'Pickup travel',12:'Shipment',13:'Completed shipment',
 14:'Warehouse volume',15:'Warehouse weight',16:'Truck loading volume',17:'Truck loading weight',18:'Shipment',19:'Stage cost',
 20:'Interstate travel',21:'Unloading volume',22:'Cargo volume',23:'Cargo weight',24:'Base unconfirmed',25:'Threshold volume',
 26:'Volume × days',27:'Pickup time curve',28:'Delivery',29:'Base unconfirmed',30:'Service location',31:'Billable floor',32:'Service location',
 33:'50 ft carried',34:'One mover',35:'Additional labor',36:'One item',37:'Vehicle capacity',38:'Price deviation',39:'Price deviation',
 40:'Pickup volume',41:'Dedicated vehicle',44:'Item weight',45:'Item weight',46:'Combined dimensions',47:'Interstate trips',
 48:'Base unconfirmed',49:'Base unconfirmed',50:'Base unconfirmed',51:'Item weight',52:'Shipping cost',53:'Interstate truck',
 54:'Pickup · base pending',55:'Delivery · base pending',56:'Crate order',57:'Base unconfirmed',58:'Crate selling price',
 59:'Standard crate',60:'Panel area',61:'Batten length',62:'Plywood area',63:'Screw weight',64:'Fragile item',65:'Lining area',
 66:'Wrap area',67:'Tape length',68:'Extra heavy item',69:'Lumber length',70:'Plywood area',71:'Each screw',72:'Materials',73:'Crate labor'
};
const terms={
 9:'loading time pickup minimum',28:'unloading time delivery minimum',47:'default truck vehicle',41:'direct pickup price fee',
 12:'dispatcher dispatch commission bonus payout',19:'profit margin markup mark up profitability price pricing',24:'broker commission bonus payout',
 38:'approval warning alert deviation',39:'approval authorization deviation review threshold limit',58:'profit profitability margin crate',
 10:'labor cost wages payroll',11:'wages mileage pay',20:'driver pay wages mileage cost per mile',34:'payroll wages hourly rate',
 37:'utilization capacity',30:'coi insurance',1:'gas diesel gasoline',54:'manager commission',55:'manager commission',53:'manager commission'
};
const highlights=[19,24,34,11,20,37,9,28,58,39];
const priority=[19,58,34,10,11,20,35,9,28,21,6,7,25,8,27,14,15,16,17,73,59,64,68,61,62,60,63,65,66,67,69,70,71,72,56,57];
const rank=id=>priority.includes(id)?priority.indexOf(id):priority.length;
const category=r=>({19:'Pricing policy',58:'Pricing & margin',20:'Driver economics',21:'Unloading',6:'Handling by weight',
 14:'Warehouse handling',15:'Warehouse handling',16:'Truck loading',17:'Truck loading',26:'Storage',18:'Packaging',
 22:'Repairs',23:'Repairs',52:'Insurance',5:'Insurance',72:'Additional costs',56:'Additional costs',57:'Additional costs'})[r.id]||r.sub;
const description=r=>({
 19:'Adds $35 per $100 of cost before fees. Use in live quotes is unconfirmed.',
 58:'Targets $30 of gross profit per $100 of crate sales.',
 12:'Dispatcher payment. Confirm whether the rate is fixed or a percentage.',
 38:'Upper limit for an informational notice. Baseline pending.',
 39:'Upper review limit. Action above this level is unconfirmed.',
 20:'Driver cost per interstate mile. Calculation inputs are unconfirmed.'
})[r.id]||r.note;
const displayName=r=>({38:'Notice threshold',39:'Review required limit'})[r.id]||r.name;
const valueFor=r=>(r.val.startsWith('≈')?'≈ '+Number(r.active).toFixed(5):r.active)+(r.id===19?'<small class="target">Approved</small>':'');
const parameterRow=(r,search=false)=>'<button data-id="'+r.id+'" class="row" aria-haspopup="dialog"><b>'+displayName(r)+(search?'<small class="trail">'+sectionName(at(r))+' / '+category(r)+'</small>':'')+'</b><em>'+valueFor(r)+'</em><span class="unit">'+r.unit+'</span><span>'+basis[r.id]+'</span><span class="comment">'+description(r)+'</span>'+icon(11)+'</button>';
// Keep individual calculation owners, including separate vehicle, pickup and delivery scenarios.
const {engineBlocks,engineAliases}=window.OperationalTowerNavigation;
const routes=['all','vehicles','routes','labor','items','access','packaging','crate','pricing','warnings'];
const parent=i=>routes.indexOf(engineAliases[routes[i]]||routes[i]);
const areas=routes.map((_,i)=>i).filter(i=>parent(i)===i);
const sectionName=i=>engineBlocks[routes[parent(i)]];
const params=new URLSearchParams(location.search);
const requested=Math.max(0,routes.indexOf(params.get('block')));
const areaIndex=parent(requested);
let mode=Number(params.get('view'))||0;
let selectedRef=location.hash.slice(1)||(requested===2?'warehouses':'');
const slug=name=>name.toLowerCase().replaceAll(' ','-');
const esc=helpers.escapeHtml;
const scope=$('sourceChoice');
$('q').value=params.get('q')||'';
const mapping={
 repairCostPerCuFt:22,repairCostPerLb:23,marginRate:19,brokerFeeRate:24,storagePerCuFtPerDay:26,
 packagingPerShipment:18,loadingFormulaA:8,loadingFormulaB:27,loadingVolumeThresholdCuFt:7,loadingThresholdMinutes:25,
 unloadingPerCuFtMinute:21,packagingLoadingUnloadingPerLbMinute:6,minLoadingMinutes:9,wagePerMinute:10,
 pickupWagePerMile:11,interstateDriverCostPerMile:20,managementFee:13,dispatchFee:12,coiFee:30,stairsFeePerFloor:31,
 narrowAccessFee:32,longCarryFeePer50Ft:33,exclusiveDeliveryMultiplier:29,extraLaborRate:35,interstateVehicleName:47,
 directFixedFee:41,onePersonMaxItemWeightLb:3
};
const notes={
 rounding:'Final quote rounding step.',priorityDateFee:'Extra charge for a priority service date.',
 'protectionPlans.Full Coverage':'Declared value rate plus the fixed coverage fee.',packagingRates:'Per-item rates by wrapping or packaging option.',
 pickupTimeCoefficients:'Time adjustment for pickup.',deliveryTimeCoefficients:'Time adjustment for delivery.',
 hourlyWageByRole:'Hourly pay by crew role.',overtimeMultiplier:'Factor applied to overtime pay.',payrollBurdenRate:'Additional payroll cost as a share of pay.',
 brokerCommissionRate:'Broker commission calculated on margin.',timeEstimateBufferPct:'Extra time reserved above the baseline estimate.',
 twoPersonItemWeightThresholdLb:'Weight threshold for a two-person crew.',awkwardItemLengthThresholdIn:'Length at which additional handling may be needed.',
 itemMinimumHandlingMinutes:'Minimum handling time for one item.',largeLightItemVolumeThresholdCuFt:'Volume threshold for a large, light item.',
 heavyPieceWeightThresholdLb:'Weight used to classify a heavy piece.',helperActiveMinutesPerHeavyPiece:'Additional helper time for each heavy piece.',
 accessHeavyImpactMinutes:'Additional time for restricted access with heavy items.',loadingPostThresholdMinutesPerCuFt:'Linear loading time per cubic foot above the threshold.',
 freeFloorCount:'Floors included before the stairs fee applies.',extraLaborMinimumHours:'Minimum chargeable duration for extra labor.',
 minutesPerCuFt:'Handling time per cubic foot.',minutesPerLb:'Handling time per pound.',pickupTimeMultiplier:'Scale the pickup estimate.',
 deliveryTimeMultiplier:'Scale the delivery estimate.',minimumHandlingMinutes:'Minimum billable handling duration.', dispatchFee:'Dispatcher payout per stage in SmartQuote.',
 managementFee:'Fixed management charge in SmartQuote.',directFixedFee:'Flat charge for a direct trip in SmartQuote.'
};
const runtime=records.map(r=>{
 const key=r.activeKey,peer=r.presentation?null:byId(mapping[key]);
 const area=peer?at(peer):(/HND/.test(r.id)?4:/ACC/.test(r.id)||key==='priorityDateFee'?5:/packagingRates|protectionPlans/.test(key)?6:/rounding|brokerCommissionRate/.test(key)?8:3);
 const unit=({loadingFormulaA:'ft³',loadingFormulaB:'min',managementFee:'USD',marginRate:'%',brokerFeeRate:'%'})[key]||helpers.displayUnit(r);
 const value=key==='onePersonMaxItemWeightLb'&&vars.warningRules?.onePersonMaxWeightLb!=null?String(vars.warningRules.onePersonMaxWeightLb):helpers.formatValue(r,vars);
 const name=({coiFee:'Certificate of Insurance',longCarryFeePer50Ft:'Long carry',marginRate:'Stage markup',onePersonMaxItemWeightLb:'One-person weight limit','protectionPlans.Full Coverage':'Full coverage'})[key]||r.displayName||helpers.humanize(r.name);
 const note=({pickupCurveAnchorVolume:'Sample volume for the pickup loading curve.',pickupCurveAnchorMinutes:'Calculated time at the sample volume, before the minimum is applied.'})[r.presentation]||notes[key]||peer?.note||r.section;
 return {area,peer,key,id:r.id,name,value,unit,note};
});
const labelRow='<div class="row labels"><div>Parameter</div><div>Value</div><div>Unit</div><div>Applied to</div><div>Description</div></div>';
function runtimeTable(list){
 return [...new Set(list.map(r=>r.area))].sort().map(i=>'<section><div class="dirhead">'+icon(sections[i][1])+'<h2>'+sections[i][0]+' <small>SmartQuote AS-IS</small></h2></div><div class="block">'+labelRow+list.filter(r=>r.area===i).map(r=>'<button class="row" data-runtime="'+r.id+'"><b>'+esc(r.name)+'</b><em>'+esc(r.value.replace(/^\$/,'').replace(/%$/,''))+'</em><span class="unit">'+esc(r.unit)+'</span><span>'+esc(r.peer?basis[r.peer.id]:sections[r.area][0])+'</span><span class="comment">'+esc(r.note)+'</span>'+icon(11)+'</button>').join('')+'</div></section>').join('');
}
function showRuntime(r){
 $('path').textContent='SmartQuote AS-IS / '+sectionName(r.area);
 $('card').innerHTML='<h2 id="title">'+esc(r.name)+'</h2><div class="value">'+esc(r.value)+'</div><p>'+esc(r.note)+'</p><dl><dt>Variable ID</dt><dd>'+r.id+'</dd><dt>Key</dt><dd>'+esc(r.key)+'</dd><dt>Unit</dt><dd>'+esc(r.unit)+'</dd><dt>Source</dt><dd>SmartQuote / '+esc(vars.formulaVersion)+'</dd></dl>'+(r.peer?'<div class="links"><button data-id="'+r.peer.id+'">Compare with Zion #'+r.peer.id+'</button></div>':'');
 if(!panel.open)panel.showModal(); panel.scrollTop=0;
}
function directory(title,cols,items,source='SmartQuote AS-IS'){
 const anchor=title==='Packaging'?' id="packaging"':title==='Protection Plans'?' id="protection-plans"':'';
 return '<section'+anchor+'><div class="dirhead"><h2>'+title+' <small>'+esc(source)+'</small></h2></div><div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+items.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
}
function itemCatalog(){
 return '<section><div class="dirhead"><h2>Items <small>SmartQuote</small></h2><button id="loadItems">Browse items</button><a class="link" href="item-catalog.html">Open Item Catalog →</a></div><div id="itemPreview" aria-live="polite"></div></section>';
}
async function browseItems(){
 const preview=$('itemPreview'),button=$('loadItems');
 button.disabled=true;
 preview.textContent='Loading item catalog…';
 try{
  const repo=window.ItemCatalogRepository;
  let result=location.protocol==='file:'?repo.readCache():await repo.load();
  if(!result&&location.protocol==='file:'){
   if(!window.ItemCatalogSeed)await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='js/itemCatalogSeed.js';script.onload=resolve;script.onerror=reject;
    document.head.appendChild(script);
   });
   result={catalog:window.ItemCatalogSeed,source:'sample'};
  }
  if(!result)throw new Error('No cached catalog');
  const items=result.catalog.item_variants.filter(item=>item.status==='Active');
  const origin=result.source==='remote'?'SmartQuote catalog':result.source==='sample'?'Offline sample · 20 Jul 2026':'Cached catalog';
  preview.innerHTML='<input type="search" aria-label="Filter items" placeholder="Find an item or variant code"><div class="item-results"></div>';
  const input=preview.querySelector('input');
  const filter=()=>{
   const hits=items.filter(item=>norm([item.display_name,item.variant_code,item.market_size_label].join(' ')).includes(norm(input.value)));
   const rows=hits.map(item=>[item.display_name,item.variant_code,item.unpacked_weight_lb,item.unpacked_length_in,item.unpacked_width_in,item.unpacked_height_in]);
   preview.querySelector('.item-results').innerHTML=directory('Items ('+hits.length+')',['Item','Code','Weight (lb)','Length (in)','Width (in)','Height (in)'],rows,origin);
  };
  input.oninput=filter; filter();button.hidden=true;input.focus();
 }catch{
  preview.textContent='Item data is unavailable. Open the connected SmartQuote site to load the catalog.';
  button.disabled=false;
 }
}
function smartCatalogs(){
 return [
 [1,'Vehicles',['Vehicle','Capacity (ft³)','Payload (lb)','Fuel','MPG'],vars.vehicleTypes.map(v=>[v.name,v.capacityCuFt,v.maxWeightLb,v.fuelType,v.mpg])],
 [1,'Fuel prices',['Region','Grade','Average (USD/gal)','Surcharge (%)','Total (USD/gal)'],vars.fuelPrices.map(f=>[f.scope||'USA',f.fuelType,f.currentAvg,f.fuelSurchargePct,f.internalFuelPrice])],
 [2,'Warehouses',['Name','ZIP'],(vars.warehouses||[]).map(r=>[r.name,r.zip])],
 [2,'Delivery Zones',['Zone','Warehouse','Distance (mi)'],(vars.deliveryZones||[]).map(r=>[r.name,r.warehouse,r.averageDistanceMiles])],
 [4,'Items',null,'item-catalog.html'],
 [6,'Packaging',['Packaging','Rate (USD/item)'],Object.entries(vars.packagingRates)],
 [6,'Protection Plans',['Plan','Rate (%)','Fixed fee (USD)'],Object.entries(vars.protectionPlans).map(([n,v])=>[n,Number((100*v.rate).toFixed(4)),v.fixedFee])]
 ].filter(([, , , data])=>data.length);
}
function home(){
 const sectionsTable=areas.slice(1).map(area=>{
  const title=sectionName(area);
  const description=({1:'Fleet, fuel, warehouses, zones, ZIP and direct pickup',4:'Item limits, handling, access charges and delivery',8:'Markup, commissions, fees and review thresholds'})[area]||sections[area][2];

  const zion=rows.filter(row=>parent(at(row))===area).length;
  return `<a href="variables.html?block=${routes[area]}">
   <b>${title}</b><span>${description}</span><span>${zion}</span>${icon(11)}
  </a>`;
 }).join('');
 const directories=[5,4,0,1,2,3].map(i=>
  `<button data-ref="${i}">${refNames[i]}<span>${refs[i].data.length.toLocaleString('en-US')}</span>${icon(11)}</button>`
 ).join('');
 return `<div><section class="key-rates">
  <div class="dirhead"><h2>Key business parameters</h2><span>Zion snapshot · 21 Dec 2026 · Read only</span></div>
  <div class="key-line key-label"><span>Parameter</span><span>Value</span><span>Unit</span><span>Applied to</span><span>Section</span></div>
  ${highlights.map(byId).map(r=>`<button class="key-line" data-id="${r.id}" aria-haspopup="dialog"><b>${displayName(r)}</b><em>${valueFor(r)}</em><span>${r.unit}</span><span>${basis[r.id]}</span><span>${sectionName(at(r))}</span>${icon(11)}</button>`).join('')}
  <p class="snapshot-note">Stage markup is an approved target. Open the parameter to compare it with the snapshot.</p>
 </section><section class="hub">
  <div class="dirhead"><h2>Settings by section</h2><span>Read only</span></div>
  <div class="hub-labels"><span>Section</span><span>Includes</span><span>Parameters</span></div>
  ${sectionsTable}
  <div class="totals"><span>Parameters</span><span></span><b>${rows.length}</b></div>
 </section></div>
 <section class="quick">
  <div class="dirhead"><h2>References</h2><span>Records</span></div>
  <h3>Zion · 21 Dec 2026</h3>${directories}
  <h3>SmartQuote</h3>
  <a href="variables.html?block=items&view=2">Items${icon(11)}</a>
  <a href="variables.html?block=packaging&view=2#packaging">Packaging${icon(11)}</a>
  <a href="variables.html?block=packaging&view=2#protection-plans">Protection Plans${icon(11)}</a>
 </section>`;
}

const queryText=()=>norm($('q').value);
function score(r,q){
 if(/^#?\d+$/.test(q))return r.id===+q.replace('#','')?1:0;
 const name=norm(displayName(r)),key=norm(r.key);
 if(name===q||key===q||norm(r.name)===q)return 1;
 if(name.includes(q)||norm(r.name).includes(q))return 2;
 const words=q.split(/\s+/);
 if(terms[r.id]&&words.every(word=>norm(r.name+' '+terms[r.id]).split(/\s+/).some(token=>token.startsWith(word))))return 3;
 if(key.includes(q)||norm([r.id===19?'35%':r.val,r.unit,basis[r.id],description(r)].join(' ')).includes(q))return 4;
 return 0;
}
function found(){
 if(scope.value==='sq')return [];
 const q=queryText();
 return q?rows.filter(r=>score(r,q)).sort((a,b)=>score(a,q)-score(b,q)||rank(a.id)-rank(b.id)):
 rows.filter(r=>!areaIndex||parent(at(r))===areaIndex).sort((a,b)=>rank(a.id)-rank(b.id));
}
const refNames=['Warehouses','Delivery Zones','Delivery Subzones','ZIP Coverage','Fuel Prices','Vehicles'];
const refArea=i=>i<4?2:1;
const fieldList=i=>window.engineFields[refs[i].name];
function showFields(i){
 $('path').textContent='Zion / '+sectionName(refArea(i));
 $('card').innerHTML='<h2 id="title">'+refs[i].name+' fields</h2><p class="muted">Source labels and controls observed for the Supervisor role. This preview is read only.</p>'+
 fieldList(i).map(([label,name,unit,note,access])=>'<div class="mapping"><b>'+esc(name)+' · '+esc(unit)+'</b><p>'+esc(note)+'</p><span class="muted">'+esc(label)+' · '+esc(access)+'</span></div>').join('');
 panel.showModal();panel.scrollTop=0;
}
function directoryMatch(i,q){
 return norm(refNames[i]).includes(q)||fieldList(i).some(fields=>norm(fields.slice(0,2).join(' ')).includes(q));
}
function refMatches(i){
 const q=queryText(),t=refs[i];
 if(!q||directoryMatch(i,q))return t.data;
 if(/^#\d+$/.test(q)||(/^\d+$/.test(q)&&q.length<3))return [];
 return t.data.filter(r=>norm((i===3?r.slice(1):r).join(' ')).includes(q));
}
function preview(i,data){
 const t=refs[i],compact=areaIndex===0&&!queryText();
 let html='<section><div class="dirhead">'+icon(sections[refArea(i)][1])+'<h2>'+refNames[i]+'</h2><span class="count">'+data.length.toLocaleString('en-US')+'</span><button data-fields="'+i+'">'+fieldList(i).length+' fields</button><button data-ref="'+i+'" data-match="1">Open directory →</button></div>';
 if(!compact){
 html+='<div class="scroll"><table><thead><tr>'+t.cols.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>';
 for(const r of data.slice(0,i===5?5:3))html+='<tr data-preview="'+i+'" data-pos="'+t.data.indexOf(r)+'">'+t.view(r).map((v,j)=>'<td>'+(j?v:'<button>'+v+'</button>')+'</td>').join('')+'</tr>';
 html+='</tbody></table></div>';
 if(i===5)html+=simulator();
 }else html+='<p style="margin:0 17px 13px" class="muted">'+t.intro+'</p>';
 return html+'</section>';
}
let chosenVehicle='Penske 26 ft',region='USA',miles=100;
function simulator(){
 const opts=(a,v)=>a.map(s=>'<option '+(v===s?'selected':'')+'>'+s+'</option>').join('');
 return '<div class="sim"><label>Vehicle<select id="truck">'+opts(db.Vehicles.map(v=>v[0]),chosenVehicle)+'</select></label><label>Fuel region<select id="region">'+opts(['USA','NJ','CA'],region)+'</select></label><label>Distance · mi<input id="miles" min="0" type="number" value="'+miles+'"></label><output id="fuelEstimate"></output></div>'
}
function updateTrip(){
 if(!$('truck'))return;
 const update=()=>{
  chosenVehicle=$('truck').value;region=$('region').value;miles=$('miles').value;
  const v=db.Vehicles.find(r=>r[0]===chosenVehicle);
  const price=Number(money(fuel.find(r=>r[0]===region&&r[1]===v[9])[8]).slice(1));
  $('fuelEstimate').innerHTML=miles===''||+miles<0?'Enter a valid distance':usd(price*miles/v[8])+' fuel only<small>'+v[9]+' · $'+price+'/gal ÷ '+v[8]+' MPG × '+miles+' mi</small>';
 };
 for(const id of ['truck','region','miles'])$(id).oninput=update;
 update()
}
function render(){
 const q=queryText(),all=!areaIndex&&!q;
 const a=found(),sq=scope.value==='sq',zion=!sq;
 const inSection=i=>all||parent(i)===areaIndex;
 const runtimeScore=r=>norm(r.name)===q||norm(r.id)===q||norm(r.key||'')===q?1:
  norm(r.name).includes(q)?2:r.peer&&score(r.peer,q)?3:norm([r.id,r.key,r.note].join(' ')).includes(q)?4:0;
 const list=sq?runtime.filter(r=>q?runtimeScore(r):inSection(r.area)):[];
 if(q)list.sort((a,b)=>runtimeScore(a)-runtimeScore(b));
 const dirs=zion?sections[0][3].filter(i=>q||inSection(refArea(i))).map(i=>[i,refMatches(i)]).filter(([,r])=>r.length):[];
 const catalogs=smartCatalogs().filter(([i])=>sq||(!q&&(i===4||i===6))).filter(([i,n,,data])=>q?norm(n).includes(q)||(!/^#?\d+$/.test(q)&&Array.isArray(data)&&data.some(r=>norm(r.join(' ')).includes(q))):inSection(i));
 const curve=sq&&list.some(r=>r.key==='loadingFormulaA'||r.key==='loadingVolumeThresholdCuFt');
 const can=[false,!!(a.length+list.length),!!(dirs.length+catalogs.length),a.some(r=>cases[r.g])||curve];
 const landing=all&&zion&&!params.has('view');
 if(q||landing)mode=0;
 else if(!can[mode])mode=Math.max(1,can.indexOf(true));
 $('heading').textContent=q?'Search results':sectionName(areaIndex);
 const opts=['','Parameters','References','Calculations'];
 $('modes').hidden=!mode;
 $('modes').innerHTML=opts.map((n,i)=>can[i]?'<button data-mode="'+i+'" aria-pressed="'+(i===mode)+'">'+n+'</button>':'').join('');
 const count=(n,label)=>n?n+' '+label+(n===1?'':'s'):'';
 const directoryNames=new Set([...dirs.map(([i])=>refs[i].name),...catalogs.map(([,name])=>name==='Fuel prices'?'Fuel':name)]);
 const counts=[count(list.length,'SmartQuote variable'),count(a.length,'Zion parameter'),count(directoryNames.size,'reference')].filter(Boolean);

 $('summary').innerHTML=landing?'':'<span>'+counts.join(' · ')+'</span>'+(q?'<button id="cancelSearch" class="link">Clear search</button>':'<span class="hint">Read only</span>');
 $('heading').parentElement.hidden=landing;
 $('home').innerHTML=landing?home():'';
 const showRefs=mode===2||!!q;
 const choices=[...directoryNames];
 const currentRef=choices.find(n=>slug(n)===selectedRef)||choices[0];
 const tabs=mode===2&&choices.length>1?'<div class="ref-tabs broker-segments" role="group" aria-label="Reference table">'+choices.map(n=>'<button data-directory="'+slug(n)+'" aria-pressed="'+(n===currentRef)+'">'+n+'</button>').join('')+'</div>':'';
 $('refTabs').innerHTML=tabs;
 const visibleDirs=showRefs?dirs.filter(([i])=>q||refs[i].name===currentRef):[];
 $('directories').innerHTML=visibleDirs.length?'<h3>Zion directories · 21 Dec 2026</h3>'+visibleDirs.map(([i,data])=>preview(i,data)).join(''):'';
 updateTrip();
 let active='';
 if(showRefs)for(const [,name,cols,data] of catalogs){
  if(!q&&(name==='Fuel prices'?'Fuel':name)!==currentRef)continue;
  active+=cols?directory(name,cols,q&&!norm(name).includes(q)?data.filter(r=>norm(r.join(' ')).includes(q)):data):itemCatalog();
 }
 if(curve&&mode===3)active+=helpers.renderPickupTimeCurveMatrix(vars);
 if(!landing&&mode<2)active+=runtimeTable(list);
 const tools={1:[['references.html#vehiclesReferenceRoot','Vehicle editor'],['coverage-zips.html','SmartQuote ZIP coverage'],['references.html','Route distances']],3:[['formulas.html','Formula library']],8:[['pricing-rules.html','Pricing rules']]};
 const links=areaIndex===1?(mode===2?tools[1].filter((_,i)=>currentRef==='Vehicles'?i===0:currentRef==='ZIP'?i===1:['Delivery Zones','Delivery Subzones'].includes(currentRef)&&i===2):[]):tools[areaIndex];
 const shortLinks=!q&&sq&&links?.length&&mode!==1?'<div class="source-tools">'+links.map(([href,label])=>'<a href="'+href+'">'+label+' →</a>').join('')+'</div>':'';
 $('summary').insertAdjacentHTML('beforeend',shortLinks);
 $('runtime').innerHTML=active;
 let html='';
 if(!landing&&a.length&&mode!==2)html+='<h3>Zion snapshot · 21 Dec 2026</h3>';
 if(q&&zion){
  const relatedCatalogs=smartCatalogs().filter(([i,n])=>(i===4||i===6)&&norm(n).includes(q));
  if(a.length)html+='<section>'+labelRow+a.map(r=>parameterRow(r,true)).join('')+'</section>';
  const matches=areas.slice(1).filter(i=>rows.some(r=>parent(at(r))===i&&norm([sectionName(i),sections[at(r)][0],category(r),groups[r.g]].join(' ')).includes(q)));
  if(relatedCatalogs.length)html+='<div class="links">SmartQuote directories '+relatedCatalogs.map(([i,n])=>'<a href="variables.html?block='+routes[i]+'&view=2#'+slug(n)+'">'+n+'</a>').join('')+'</div>';
  if(matches.length)html+='<div class="links">Related sections '+matches.map(i=>'<a href="variables.html?block='+routes[i]+'">'+sectionName(i)+'</a>').join('')+'</div>';
 }
  if(!q&&!landing&&mode!==2)for(const code of [...new Set(a.map(r=>at(r)*100+r.g))].sort((x,y)=>groupOrder.indexOf(x)-groupOrder.indexOf(y))){
 const g=code%100,items=a.filter(r=>at(r)*100+r.g===code),hide=closed.has(code),owner=at(items[0]);
 const title=(q||!areaIndex?sections[owner][0]+' / ':'')+(g===4?({1:'Vehicle defaults',2:'Direct pickup',5:'Exclusive delivery'})[owner]:g===7?'Markup & commissions':names[g]);
 html+='<section><button class="group" data-group="'+code+'" aria-expanded="'+!hide+'">'+icon(g)+title+'<span class="count">'+items.length+'</span>'+icon(hide?13:12,'right')+'</button>';
 if(!hide&&mode===3&&cases[g])html+=matrix(g,owner);
 if(!hide&&mode!==3){
 html+='<div class="block">'+labelRow;
 for(const s of new Set(items.map(category))){
 html+='<h3>'+s+'</h3>';
 for(const r of items.filter(r=>category(r)===s))html+=parameterRow(r);
 }
 html+='</div>';
 }
 html+='</section>';
 }

 $('list').innerHTML=html||($('directories').innerHTML||active||landing?'':'<div class="empty">No matches in this source. Try another source, a name, ZIP or variable ID.</div>');
}
function reset(){closed.clear();render();window.scrollTo(0,0)}
scope.onchange=reset;
let previousMode=mode;
$('q').oninput=()=>{
 if(mode)previousMode=mode;
 mode=queryText()?0:previousMode;
 reset();
};
$('back').onclick=()=>{
 const previous=trail.pop();
 if(previous){
  openRef(previous.i,previous.search,previous.scope,false);
  $('extra').value=previous.extra;filterRef();page=previous.page;tablePage();
 }else{
  current=-1;$('refs').hidden=true;$('coeff').hidden=false;
 }
 $('back').textContent=trail.length?'← Back to '+refs[trail.at(-1).i].name:'← Back to settings';
 window.scrollTo(0,previous?.scroll??settingsScroll);
};
root.addEventListener('click',e=>{
 const tr=e.target.closest('[data-preview]');if(tr){const prev=current;current=+tr.dataset.preview;refCard(refs[current].data[+tr.dataset.pos]);current=prev;return}
 const b=e.target.closest('button');if(!b)return;
 const {id,group}=b.dataset;
 if(b.id==='loadItems')browseItems();
 if(b.dataset.runtime)showRuntime(runtime.find(r=>r.id===b.dataset.runtime));
 if(b.dataset.fields!==undefined)showFields(+b.dataset.fields);
 if(b.dataset.mode!==undefined||b.dataset.directory){
  if(b.dataset.directory)selectedRef=b.dataset.directory;
  else mode=+b.dataset.mode;
  reset();
 }
 if(b.id==='cancelSearch'){$('q').value='';$('q').oninput()}
 if(group){if(closed.has(+group))closed.delete(+group);else closed.add(+group);render()}
 if(id)show(+id);
});
const panel=$('panel');
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.clientX<panel.getBoundingClientRect().left)panel.close()};
const models=[
 [[7,8,25,27],'SmartQuote AS-IS · Loading time','Below 80 ft³: 205.57 × V / (144.87 + V). From 80 ft³: 73.13 + 0.5 × (V − 80). Minimum: 40 min.',[['Volume, ft³',120]],v=>minutes(billable(v))],
 [[10,34],'Pay per minute','Hourly rate ÷ 60.',[['Rate, $/h',28.66]],h=>'$'+(h/60).toFixed(2)+'/min'],
 [[11],'Pickup travel pay','Hourly rate ÷ average speed. The speed is illustrative.',[['Rate, $/h',28.66],['Speed, mi/h',45]],(h,v)=>'$'+(h/v).toFixed(2)+'/mi'],
 [[20],'Interstate driver cost','Daily expenses ÷ (average speed × driving hours). All three inputs are illustrative.',[['Cost, $/day',285],['Speed, mi/h',50],['Driving, h/day',10]],(d,v,h)=>'$'+(d/(v*h)).toFixed(2)+'/mi']
];
function show(id){
 const r=byId(id),model=models.find(m=>m[0].includes(id));
 const related=([ [24,12,13,54,55,53,5,19],[34,10,11,20,35],[9,28,7,25,8,27,21,6,40],[40,41,7],[36,3,2,45,44,51],[4,46],[47,37,1],[5,52,24] ].find(a=>a.includes(id))||rows.filter(t=>t.sub===r.sub).map(t=>t.id)).filter(i=>i!==id);
 $('path').textContent=sectionName(at(r))+' / '+category(r);
 $('card').innerHTML='<h2 id="title">'+displayName(r)+'</h2><div class="value">'+(id===19?'35% · approved target':r.val)+'</div><p><b>Applied to</b> · '+basis[id]+'</p><p>'+description(r)+'</p>'+
 (id===19?'<div class="calc"><b>Example · Before fees</b><p>$1,000 cost + $350 markup = $1,350 price</p><p>Gross margin before fees = $350 ÷ $1,350 = 25.93%</p><p>Snapshot · 30% on 21 Dec 2026</p></div>':'')+
 (r.check?'<p class="muted"><b>Review note</b> · '+r.check+'</p>':'')+
 (model?'<div class="calc"><b>Example · '+model[1]+'</b><p>'+model[2]+'</p>'+model[3].map(([name,x])=>'<label>'+name+'<input type="number" min="0" step="any" value="'+x+'"></label>').join('')+'<output></output><p class="muted">Illustrative calculation only. The Zion formula is unconfirmed. Changes apply only to this example.</p></div>':'')+
 usage(r)+
 (id===1?'<p>'+r.raw+'</p>':'')+
 (related.length?'<b>Related parameters</b><div class="links">'+related.map(i=>'<button data-id="'+i+'">'+byId(i).name+' · '+(i===19?'35% target':byId(i).val)+'</button>').join('')+'</div>':'')+
 '<details open><summary>Zion data</summary><dl><dt>ID</dt><dd>'+id+'</dd><dt>Key</dt><dd><code>'+r.key+'</code></dd><dt>Value</dt><dd>'+r.raw+'</dd><dt>Source</dt><dd>Coefficients · 21.12.2026</dd></dl></details><p class="muted">Draft comments have not been checked against the original spreadsheet.</p>';
 if(model){
 const inputs=[...panel.querySelectorAll('input')];
 function update(){
 const v=inputs.map(i=>i.valueAsNumber);
 panel.querySelector('output').textContent=v.some((x,i)=>!Number.isFinite(x)||x<0||(i>0&&!x))||(id===20&&v[2]>24)?'Check your inputs':model[4](...v);
 }inputs.forEach(i=>i.oninput=update);update()
 }
 const target={1:4,47:5,37:5,20:5}[id];
 if(target!==undefined)$('card').insertAdjacentHTML('beforeend','<div class="links"><button data-ref="'+target+'">Open '+refs[target].name+' →</button></div>');
 if(!panel.open)panel.showModal();panel.scrollTop=0;$('close').focus()
}

// Offline snapshot. All rates and coverage statuses are displayed as supplied by Zion.
const db=window.engineSnapshot;
const money=s=>s.replace('$ ','$'),status=s=>'<span class="flag '+s.toLowerCase()+'">'+s+'</span>';
const sorted=(data,i)=>data.sort((a,b)=>a[i].localeCompare(b[i],'en'));
const zones=sorted(sorted(db.DeliveryZones,0),2),subs=db.DeliverySubzones.sort((a,b)=>a[2].localeCompare(b[2])||b[1].localeCompare(a[1])||a[0].localeCompare(b[0]));
const fees=new Map(subs.map(r=>[r[0],money(r[3])]));
const zipOnly=r=>['9132203','99998'].includes(r[1]);
const fuel=['USA','CA','NJ'].flatMap(area=>sorted(db[area==='USA'?'Fuel':area],0).map(r=>[area,...r]));
const refs=[
 {name:'Warehouses',data:sorted(db.Warehouses,0),intro:'Each warehouse connects a delivery zone to a fuel pricing region. ZIP codes retain leading zeros.',
 cols:['Warehouse','Address ZIP','Fuel area','Address'],view:r=>[r[0],r[2],r[3],r[1]],scope:3,label:'All regions',hint:'Addresses as listed in Zion'},
 {name:'Delivery Zones',data:zones,intro:'Zones are grouped by warehouse. Distance within the zone is measured in miles. The default zone shows 0 mi.',
 cols:['Zone','Warehouse','Distance within','Subzones','ZIP count'],view:r=>[r[0],r[2],r[1].replace('mi.','mi'),subs.filter(s=>s[2]===r[0]).length,db.zips.filter(z=>z[5]===r[0]).length],scope:2,label:'All warehouses',hint:'ZIP counts include all coverage statuses'},
 {name:'Delivery Subzones',data:subs,intro:'Each zone lists its default subzone first. The flat fee applies per vehicle and is shown separately from the ZIP surcharge.',
 cols:['Subzone','Zone','Default','Vehicle flat fee','Comment'],view:r=>[r[0],r[2],r[1],money(r[3])+'/vehicle',r[4]||'—'],scope:2,label:'All zones',filters:{'With a fee':r=>money(r[3])!=='$0','Default only':r=>r[1]==='Yes'},hint:'Comments from Zion'},
 {name:'ZIP',data:sorted(db.zips,1),intro:'Covered ZIP codes are served, Review requires a manual check and Excluded is outside coverage. ZIP and vehicle charges are shown separately.',
 cols:['ZIP','City, State','Coverage','Branch','Zone','Subzone','ZIP surcharge','Vehicle fee'],view:r=>[r[1],r[4]+', '+r[3],status(r[8]),r[2],r[5],r[6].replace(' - Default Subzone',' · Default'),r[7],fees.get(r[6])+'/vehicle'],scope:5,label:'All zones',filters:{Covered:r=>r[8]==='Covered',Review:r=>r[8]==='Review',Excluded:r=>r[8]==='Excluded','With ZIP surcharge':r=>r[7]!=='$0.00','Zion only':zipOnly},hint:'Zion coverage snapshot · 21 Dec 2026',placeholder:'ZIP, city, state, warehouse or subzone'},
 {name:'Fuel',data:fuel,intro:'Prices are per US gallon. The surcharge applies to the regional average. Select a fuel to see past prices and the calculation.',
 cols:['Fuel','Region','Current avg.','Fuel surcharge','Total price'],view:r=>[r[1],r[0],money(r[2])+'/gal',r[7]+'%',money(r[8])+'/gal'],scope:0,label:'All regions',hint:'Updated Dec 21, 2026, 11:00 PM'},
 {name:'Vehicles',data:db.Vehicles.sort((a,b)=>a[3]-b[3]||a[0].localeCompare(b[0])),intro:'Vehicles are sorted by usable volume. Compare cargo capacity, payload and loaded fuel economy.',
 cols:['Vehicle','Official volume','Effective','Usable volume','Payload','Fuel','Loaded MPG'],view:r=>[r[0],r[1]+' ft³',r[2],r[3]+' ft³',r[10]+' lb',r[9],r[8]+' mi/gal'],scope:9,label:'All fuel types',hint:'Default interstate vehicle · Penske 26 ft'}
];
let current=-1,page=0,visible=[],size=50;
const options=(a,title)=>'<option value="">'+title+'</option>'+a.map(v=>'<option>'+v+'</option>').join('');
const trail=[];
let settingsScroll=0;
function openRef(i,search='',scope='',remember=true){
 if(current<0)settingsScroll=window.scrollY;
 else if(remember)trail.push({i:current,search:$('query').value,scope:$('scope').value,extra:$('extra').value,page,scroll:window.scrollY});
 $('back').textContent=trail.length?'← Back to '+refs[trail.at(-1).i].name:'← Back to settings';
 if(panel.open)panel.close();current=i;
 const t=refs[i];$('coeff').hidden=true;$('refs').hidden=false;

 $('refTitle').textContent=t.name;$('intro').textContent=t.intro;
 $('query').placeholder=t.placeholder||'Search · '+t.name;$('query').value=search;
 $('scope').innerHTML=options([...new Set(t.data.map(r=>r[t.scope]))].sort(),t.label);$('scope').value=scope;
 $('extra').hidden=!t.filters;$('extra').innerHTML=options(Object.keys(t.filters||{}),'All records');
 $('info').textContent=t.hint;$('cols').innerHTML='<tr>'+t.cols.map(c=>'<th>'+c+'</th>').join('')+'<th></th></tr>';
 filterRef();window.scrollTo(0,0);
}
function filterRef(){
 const t=refs[current],q=norm($('query').value),scope=$('scope').value,f=$('extra').value;
 visible=t.data.filter(r=>(!scope||r[t.scope]===scope)&&(!f||t.filters[f](r))&&(!q||norm((current===3?r.slice(1):r).join(' ')).includes(q)));
 page=0;tablePage();
 $('refCheck').innerHTML=visible.length&&current>=4?referenceCheck(visible[0]):'';
}
function referenceCheck(r){
 const isFuel=current===4;
 const unit=isFuel?'$/gal':'ft³';
 const base=isFuel?Number(money(r[2]).slice(1)):Number(r[1]);
 const factor=isFuel?1+Number(r[7])/100:parseFloat(r[2])/100;
 const label=isFuel?r[0]+' · '+r[1]:r[0];
 const result=isFuel?money(r[8])+'/gal':r[3]+' ft³';
 const formula=isFuel?'Regional average × (1 + surcharge)':'Official volume × effective share';
 const example=isFuel?money(r[2])+' × (1 + '+r[7]+'%)':r[1]+' ft³ × '+r[2];
 const calculated=isFuel?'$'+(base*factor).toFixed(5)+'/gal':Number((base*factor).toFixed(2))+' '+unit;
 return '<details open class="matrix"><summary>'+label+'<small>First matching record</small></summary>'+
 '<div class="mrow mhead"><div>Calculation</div><div>Rule</div><div>Example</div><div>Result</div></div>'+
 '<div class="mrow"><div><strong>'+(isFuel?'Total fuel price':'Usable volume')+'</strong></div><div>'+formula+'</div><div>'+example+'</div><div><b>'+calculated+'</b></div></div>'+
 '<p>Zion shows '+result+'. Display precision may differ. Select any row to check its details.</p></details>';
}
function tablePage(){
 const t=refs[current],start=page*size;
 $('total').textContent='Showing '+visible.length+' of '+t.data.length;
 $('records').innerHTML=visible.slice(start,start+size).map((r,i)=>'<tr data-rec="'+(start+i)+'">'+t.view(r).map((v,j)=>'<td>'+(j?v:'<button aria-haspopup="dialog">'+v+'</button>')+'</td>').join('')+'<td>'+icon(11)+'</td></tr>').join('')||'<tr><td colspan="10">No matches. Change your filters or clear the search.</td></tr>';
 $('pages').hidden=visible.length<=size;
 $('pages').innerHTML=visible.length<=size?'':'<button class="btn" data-page="-1" '+(!page?'disabled':'')+'>Previous</button>'+(start+1)+'–'+Math.min(start+size,visible.length)+' / '+visible.length+'<button class="btn" data-page="1" '+(start+size>=visible.length?'disabled':'')+'>Next</button>';
 $('pages').style.display=visible.length<=size?'none':'flex';$('refs').querySelector('.scroll').scrollLeft=0;
}
$('query').oninput=filterRef;$('scope').onchange=filterRef;$('extra').onchange=filterRef;$('clear').onclick=()=>openRef(current,'','',false);
function refCard(r){
 const t=refs[current],values=t.view(r),pairs=t.cols.map((c,i)=>[c,values[i]]),links=[];
 let comment=t.intro,tip='';
 const link=(label,i,search='',scope='')=>links.push('<button data-ref="'+i+'" data-search="'+search+'" data-scope="'+scope+'">'+label+'</button>');
 switch(current){
 case 0:link('Warehouse zones',1,'',r[0]);link('Fuel · '+r[3],4,'',r[3]);break;
 case 1:link('Warehouse '+r[2],0,r[2]);link('Subzones',2,'',r[0]);link('ZIP codes in zone',3,'',r[0]);break;
 case 2:link('Zone '+r[2],1,r[2]);link('ZIP codes in subzone',3,r[0],r[2]);if(r[3]!=='$ 0'&&!r[4])tip='Zion lists no reason for this fee.';break;
 case 3:pairs.push(['ID Zion',r[0]],['ZIP surcharge unit','USD']);
 if(zipOnly(r))tip='Additional Zion record. '+(r[1].length!==5?'This ZIP code does not contain five digits.':'No warehouse assigned.');
 else if(r[7]!=='$0.00')tip='The subzone fee and ZIP surcharge may cover the same service. Confirm whether both apply.';
 if(r[2]!=='—')link('Warehouse '+r[2],0,r[2]);link('Subzone',2,r[6]);link('Zone',1,r[5]);break;
 case 4:pairs.push(['Updated','21 Dec 2026, 11:00 PM']);['Yesterday','One week ago','One month ago','One year ago'].forEach((v,i)=>pairs.push([v,money(r[i+3])+'/gal']));
 comment=money(r[2])+'/gal × (1 + '+r[7]+'%) ≈ $'+(Number(money(r[2]).slice(1))*(1+r[7]/100)).toFixed(5)+'/gal. Zion may show a slightly different total due to rounding.';
 if(db.Vehicles.some(v=>v[9]===r[1]))link('Vehicles · '+r[1],5,'',r[1]);break;
 case 5:pairs.push(['New price',money(r[4])],['Sales tax',r[5]+'%'],['Total price',money(r[6])],['Miles last',r[7]+' mi'],['Default interstate vehicle (#47)',byId(47).val]);
 comment='Usable volume: '+r[1]+' ft³ × '+r[2]+' = '+Number((r[1]*parseFloat(r[2])/100).toFixed(2))+' ft³. Zion displays '+r[3]+' ft³.';
 tip='The total price comes from Vehicles. Confirm which costs it includes.';link('Prices · '+r[9],4,r[9]);break;
 }
 $('path').textContent=sectionName(refArea(current))+' / '+t.name;
 $('card').innerHTML='<h2 id="title">'+values[0]+(current===4?' · '+r[0]:'')+'</h2><p>'+comment+'</p><dl class="refdl">'+pairs.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'+(tip?'<div class="notice">'+tip+'</div>':'')+'<div class="links">'+links.join('')+'</div><p class="muted">Zion · '+t.name+' · 21.12.2026</p>';
 panel.showModal();panel.scrollTop=0;
}
root.addEventListener('click',e=>{
 const a=e.target.closest('[data-expand],[data-ref],[data-page],[data-rec]');if(!a)return;
 const d=a.dataset;
 if(d.ref!==undefined)openRef(+d.ref,d.match&&!directoryMatch(+d.ref,queryText())?queryText():d.search,d.scope);
 if(d.page){page+=Number(d.page);tablePage();window.scrollTo(0,0)}
 if(d.rec!==undefined)refCard(visible[d.rec]);
});


// Each row lists its source IDs, calculation, substituted inputs and result.
// Pricing examples are local to this preview and never write to the snapshot.
const rate=id=>Number(byId(id).raw);
const usd=x=>'$'+x.toFixed(2),minutes=x=>x.toFixed(2)+' min';
const pickup=v=>v<rate(7)?rate(8)*v/(rate(27)+v):rate(25)+0.5*(v-rate(7));
const billable=v=>Math.max(rate(9),pickup(v));
const penske=db.Vehicles.find(r=>r[0]===byId(47).val);
const diesel=Number(money(db.Fuel.find(r=>r[0]===penske[9])[7]).slice(1));
const cases={
1:{
 title:'Weight, size and handling',note:'Check one-person limits separately from handling categories. Threshold inclusivity and the adjustment base are illustrative. A handling category does not override the weight limit.',
 fields:[['Weight · lb',120],['Sum of sides · ft',12],['Volume · ft³',40]],
 run:(w,s,v)=>[
 ['Weight band',[36,3,2],'Compare with 40, 100 and 200 lb',w+' lb',w>=rate(2)?'At rejection limit or above':w>rate(3)?'Above one-person limit':w>rate(36)?'Above baseline':'Within baseline'],
 ['One mover',[3,4],'Weight ≤ 100 lb and sides ≤ 11 ft',w+' lb · '+s+' ft',w<=rate(3)&&s<=rate(4)?'Within limits':'Outside limits'],
 ['Handling class',[45,44,51],'Heavy ≥ 100 · Extra Heavy 300–500 lb',w+' lb',w>rate(51)?'Above range':w>=rate(44)?'Extra Heavy':w>=rate(45)?'Heavy':'Standard'],
 ['Bulky item',[46],'Length + width + height > 11 ft',s+' ft',s>rate(46)?'Bulky':'Within limit'],
 ...[48,49,50].map(i=>[byId(i).name,[i],'Volume × (1 + adjustment)',v+' × '+(1+rate(i)).toFixed(2),(v*(1+rate(i))).toFixed(2)+' ft³'])
 ]},
2:{
 title:'Pickup time curve',note:'SmartQuote AS-IS reference. V is volume in ft³. The 40 min minimum affects billed labor. The 0.5 min/ft³ pickup increment is separate from the unloading rate. Weight and volume are alternative bases.',
 fields:[['Volume · ft³',100],['Weight · lb',250]],
 run:(v,w)=>[
 ...[20,35,60,80,120,v].map((x,i)=>[['Below minimum','35 ft³ anchor','Smooth curve','Transition','Linear increase','Your pickup'][i],x<rate(7)?[8,27,7,9]:[7,25,9],x<rate(7)?'205.57 × V ÷ (144.87 + V)':'73.13 + 0.5 × (V − 80)',x+' ft³ → '+minutes(pickup(x)),minutes(billable(x))+' billed']),
 ['Unloading',[21,28],'Greater of 30 min or V × 0.5',v+' × 0.5',minutes(Math.max(rate(28),v*rate(21)))+' billed'],
 ['Handling by weight',[6],'Weight × time per lb',w+' × 0.2',minutes(w*rate(6))],
 ['Warehouse',[14,15],'Volume × 0.28 or weight × 0.1',v+' ft³ or '+w+' lb',minutes(v*rate(14))+' or '+minutes(w*rate(15))],
 ['Truck loading',[16,17],'Volume × 0.6 or weight × 0.1125',v+' ft³ or '+w+' lb',minutes(v*rate(16))+' or '+minutes(w*rate(17))]
 ]},
3:{
 title:'From wages to unit costs',note:'The hourly wage comes from Zion. Speeds, hours and daily costs are sample inputs. Compare the results with the stored rates below before rounding.',
 fields:[['Pickup · mi/h',45,1],['Interstate · mi/h',50,1],['Driving · h/day',10,1,24],['Driver · $/day',285]],
 run:(p,s,h,d)=>[
 ['Mover per minute',[34,10],'Hourly wage ÷ 60',usd(rate(34))+' ÷ 60','$'+(rate(34)/60).toFixed(5)+'/min'],
 ['Pickup travel',[34,11],'Hourly wage ÷ speed',usd(rate(34))+' ÷ '+p,'$'+(rate(34)/p).toFixed(5)+'/mi'],
 ['Daily distance',[20],'Average speed × driving hours',s+' × '+h,(s*h).toFixed(1)+' mi/day'],
 ['Interstate driver',[20],'Daily cost ÷ daily distance',usd(d)+' ÷ '+(s*h).toFixed(1),'$'+(d/(s*h)).toFixed(5)+'/mi'],
 ['Special labor',[35],'Workers × hours × hourly rate','2 × 3 × '+usd(rate(35)),usd(6*rate(35))]
 ]},
4:{
 title:'Capacity, fuel and route options',note:'Penske 26 ft · USA Diesel. Fuel cost excludes labor and maintenance. Fallback utilization is a separate planning assumption. Direct pickup and exclusive delivery are independent examples.',
 fields:[['Trip · mi',100],['Shipment · ft³',300],['Eligible base · $',200]],
 run:(m,v,b)=>[
 ['Usable volume',[47],'Official volume × effective share',penske[1]+' × '+penske[2],(penske[1]*parseFloat(penske[2])/100).toFixed(1)+' ft³'],
 ['Planned volume',[37,47],'Displayed capacity × fallback share',penske[3]+' × 75%',(penske[3]*rate(37)).toFixed(1)+' ft³'],
 ['Fuel per mile',[1,47],'Price per gallon ÷ loaded MPG','$'+diesel+' ÷ '+penske[8],'$'+(diesel/penske[8]).toFixed(4)+'/mi'],
 ['Trip fuel',[1,47],'Distance ÷ MPG × price',m+' ÷ '+penske[8]+' × $'+diesel,usd(m/penske[8]*diesel)],
 ['Direct pickup',[40,41],'One dedicated vehicle above 250 ft³',v+' ft³',v===rate(40)?'Boundary unconfirmed':v>rate(40)?usd(rate(41)):'No volume trigger'],
 ['Exclusive delivery',[29],'Eligible base × multiplier',usd(b)+' × 1.35',usd(b*rate(29))]
 ]},
5:{
 title:'Storage, repairs and protection',note:'Compare repair estimates separately. The insurance example assumes one fixed fee per shipment. Confirm the eligible shipping base before quoting.',
 fields:[['Volume · ft³',100],['Weight · lb',400],['Days',3,0,3650,1],['Shipping · $',1000]],
 run:(v,w,d,b)=>[
 ['Packaging',[18],'Shipments × packaging rate','1 × $6.32',usd(rate(18))],
 ['Storage',[26],'Volume × days × daily rate',v+' × '+d+' × $0.03333',usd(v*d*rate(26))],
 ['Repair by volume',[22],'Volume × rate per ft³',v+' × $0.18',usd(v*rate(22))],
 ['Repair by weight',[23],'Weight × rate per lb',w+' × $0.04',usd(w*rate(23))],
 ['Insurance',[52,5],'Shipping × rate + broker fee',usd(b)+' × 1.5% + $15',usd(b*rate(52)/100+rate(5))]
 ]},
6:{
 title:'Access charges by billing unit',note:'Enter billable quantities after exclusions. Carry distance uses whole 50 ft units. The example assumes all selected charges can be combined.',
 fields:[['COI locations',1,0,100,1],['Floors',2,0,100,1],['Narrow locations',1,0,100,1],['50 ft units',3,0,100,1]],
 run:(...qty)=>{
 const ids=[30,31,32,33],cost=ids.map((id,i)=>qty[i]*rate(id));
 return [...ids.map((id,i)=>[byId(id).name,[id],['Locations × COI fee','Floors × floor rate','Locations × access fee','Billable units × carry rate'][i],qty[i]+' × '+usd(rate(id)),usd(cost[i])]),
 ['Access subtotal',ids,'Sum of selected charges',cost.map(usd).join(' + '),usd(cost.reduce((a,b)=>a+b))]]
 }},
7:{
 title:'Pricing and commission bases',note:'Examples use the approved 35% stage markup. The broker example uses the SmartQuote gross-up method on the markup scenario. Management fees are separate examples, not cumulative charges.',
 fields:[['Stage cost · $',200],['Pickup base · $',300],['Delivery base · $',500]],
 run:(c,p,d)=>{
 const m=0.35,b=rate(24)/100,price=c*(1+m);
 return [
 ['Markup scenario',[19],'Cost × (1 + markup)',usd(c)+' × 1.35',usd(price)],

 ['Price with broker fee',[19,24],'Eligible price ÷ (1 − broker rate)',usd(price)+' ÷ 0.96',usd(price/(1-b))],
 ['Broker share',[24],'Gross price − eligible price',usd(price/(1-b))+' − '+usd(price),usd(price/(1-b)-price)],
 ['Dispatch',[12],'Compare flat fee and percentage','1 × $5 or '+usd(c)+' × 5%',usd(rate(12))+' or '+usd(c*rate(12)/100)],
 ['Management fee',[13],'Completed shipments × fee','1 × $15',usd(rate(13))],
 ['Pickup / delivery',[54,55],'Each stage base × its own rate',usd(p)+' / '+usd(d)+' at 3%',usd(p*rate(54)/100)+' / '+usd(d*rate(55)/100)],
 ['Interstate manager',[53],'Trucks × fee per truck','2 × $125',usd(2*rate(53))]]
 }},
8:{
 title:'Deviation and review levels',note:'Example policy only. Deviation = absolute difference ÷ baseline. Confirm the baseline, action above 20% and treatment of exact boundaries.',
 fields:[['Baseline · $',1000,0.01],['Proposed · $',1150]],
 run:(b,p)=>[5,10,15,20,25,Math.abs(p-b)/b*100].map((x,i)=>[i===5?'Your deviation':'Control '+(i+1),[38,39],x<=rate(38)*100?'Up to 10%':x<=rate(39)*100?'Above 10% through 20%':'Above 20%',usd(b)+' → '+usd(i===5?p:b*(1+x/100))+' · '+x.toFixed(2)+'%',x<=rate(38)*100?'Informational':x<=rate(39)*100?'Review required':'Action unconfirmed'])
 },
9:{
 title:'Crate cost build-up',note:'Sample fragile, extra-heavy crate. Default extra labor = 0.5 + 1 person-hours. Includes lining, wrap, 10 ft of tape and reinforcement. Material allowance applies to materials only. Calculations retain full precision until display.',
 fields:[['Panel area · ft²',20],['Batten · ft',12],['Extra labor · h',rate(64)+rate(68)]],
 run:(a,l,h)=>{
 const hours=rate(59)+h,labor=hours*rate(73),frame=l*rate(61)+a*rate(62),screws=a*rate(60)*rate(63),wrap=a*(rate(65)+rate(66))+10*rate(67),reinforce=4*rate(69)+2*rate(70)+8*rate(71);
 const materials=frame+screws+wrap+reinforce,adjusted=materials*(1+rate(72)),cost=(adjusted+labor+rate(56))*(1+rate(57));
 return [
 ['Labor',[59,64,68,73],'(Base + extra hours) × rate','(2 + '+h+') × $35',usd(labor)],
 ['Frame',[61,62],'Batten cost + plywood cost',l+' ft + '+a+' ft²',usd(frame)],
 ['Screws',[60,63],'Area × lb per ft² × price per lb',a+' × 0.03 × $10.98',usd(screws)],
 ['Lining and wrap',[65,66,67],'Area × (EPS + PE rates) + tape',a+' ft² each + 10 ft',usd(wrap)],
 ['Reinforcement',[69,70,71],'Lumber + plywood + screws','4 ft + 2 ft² + 8 screws',usd(reinforce)],
 ['Materials with waste',[72],'Material subtotal × (1 + allowance)',usd(materials)+' × 1.30',usd(adjusted)],
 ['Order cost',[56,57],'(Materials + labor + expenses) × (1 + reserve)','('+usd(adjusted)+' + '+usd(labor)+' + $40) × 1.00',usd(cost)],
 ['Crate price',[58],'Order cost ÷ (1 − gross margin)',usd(cost)+' ÷ 0.70',usd(cost/(1-rate(58)))]]
 }}
};

// Show only relevant checks when the parameter list is filtered.
const scenarios=new Map(),folded=new Set(Object.keys(cases).map(Number));
const headings=['Calculation','Rule','Example','Result'];
function matrixRows(g,owner){
 const c=cases[g],values=scenarios.get(g===4?100*owner+g:g)||c.fields.map(f=>f[1]);
 const ids=new Set(found().filter(r=>at(r)===owner).map(r=>r.id));
 const matches=c.run(...values).filter(row=>row[1].some(i=>ids.has(i)));
 return matches.map(([label,keys,formula,example,value])=>
 '<div class="mrow"><div><strong>'+label+'</strong></div><div>'+formula+'</div><div>'+example+'</div><div><b>'+value+'</b></div></div>').join('');
}
function matrix(g,owner){
 const c=cases[g],values=scenarios.get(g===4?100*owner+g:g)||c.fields.map(f=>f[1]);
 const fields=c.fields.map(([name,x,min=0,max=10000000,step='any'],i)=>'<label'+(g===4&&i!==({1:0,2:1,5:2})[owner]?' hidden':'')+'>'+name+'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+values[i]+'"></label>').join('');
 const body=matrixRows(g,owner),shown=new Set(found().filter(r=>at(r)===owner).map(r=>r.id));
 if(!body)return '';
 return '<details class="matrix" data-owner="'+owner+'" data-matrix="'+g+'" '+(mode!==3&&folded.has(g)?'':'open')+'><summary>'+c.title+'<small>'+(g===2?'SmartQuote reference':'Illustrative example')+'</small></summary><p>'+c.note+'</p>'+
 '<div class="inputs">'+fields+'<button data-reset="'+g+'">Reset example</button></div>'+
 '<div class="mrow mhead">'+headings.map(s=>'<div>'+s+'</div>').join('')+'</div><div class="answers" aria-live="polite">'+body+'</div>'+
 '<div class="deps"><strong>Inputs</strong>'+[...new Set(c.run(...values).flatMap(r=>r[1]))].filter(id=>shown.has(id)).map(id=>'<button data-id="'+id+'" aria-haspopup="dialog">'+byId(id).name+' · '+(id===19?'35% target':byId(id).val)+'</button>').join('')+'</div></details>';
}
$('list').addEventListener('toggle',e=>{
 const g=+e.target.dataset.matrix;
 if(g)e.target.open?folded.delete(g):folded.add(g);
},true);
function refreshExample(box,reset){
 const g=+box.dataset.matrix,inputs=[...box.querySelectorAll('input')],answer=box.querySelector('.answers');
 if(reset)inputs.forEach((input,i)=>input.value=cases[g].fields[i][1]);
 const invalid=inputs.find(i=>!Number.isFinite(i.valueAsNumber)||!i.validity.valid);
 if(invalid){
  answer.textContent='Enter a valid value for '+invalid.parentElement.firstChild.textContent+' ('+invalid.min+' to '+invalid.max+(invalid.step==='1'?', whole numbers only':'')+').';
  return;
 }
 scenarios.set(g===4?100*Number(box.dataset.owner)+g:g,inputs.map(i=>i.valueAsNumber));
 answer.innerHTML=matrixRows(g,+box.dataset.owner);
}
$('list').addEventListener('input',e=>{
 if(e.target.matches('.inputs input'))refreshExample(e.target.closest('.matrix'),false);
});
$('list').addEventListener('click',e=>{
 if(e.target.matches('[data-reset]'))refreshExample(e.target.closest('.matrix'),true);
});
function usage(r){
 const c=cases[r.g];if(!c)return '';
 const examples=c.run(...(scenarios.get(r.g===4?100*at(r)+r.g:r.g)||c.fields.map(f=>f[1]))).filter(line=>line[1].includes(r.id));
 const rules=[...new Set(examples.map(line=>line[2]))];
 return '<details class="usage"><summary>Formula and dependencies</summary><p>'+c.note+'</p>'+rules.map(rule=>{
 const line=examples.find(x=>x[2]===rule);
 return '<p><b>'+rule+'</b><br>'+line[3]+' → '+line[4]+'</p>';
 }).join('')+'<div class="links">'+[...new Set(examples.flatMap(line=>line[1]))].filter(i=>i!==r.id).map(i=>'<button data-id="'+i+'">'+byId(i).name+'</button>').join('')+'</div></details>';
}

render()
};
