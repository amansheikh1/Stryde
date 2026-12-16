/* ═══════════════════════════════════════════════════
   STRYDE — Premium Leather Shoes · script.js
   ═══════════════════════════════════════════════════ */
'use strict';

/* ── UTILITY ──────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const delay = ms => new Promise(r => setTimeout(r, ms));

/* ── PRODUCT DATABASE ────────────────────────────── */
const PRODUCTS = {
  L001: {
    id:'L001', name:'Classic Penny Loafer', category:'Loafers',
    priceOld: 8200, priceNew: 7400, badge:'sale', stars:5, reviews:48,
    color:'Tan Brown', colorSwatches:[{name:'Tan Brown',hex:'#8B6E4E'},{name:'Black',hex:'#1a1a1a'},{name:'Burgundy',hex:'#722F37'}],
    imgs:['https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1777987601447-266e128de448?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1616406432452-07bc5938759d?w=600&auto=format&fit=crop&q=70'],
    desc:'The epitome of casual sophistication. Our Classic Penny Loafer is handstitched from full-grain Italian calf leather, featuring a leather-lined interior, cushioned latex footbed, and durable rubber outsole with a leather top lift.',
    details:{ Material:'Full-Grain Italian Calf Leather', Sole:'Leather + Rubber Combination', Lining:'Genuine Leather', Origin:'Made in Italy', Care:'Use leather conditioner monthly', Width:'Medium (D)' },
    features:['Handstitched construction','Cushioned footbed','Anti-slip rubber outsole','Water-resistant leather'],
    reviews:[{ author:'James H.', date:'March 2026', stars:5, text:'Absolutely stunning shoes.' }]
  },
  L002: {
    id:'L002', name:'Tassel Suede Loafer', category:'Loafers',
    priceOld: 8000, priceNew: 6800, badge:'new', stars:4, reviews:31,
    color:'Cognac', colorSwatches:[{name:'Cognac',hex:'#9E4A06'},{name:'Navy',hex:'#1B2A4A'},{name:'Tan',hex:'#C19A6B'}],
    imgs:['https://images.unsplash.com/photo-1762390644203-64889259f8f9?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1575131141058-dccffccceec9?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1676121270762-47c8d3a7b9d5?w=600&auto=format&fit=crop&q=70'],
    desc:'A distinguished take on the classic tassel loafer. Crafted from premium suede with hand-sewn tassels, this shoe pairs effortlessly with tailored trousers or smart-casual denim.',
    details:{ Material:'Premium Italian Suede', Sole:'Leather', Lining:'Soft Kid Leather', Origin:'Made in Spain', Care:'Use suede protector spray', Width:'Medium (D)' },
    features:['Hand-sewn tassels','Suede upper','Leather sole','Rubber heel cap'],
    reviews:[{ author:'Marcus T.', date:'April 2026', stars:5, text:'Incredible craftsmanship.' }]
  },
  L003: {
    id:'L003', name:'Horsebit Leather Loafer', category:'Loafers',
    priceOld: 8900, priceNew: 7200, badge:'sale', stars:5, reviews:62,
    color:'Black',colorSwatches:[{name:'Black',hex:'#1a1a1a'},{name:'Dark Brown',hex:'#4A2800'}],
    imgs:['https://images.unsplash.com/photo-1615979474401-8a6a344de5bd?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1570800493677-12a7ad3d4d86?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1614732145188-bb8b5e12968c?w=600&auto=format&fit=crop&q=70'],
    desc:'Defined by its iconic gold-toned horsebit hardware, this loafer makes an unmistakable statement. The upper is crafted from smooth calfskin with a polished finish.',
    details:{ Material:'Polished Calfskin', Sole:'Leather', Lining:'Leather', Origin:'Made in Italy', Care:'Polish regularly with matching cream', Width:'Medium (D)' },
    features:['Iconic horsebit hardware','Polished calfskin upper','Leather lining','Block heel'],
    reviews:[{ author:'Nathan B.', date:'May 2026', stars:5, text:'These are truly investment shoes.' }]
  },
  L004: {
    id:'L004', name:'Velvet Evening Loafer', category:'Loafers',
    priceOld: 8600, priceNew: 7700, badge:'new', stars:5, reviews:22,
    color:'Midnight Blue',colorSwatches:[{name:'Midnight Blue',hex:'#191970'},{name:'Black',hex:'#1a1a1a'},{name:'Forest Green',hex:'#228B22'}],
    imgs:['https://images.unsplash.com/photo-1784822041007-a2083ecb1b37?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1760616172899-0681b97a2de3?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1570800493677-12a7ad3d4d86?w=600&auto=format&fit=crop&q=70'],
    desc:'The ultimate evening shoe. Sumptuous velvet upper adorned with a gold embroidered crest, set on a leather sole. Perfect for black-tie and formal occasions.',
    details:{ Material:'Italian Velvet', Sole:'Leather', Lining:'Silk', Origin:'Made in England', Care:'Brush with velvet brush only', Width:'Medium (D)' },
    features:['Italian velvet upper','Gold embroidered crest','Silk lining','Leather sole'],
    reviews:[{ author:'Sebastian F.', date:'June 2026', stars:5, text:'I wore these to a black tie event and received so many compliments. Absolutely regal.' }]
  },
  L005: {
    id:'L005', name:'Driving Moc Loafer', category:'Loafers',
    priceOld: 8300, priceNew: 7100, badge:'sale', stars:4, reviews:40,
    color:'Caramel',colorSwatches:[{name:'Caramel',hex:'#C68642'},{name:'Red',hex:'#8B0000'}],
    imgs:['https://images.unsplash.com/photo-1616243344308-04fb7e776cfe?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1662541089338-c7d53b88be70?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1603191659730-abf7797e849c?w=600&auto=format&fit=crop&q=70'],
    desc:'Designed for comfort behind the wheel and stylish away from it. Rubber pebble sole for grip, moccasin-stitched upper, and a flexible construction that moves with your foot.',
    details:{ Material:'Nappa Leather', Sole:'Rubber Pebble', Lining:'Leather', Origin:'Made in Portugal', Care:'Wipe with damp cloth', Width:'Medium (D)' },
    features:['Pebble rubber sole','Moccasin-stitched upper','Flexible construction','Padded collar'],
    reviews:[{ author:'Liam G.', date:'April 2026', stars:5, text:'These are my everyday drivers now — literally and figuratively. So comfortable!' }]
  },
  L006: {
    id:'L006', name:'Bit Loafer Cognac', category:'Loafers',
    priceOld: 8600, priceNew: 6500, badge:null, stars:5, reviews:55,
    color:'Cognac',colorSwatches:[{name:'Cognac',hex:'#9E4A06'},{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1676121270762-47c8d3a7b9d5?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1616406432452-07bc5938759d?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1603191659812-ee978eeeef76?w=600&auto=format&fit=crop&q=70'],
    desc:'Sleek and refined, the Bit Loafer features a polished silver-tone bit across the vamp. The cognac leather develops a beautiful patina over time.',
    details:{ Material:'Vegetable-Tanned Leather', Sole:'Leather + Rubber', Lining:'Leather', Origin:'Made in Italy', Care:'Polish and condition monthly', Width:'Medium (D)' },
    features:['Silver-tone bit detail','Vegetable-tanned leather','Develops patina','Combination sole'],
    reviews:[{ author:'Thomas A.', date:'May 2026', stars:5, text:'The cognac leather is stunning. Already getting a beautiful patina after just a few weeks.' }]
  },
  L007: {
    id:'L007', name:'Slipper Loafer Burnish', category:'Loafers',
    priceOld: 8100, priceNew: 6900, badge:'sale', stars:4, reviews:29,
    color:'Mahogany',colorSwatches:[{name:'Mahogany',hex:'#C04000'},{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1761659760447-8d7eb5cd309a?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1638299355778-15fdec0d1a9a?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1575131141058-dccffccceec9?w=600&auto=format&fit=crop&q=70'],
    desc:'The slipper loafer — ultimate in understated elegance. Burnished mahogany leather with a slightly antique finish that gives each pair a one-of-a-kind character.',
    details:{ Material:'Hand-Burnished Calf Leather', Sole:'Leather', Lining:'Leather', Origin:'Made in Italy', Care:'Light polish; avoid dark creams', Width:'Medium (D)' },
    features:['Hand-burnished finish','Antique character','Full leather construction','Low-profile silhouette'],
    reviews:[{ author:'Max K.', date:'March 2026', stars:4, text:'The burnishing is absolutely gorgeous. Very unique look that you rarely find elsewhere.' }]
  },
  L008: {
    id:'L008', name:'Kiltie Fringe Loafer', category:'Loafers',
    priceOld: 8700, priceNew: 6900, badge:'new', stars:5, reviews:18,
    color:'Tan',colorSwatches:[{name:'Tan',hex:'#D2B48C'},{name:'Cognac',hex:'#9E4A06'}],
    imgs:['https://images.unsplash.com/photo-1603191659812-ee978eeeef76?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1603796847227-9183fd69e884?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1616243344308-04fb7e776cfe?w=600&auto=format&fit=crop&q=70'],
    desc:'An eye-catching kiltie fringe adds a playful vintage touch to this otherwise classic loafer. Great for golf, garden parties, or any occasion that calls for quiet confidence.',
    details:{ Material:'Full-Grain Leather', Sole:'Leather', Lining:'Leather', Origin:'Made in England', Care:'Condition regularly', Width:'Medium (D)' },
    features:['Kiltie fringe detail','Full-grain upper','Vintage-inspired silhouette','Rubber heel pad'],
    reviews:[{ author:'Charlie D.', date:'April 2026', stars:5, text:'A real conversation piece. The fringe is supple and moves beautifully. Love these.' }]
  },
  L009: {
    id:'L009', name:'Patent Formal Loafer', category:'Loafers',
    priceOld: 8600, priceNew: 6500, badge:'sale', stars:5, reviews:33,
    color:'Black Patent',colorSwatches:[{name:'Black Patent',hex:'#050505'},{name:'Burgundy Patent',hex:'#5E0035'}],
    imgs:['https://images.unsplash.com/photo-1631984564919-1f6c8f4e6a06?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1573498945275-98751e3f605f?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1576133384936-ea17c54e9fd4?w=600&auto=format&fit=crop&q=70'],
    desc:'Liquid-mirror patent leather creates an incomparable mirror shine. Ideal for black-tie events and formal occasions where only perfection will do.',
    details:{ Material:'Patent Calfskin', Sole:'Leather', Lining:'Silk', Origin:'Made in Italy', Care:'Wipe with soft damp cloth only', Width:'Medium (D)' },
    features:['Mirror-gloss patent finish','Silk lining','Grosgrain trim','Featherweight leather sole'],
    reviews:[{ author:'Laurent M.', date:'June 2026', stars:5, text:'These are extraordinary. The patent shine is flawless and they attract attention in any room.' }]
  },
  L010: {
    id:'L010', name:'Woven Leather Loafer', category:'Loafers',
    priceOld: 8500, priceNew: 7400, badge:'new', stars:4, reviews:25,
    color:'Natural Tan',colorSwatches:[{name:'Natural Tan',hex:'#C9A96E'},{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1784822041003-504771076494?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1662541089338-c7d53b88be70?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1615979474401-8a6a344de5bd?w=600&auto=format&fit=crop&q=70'],
    desc:'Artisanal intrecciato-inspired leather weave gives this loafer a distinctly artistic character. Lightweight summer-ready construction with excellent breathability.',
    details:{ Material:'Woven Nappa Leather', Sole:'Rubber', Lining:'Leather', Origin:'Made in Italy', Care:'Condition periodically', Width:'Medium (D)' },
    features:['Intrecciato weave','Breathable construction','Rubber outsole','Lightweight build'],
    reviews:[{ author:'Ricardo F.', date:'May 2026', stars:4, text:'Such a unique and beautiful weave pattern. Perfect summer loafer.' }]
  },
  B002: {
    id:'B002', name:'Brogue Wingtip Boot', category:'Boots',
    priceOld: 9500, priceNew: 8600, badge:'new', stars:5, reviews:28,
    color:'Mahogany',colorSwatches:[{name:'Mahogany',hex:'#C04000'},{name:'Black',hex:'#1a1a1a'},{name:'Cognac',hex:'#9E4A06'}],
    imgs:['https://images.unsplash.com/photo-1762339107598-c3bf3036559f?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1769203905757-5aaf2dcba5fa?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1613673720017-56e42d90fee4?w=600&auto=format&fit=crop&q=70'],
    desc:'A commanding brogue wingtip boot with intricate perforated detailing. Full-grain leather upper with Goodyear welt construction ensures years of reliable wear.',
    details:{ Material:'Full-Grain Leather', Sole:'Leather + Rubber Commando', Lining:'Leather', Origin:'Made in England', Care:'Polish and condition regularly', Width:'Medium (D)' },
    features:['Goodyear welt construction','Brogue perforations','Commando sole','Pull tab'],
    reviews:[{ author:'William R.', date:'April 2026', stars:5, text:'The brogue detailing is exquisite. These boots command attention in any room.' }]
  },
  B003: {
    id:'B003', name:'Moc Toe Heritage Boot', category:'Boots',
    priceOld: 9600, priceNew: 8200, badge:'sale', stars:5, reviews:45,
    color:'Copper',colorSwatches:[{name:'Copper',hex:'#B87333'},{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1613673720017-56e42d90fee4?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1769203905757-5aaf2dcba5fa?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1762339107598-c3bf3036559f?w=600&auto=format&fit=crop&q=70'],
    desc:'Inspired by classic American workwear, this moc toe boot features oil-tanned leather that develops incredible character over time. Triple-stitched for unmatched durability.',
    details:{ Material:'Oil-Tanned Leather', Sole:'Cork + Rubber Wedge', Lining:'Leather', Origin:'Made in USA', Care:'Oil occasionally with leather balm', Width:'Medium (D)' },
    features:['Moc toe construction','Oil-tanned leather','Cork midsole','Triple stitching'],
    reviews:[{ author:'Daniel K.', date:'May 2026', stars:5, text:'These boots just keep getting better with age. The patina after 3 months is incredible.' }]
  },
  B004: {
    id:'B004', name:'Suede Zip Ankle Boot', category:'Boots',
    priceOld: 9200, priceNew: 8100, badge:'new', stars:4, reviews:36,
    color:'Sand',colorSwatches:[{name:'Sand',hex:'#C2B280'},{name:'Charcoal',hex:'#36454F'},{name:'Navy',hex:'#1B2A4A'}],
    imgs:['https://images.unsplash.com/photo-1605733160314-4fc7dac4bb16?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1613673720017-56e42d90fee4?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1762339107598-c3bf3036559f?w=600&auto=format&fit=crop&q=70'],
    desc:'Sleek and modern, this suede ankle boot features a side zip for easy entry and a slim profile that pairs beautifully with tailored trousers or jeans.',
    details:{ Material:'Premium Suede', Sole:'Leather + Rubber', Lining:'Leather', Origin:'Made in Italy', Care:'Use suede protector spray', Width:'Medium (D)' },
    features:['Side zip closure','Slim ankle profile','Suede upper','Stacked heel'],
    reviews:[{ author:'Oliver P.', date:'June 2026', stars:4, text:'The side zip makes these so easy to put on. The suede quality is top notch.' }]
  },
  B005: {
    id:'B005', name:'Burnished Cap Toe Boot', category:'Boots',
    priceOld: 10200, priceNew: 8200, badge:'sale', stars:5, reviews:52,
    color:'Dark Brown',colorSwatches:[{name:'Dark Brown',hex:'#4A2800'},{name:'Black',hex:'#1a1a1a'},{name:'Burgundy',hex:'#722F37'}],
    imgs:['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1769203905757-5aaf2dcba5fa?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1613673720017-56e42d90fee4?w=600&auto=format&fit=crop&q=70'],
    desc:'A hand-burnished cap toe dress boot that bridges formal and rugged. Museum calf leather with a hand-painted patina that ensures each pair is unique.',
    details:{ Material:'Museum Calf Leather', Sole:'Leather + Dainite Rubber', Lining:'Leather', Origin:'Made in Italy', Care:'Condition with neutral cream', Width:'Medium (D)' },
    features:['Hand-burnished finish','Cap toe detailing','Dainite rubber sole','Blake stitched'],
    reviews:[{ author:'Alexander M.', date:'May 2026', stars:5, text:'The burnishing on these is artwork. Each pair truly is one-of-a-kind.' }]
  },
  B006: {
    id:'B006', name:'Leather Hiking Boot', category:'Boots',
    priceOld: 9800, priceNew: 8500, badge:'new', stars:4, reviews:38,
    color:'Olive Brown',colorSwatches:[{name:'Olive Brown',hex:'#6B5B3E'},{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1542840410-3092f99611a3?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1769203905757-5aaf2dcba5fa?w=600&auto=format&fit=crop&q=70'],
    desc:'Conquer mountain trails without sacrificing style. Full waterproof leather with a Vibram sole, padded ankle support, and a moisture-wicking Gore-Tex lining.',
    details:{ Material:'Waterproof Full-Grain Leather', Sole:'Vibram', Lining:'Gore-Tex', Origin:'Made in Germany', Care:'Re-wax seasonally', Width:'Medium (D)' },
    features:['Waterproof construction','Vibram outsole','Gore-Tex lining','Padded ankle collar'],
    reviews:[{ author:'Marcus W.', date:'June 2026', stars:4, text:'These held up perfectly on a week-long trek. Waterproofing is legit.' }]
  },
  B007: {
    id:'B007', name:'Chukka Desert Boot', category:'Boots',
    priceOld: 9000, priceNew: 7400, badge:'sale', stars:5, reviews:60,
    color:'Tan',colorSwatches:[{name:'Tan',hex:'#D2B48C'},{name:'Grey Suede',hex:'#9EA8B3'},{name:'Dark Brown',hex:'#4A2800'}],
    imgs:['https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1605733160314-4fc7dac4bb16?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1542840410-3092f99611a3?w=600&auto=format&fit=crop&q=70'],
    desc:'The quintessential desert boot. Two-eyelet lacing in supple suede with a crepe sole that provides all-day comfort. A timeless silhouette that never goes out of style.',
    details:{ Material:'Premium Suede', Sole:'Natural Crepe', Lining:'Leather', Origin:'Made in England', Care:'Brush with suede brush', Width:'Medium (D)' },
    features:['Two-eyelet lacing','Crepe rubber sole','Suede upper','Unlined for breathability'],
    reviews:[{ author:'Henry T.', date:'April 2026', stars:5, text:'The definitive desert boot. Simple, elegant, and incredibly comfortable from day one.' }]
  },
  B008: {
    id:'B008', name:'Service Boot Cognac', category:'Boots',
    priceOld: 9900, priceNew: 8800, badge:null, stars:5, reviews:42,
    color:'Cognac',colorSwatches:[{name:'Cognac',hex:'#9E4A06'},{name:'Black',hex:'#1a1a1a'},{name:'Natural',hex:'#C9A96E'}],
    imgs:['https://images.unsplash.com/photo-1602407294553-6ac9170b3ed0?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=70','https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&auto=format&fit=crop&q=70'],
    desc:'The modern service boot reimagined. Chromexcel leather from Horween tannery, stitchdown construction, and a stacked leather heel. Destined to become your everyday companion.',
    details:{ Material:'Horween Chromexcel Leather', Sole:'Leather + Rubber Half Sole', Lining:'Leather', Origin:'Made in USA', Care:'Condition with leather cream', Width:'Medium (D)' },
    features:['Chromexcel leather','Stitchdown construction','Stacked leather heel','Brass eyelets'],
    reviews:[{ author:'James P.', date:'June 2026', stars:5, text:'Horween Chromexcel is simply the best leather out there. These boots are an investment.' }]
  },
  CH001: {
    id:'CH001', name:'Classic Chelsea Boot', category:'Chelsea',
    priceOld: 9200, priceNew: 8500, badge:'new', stars:5, reviews:12,
    color:'Black', colorSwatches:[{name:'Black',hex:'#1a1a1a'},{name:'Brown',hex:'#4A2800'}],
    imgs:['https://images.unsplash.com/photo-1777987601677-3059be0e1388?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1777987601423-f350ac29b3e9?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1773425975272-35f0900a9d8f?w=600&auto=format&fit=crop&q=70'],
    desc:'An enduring classic. Our Chelsea Boot is cut from a single piece of calf leather with elastic side panels and a pull tab for easy entry.',
    details:{ Material:'Full-Grain Leather', Sole:'Leather/Rubber', Lining:'Leather', Origin:'Made in Italy', Care:'Condition occasionally', Width:'Medium (D)' },
    features:['Single-piece upper','Elastic side panels','Pull tab','Combination sole'],
    reviews:[{ author:'Tom P.', date:'April 2026', stars:5, text:'Beautiful boots. Fit like a glove.' }]
  },
  CH002: {
    id:'CH002', name:'Suede Chelsea Boot', category:'Chelsea',
    priceOld: null, priceNew: 8200, badge:null, stars:4, reviews:20,
    color:'Tan', colorSwatches:[{name:'Tan',hex:'#C19A6B'}],
    imgs:['https://images.unsplash.com/photo-1773425159034-14ae688135db?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1608629601270-a0007becead3?w=600&auto=format&fit=crop&q=70'],
    desc:'Relaxed and refined, featuring a rich suede upper on a crepe sole.',
    details:{ Material:'Suede', Sole:'Crepe', Lining:'Leather', Origin:'Made in Spain', Care:'Suede spray', Width:'Medium (D)' },
    features:['Premium suede','Crepe sole','Elastic panels','Heel pull tab'],
    reviews:[]
  },
  O001: {
    id:'O001', name:'Cap-Toe Oxford', category:'Oxfords',
    priceOld: 9500, priceNew: 8800, badge:null, stars:5, reviews:8,
    color:'Black', colorSwatches:[{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1525441451246-3970221d4cbf?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1777987601431-8d27d2039cc4?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1573498945275-98751e3f605f?w=600&auto=format&fit=crop&q=70'],
    desc:'The quintessential formal shoe, defined by its closed lacing system and elegant cap toe.',
    details:{ Material:'Calf Leather', Sole:'Leather', Lining:'Leather', Origin:'Made in UK', Care:'Polish', Width:'Medium (D)' },
    features:['Closed lacing','Cap toe','Leather sole','Formal silhouette'],
    reviews:[]
  },
  M001: {
    id:'M001', name:'Double Monk Strap', category:'Monk Strap',
    priceOld: 9100, priceNew: 8200, badge:'sale', stars:5, reviews:14,
    color:'Brown', colorSwatches:[{name:'Brown',hex:'#4A2800'}],
    imgs:['https://images.unsplash.com/photo-1765099271862-29aa1629f2a8?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1758542988948-b95a6c4aa68b?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1603191659730-abf7797e849c?w=600&auto=format&fit=crop&q=70'],
    desc:'Sophisticated yet slightly subversive, the double monk strap offers an elegant alternative to lace-ups.',
    details:{ Material:'Leather', Sole:'Rubber', Lining:'Leather', Origin:'Made in Italy', Care:'Condition', Width:'Medium (D)' },
    features:['Double buckle','Silver hardware','Stitch detailing','Rubber sole'],
    reviews:[]
  },
  B001: {
    id:'B001', name:'Lace-up Combat Boot', category:'Boots',
    priceOld: 9800, priceNew: 9200, badge:null, stars:4, reviews:33,
    color:'Black', colorSwatches:[{name:'Black',hex:'#1a1a1a'}],
    imgs:['https://images.unsplash.com/photo-1769203905757-5aaf2dcba5fa?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1762339107598-c3bf3036559f?w=600&auto=format&fit=crop&q=70', 'https://images.unsplash.com/photo-1613673720017-56e42d90fee4?w=600&auto=format&fit=crop&q=70'],
    desc:'Rugged construction meets refined materials. A versatile boot that stands up to the elements.',
    details:{ Material:'Leather', Sole:'Lug Rubber', Lining:'Leather', Origin:'Made in Portugal', Care:'Wax occasionally', Width:'Medium (D)' },
    features:['Speed hooks','Lug sole','Water-resistant','Padded collar'],
    reviews:[]
  }
};


/* ══════════════════════════════════════════════════
   1. NAVBAR — scroll effect + hamburger + search
══════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar     = $('#navbar');
  const hamburger  = $('#hamburger');
  const navLinks   = $('#navLinks');
  const searchBtn  = $('#searchBtn');
  const searchPanel= $('#searchPanel');
  const searchClose= $('#searchClose');
  const searchInput= $('#searchInput');

  if (!searchBtn || !searchClose || !searchPanel || !searchInput) return;

  /* Scroll shrink */
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Hamburger */
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
    navLinks.classList.toggle('open', open);
  });

  /* Close mobile menu on link click */
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
    });
  });

  /* Search toggle */
  const openSearch = () => {
    searchPanel.classList.add('open');
    searchInput.focus();
  };
  const closeSearch = () => {
    searchPanel.classList.remove('open');
    searchInput.value = '';
  };

  searchBtn.addEventListener('click', () => {
    searchPanel.classList.contains('open') ? closeSearch() : openSearch();
  });
  searchClose.addEventListener('click', closeSearch);

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const q = searchInput.value.trim();
      if (q) {
        window.location.href = `category.html?q=${encodeURIComponent(q)}`;
      }
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSearch();
  });
})();


/* ══════════════════════════════════════════════════
   2. HERO SLIDER
══════════════════════════════════════════════════ */
(function initSlider() {
  const slider = $('#heroSlider');
  if (!slider) return;
  
  const slides    = $$('.slide');
  const dots      = $$('.dot');
  const prevBtn   = $('#sliderPrev');
  const nextBtn   = $('#sliderNext');
  const progress  = $('#sliderProgress');

  let current     = 0;
  let progressAnimation = null;
  let hovered = false;
  const AUTO_DELAY = 7000; // ms per slide

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');

    current = (index + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');

    startAuto();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  /* One animation drives both the progress bar and slide timing. */
  function startAuto() {
    if (progressAnimation) progressAnimation.cancel();
    progressAnimation = progress.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: AUTO_DELAY, easing: 'linear', fill: 'forwards' }
    );
    progressAnimation.onfinish = next;
    syncPlayback();
  }

  function syncPlayback() {
    if (!progressAnimation) return;
    if (hovered || document.hidden) progressAnimation.pause();
    else progressAnimation.play();
  }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { if (i !== current) goTo(i); });
  });

  /* Touch/swipe support */
  let touchStartX = 0;
  slider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); }
  });

  /* Keyboard */
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { prev(); }
    if (e.key === 'ArrowRight') { next(); }
  });

  /* Resume from the same position after hover or a hidden tab. */
  slider.addEventListener('mouseenter', () => { hovered = true; syncPlayback(); });
  slider.addEventListener('mouseleave', () => { hovered = false; syncPlayback(); });
  document.addEventListener('visibilitychange', syncPlayback);

  startAuto();
})();


/* ══════════════════════════════════════════════════
   3. CART SYSTEM
══════════════════════════════════════════════════ */
const Cart = (() => {
  let items = JSON.parse(localStorage.getItem('stryde_cart') || '[]');

  const cartDrawer   = $('#cartDrawer');
  const cartBackdrop = $('#cartBackdrop');
  const cartBadge    = $('#cartBadge');
  const cartItemsCt  = $('#cartItems');
  const cartEmpty    = $('#cartEmpty');
  const cartTotal    = $('#cartTotal');
  const cartBtn      = $('#cartBtn');
  const cartClose    = $('#cartDrawerClose');

  function save() { localStorage.setItem('stryde_cart', JSON.stringify(items)); }
  function open()  { cartDrawer.classList.add('open'); cartBackdrop.classList.add('open'); cartDrawer.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
  function close() { cartDrawer.classList.remove('open'); cartBackdrop.classList.remove('open'); cartDrawer.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }

  cartBtn.addEventListener('click', open);
  cartClose.addEventListener('click', close);
  cartBackdrop.addEventListener('click', close);

  function addItem(id, size = '9') {
    const p = PRODUCTS[id];
    if (!p) return;
    const key = `${id}-${size}`;
    if (!Array.isArray(items)) items = [];
    const existing = items.find(i => i.key === key);
    if (existing) { existing.qty += 1; }
    else { items.push({ key, id, size, name:p.name, price:p.priceNew, img:p.imgs[0], qty:1 }); }
    save(); render(); badgeBump();
    showToast(`🛍️ Added: ${p.name} (Size ${size})`);
  }

  function removeItem(key) { items = items.filter(i => i.key !== key); save(); render(); }

  function render() {
    const count = items.reduce((s,i)=>s+i.qty,0);
    cartBadge.textContent = count;
    if(!items.length) {
      cartItemsCt.innerHTML=''; cartItemsCt.appendChild(cartEmpty);
      cartTotal.textContent='Rs. 0 PKR'; return;
    }
    cartItemsCt.innerHTML='';
    items.forEach(item => {
      const div = document.createElement('div');
      div.className='cart-item';
      div.innerHTML=`
        <img src="${item.img}" alt="${item.name}" class="cart-item-img" loading="lazy"/>
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">Rs. ${item.price} PKR × ${item.qty} · Size ${item.size}</p>
        </div>
        <button class="cart-item-remove" data-key="${item.key}" aria-label="Remove">✕</button>
      `;
      cartItemsCt.appendChild(div);
    });
    $$('.cart-item-remove').forEach(btn => btn.addEventListener('click', ()=>removeItem(btn.dataset.key)));
    cartTotal.textContent=`Rs. ${items.reduce((s,i)=>s+i.price*i.qty,0)} PKR`;
  }

  function badgeBump() {
    cartBadge.classList.remove('bump'); void cartBadge.offsetWidth; cartBadge.classList.add('bump');
  }

  render(); // init on load
  return { addItem };
})();


/* ══════════════════════════════════════════════════
   4. TOAST
══════════════════════════════════════════════════ */
let toastTimer = null;
function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}


/* ══════════════════════════════════════════════════
   5. QUICK VIEW MODAL
══════════════════════════════════════════════════ */
(function initModal() {
  const backdrop   = $('#modalBackdrop');
  const modal      = $('#quickViewModal');
  const closeBtn   = $('#modalClose');
  const modalImg   = $('#modalImg');
  const modalTitle = $('#modalTitle');
  const modalOld   = $('#modalOldPrice');
  const modalNew   = $('#modalNewPrice');
  const addCartBtn = $('#modalAddCart');

  if (!backdrop || !modal || !closeBtn || !addCartBtn) return;

  let currentId = null;

  /* Gather product data from cards */
  function getCardData(id) {
    const card = $(`[data-id="${id}"]`);
    if (!card) return null;
    return {
      id,
      img:      card.querySelector('.card-img')?.src || '',
      name:     card.querySelector('.card-name')?.textContent || '',
      priceOld: card.querySelector('.price-old')?.textContent || '',
      priceNew: card.querySelector('.price-new')?.textContent || '',
    };
  }

  function open(id) {
    const data = getCardData(id);
    if (!data) return;
    currentId = id;
    modalImg.src = data.img.replace('w=600', 'w=800');
    modalImg.alt = data.name;
    modalTitle.textContent = data.name;
    modalOld.textContent   = data.priceOld;
    modalNew.textContent   = data.priceNew;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    /* Reset size selection */
    $$('.size-btn').forEach(b => b.classList.remove('active'));
    $('[data-size="9"]')?.classList.add('active');
  }

  function close() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentId = null;
  }

  /* Quick View button → still opens the modal overlay */
  document.addEventListener('click', e => {
    const qv = e.target.closest('.quick-view-btn');
    if (qv) { e.stopPropagation(); open(qv.dataset.id); }
  });

  /* Card click (not cart/quickview buttons) → navigate to product page */
  document.addEventListener('click', e => {
    const card = e.target.closest('.product-card');
    if (!card) return;
    if (e.target.closest('.add-cart-btn') || e.target.closest('.quick-view-btn')) return;
    const id = card.dataset.id;
    if (id) window.location.href = `product.html?id=${id}`;
  });

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* Size selection */
  $$('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  /* Add to cart from modal */
  addCartBtn.addEventListener('click', () => {
    if (currentId) { Cart.addItem(currentId); close(); }
  });
})();


/* ══════════════════════════════════════════════════
   6. ADD TO CART — card buttons
══════════════════════════════════════════════════ */
document.addEventListener('click', e => {
  const btn = e.target.closest('.add-cart-btn');
  if (!btn) return;
  e.stopPropagation();
  Cart.addItem(btn.dataset.id);
  /* Animate button */
  btn.style.transform = 'scale(0.85)';
  setTimeout(() => { btn.style.transform = ''; }, 300);
});


/* ══════════════════════════════════════════════════
   7. SHOW MORE — LOAFERS
══════════════════════════════════════════════════ */
(function initShowMore() {
  const btn     = $('#showMoreLoafersBtn');
  const wrap    = $('#showMoreLoafers');
  const extra   = $('#loafersExtra');

  if (!btn || !extra) return;

  btn.addEventListener('click', () => {
    /* Vanish button */
    wrap.style.opacity = '0';
    wrap.style.pointerEvents = 'none';
    setTimeout(() => { wrap.style.display = 'none'; }, 400);

    /* Show extra cards */
    extra.classList.remove('hidden');
    extra.classList.add('visible');

    /* Animate each extra card in */
    const cards = $$('.product-card', extra);
    cards.forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px)';
      setTimeout(() => {
        card.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.19,1,0.22,1)';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 150 + 50);
    });

    /* Scroll to new cards */
    setTimeout(() => extra.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300);
  });
})();


/* ══════════════════════════════════════════════════
   8. SCROLL REVEAL (IntersectionObserver)
══════════════════════════════════════════════════ */
(function initScrollReveal() {
  const targets = [
    '.section-header',
    '.product-card',
    '.marquee-strip',
    '.footer-brand',
    '.footer-col',
  ];

  const allRevealable = $$(targets.join(','));
  allRevealable.forEach((el, i) => {
    el.classList.add('reveal');
    /* Stagger cards in the same grid */
    if (el.classList.contains('product-card')) {
      const siblings = [...el.parentElement.children];
      const idx = siblings.indexOf(el) % 4;
      el.classList.add(`reveal-delay-${idx + 1}`);
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  allRevealable.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════════════
   9. NEWSLETTER FORM
══════════════════════════════════════════════════ */
$('#newsletterForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const input = e.target.querySelector('.newsletter-input');
  if (input.value) {
    showToast('🎉 You\'re subscribed! Welcome to STRYDE.');
    input.value = '';
  }
});


/* ══════════════════════════════════════════════════
   10. CURSOR SPARKLE — DISABLED for performance
══════════════════════════════════════════════════ */
// (function initSparkle() {
//   if (window.innerWidth < 960 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
// 
//   const sparklePool = [];
//   const POOL_SIZE = 20;
//   let lastSparkle = 0;
// 
//   function createSparkle() {
//     const el = document.createElement('div');
//     el.style.cssText = `
//       position:fixed; pointer-events:none; z-index:9999;
//       width:6px; height:6px; border-radius:50%;
//       background:#ffffff; opacity:0;
//       transform:translate(-50%,-50%) scale(0);
//       transition:none;
//     `;
//     document.body.appendChild(el);
//     return el;
//   }
// 
//   for (let i = 0; i < POOL_SIZE; i++) sparklePool.push(createSparkle());
//   let poolIdx = 0;
// 
//   document.addEventListener('mousemove', e => {
//     const now = Date.now();
//     if (now - lastSparkle < 80) return;
//     lastSparkle = now;
// 
//     const sp = sparklePool[poolIdx++ % POOL_SIZE];
//     sp.style.left = e.clientX + 'px';
//     sp.style.top  = e.clientY + 'px';
//     sp.style.opacity = '0.7';
//     sp.style.transform = 'translate(-50%,-50%) scale(1)';
//     sp.style.transition = 'none';
// 
//     requestAnimationFrame(() => {
//       sp.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
//       sp.style.opacity = '0';
//       sp.style.transform = `translate(calc(-50% + ${(Math.random()-0.5)*30}px), calc(-50% + ${(Math.random()-0.5)*30}px)) scale(0)`;
//     });
//   });
// })();


/* ══════════════════════════════════════════════════
   11. SMOOTH ANCHOR SCROLL (offset for fixed navbar)
══════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href').slice(1);
    if (!targetId) return;
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    const navH = document.getElementById('navbar')?.offsetHeight || 70;
    const top = target.getBoundingClientRect().top + window.scrollY - navH - 20;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ══════════════════════════════════════════════════
   12. PARALLAX on hero text — DISABLED for performance
══════════════════════════════════════════════════ */
// (function initParallax() {
//   if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
//   const slideContents = $$('.slide-content');
//   window.addEventListener('scroll', () => {
//     const scrollY = window.scrollY;
//     slideContents.forEach(el => {
//       el.style.transform = `translateY(calc(-50% + ${scrollY * 0.18}px))`;
//     });
//   }, { passive: true });
// })();


/* ══════════════════════════════════════════════════
   13. PAGE LOAD — animate hero on first load
══════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  document.body.classList.add('loaded');

  /* Stagger the navbar links entrance */
  $$('.nav-link').forEach((link, i) => {
    link.style.opacity = '0';
    link.style.transform = 'translateY(-8px)';
    setTimeout(() => {
      link.style.transition = 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.19,1,0.22,1)';
      link.style.opacity = '1';
      link.style.transform = 'translateY(0)';
    }, 300 + i * 80);
  });

  /* Animate logo */
  const logo = $('.nav-logo');
  if (logo) {
    logo.style.opacity = '0';
    logo.style.transform = 'translateX(-15px)';
    setTimeout(() => {
      logo.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.19,1,0.22,1)';
      logo.style.opacity = '1';
      logo.style.transform = 'translateX(0)';
    }, 200);
  }

  /* Animate nav icons */
  $$('.nav-icon-btn').forEach((btn, i) => {
    btn.style.opacity = '0';
    btn.style.transform = 'translateX(10px)';
    setTimeout(() => {
      btn.style.transition = 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.19,1,0.22,1)';
      btn.style.opacity = '1';
      btn.style.transform = 'translateX(0)';
    }, 400 + i * 80);
  });
});


/* ══════════════════════════════════════════════════
   14. WISHLIST heart toggle
══════════════════════════════════════════════════ */
$('#wishlistBtn')?.addEventListener('click', function() {
  const svg = this.querySelector('path');
  if (!svg) return;
  const filled = svg.getAttribute('fill') === '#c0392b';
  svg.setAttribute('fill', filled ? 'none' : '#c0392b');
  svg.setAttribute('stroke', filled ? 'currentColor' : '#c0392b');
  showToast(filled ? 'Removed from wishlist' : '❤️ Added to wishlist');
});


/* ══════════════════════════════════════════════════
   15. TILT EFFECT on product cards — DISABLED for performance
═══════════════════════════════════════════════════ */
// (function initTilt() {
//   if (window.innerWidth < 960) return;
//   if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
//
//   $$('.product-card').forEach(card => {
//     card.addEventListener('mousemove', e => {
//       const rect = card.getBoundingClientRect();
//       const x = (e.clientX - rect.left) / rect.width  - 0.5;
//       const y = (e.clientY - rect.top)  / rect.height - 0.5;
//       card.style.transform = `translateY(-8px) scale(1.01) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
//     });
//     card.addEventListener('mouseleave', () => {
//       card.style.transition = 'transform 0.5s cubic-bezier(0.19,1,0.22,1), box-shadow 0.35s ease';
//       card.style.transform = 'translateY(0) scale(1) rotateX(0deg) rotateY(0deg)';
//     });
//     card.addEventListener('mouseenter', () => {
//       card.style.transition = 'transform 0.1s ease, box-shadow 0.35s ease';
//     });
//   });
// })();

/* ══════════════════════════════════════════════════
   7. SCROLL REVEAL ANIMATIONS
══════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {
  root: null,
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
});

/* ══════════════════════════════════════════════════
   16. CHECKOUT SYSTEM (GLOBAL LOGIC)
══════════════════════════════════════════════════ */
window.openCheckout = function() { window.location.href = 'checkout.html'; };
document.addEventListener('click', e => {
  if (e.target.closest('.btn-checkout')) {
    e.preventDefault();
    window.openCheckout();
  }
});
