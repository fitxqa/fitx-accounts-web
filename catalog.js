/* FitX standard catalog: services and spare parts with categories › sub-categories.
   Added once automatically (settings.catalogV1); Products → "FitX catalog" adds anything missing again.
   Fixed ids (cat_…) so every phone / computer creates the same items and cloud sync never duplicates them.
   Prices start at 0 — set your own rates. */
(function () {
  'use strict';
  const S_ = ' › ';
  const CATALOG_VER = 6; // raise when new catalog items are added, so every device adds them once
  // [main category, sub-category, unit, [names…]]
  const SERVICES = [
    ['Cardio Equipment Service', 'Treadmill', 'job', ['Treadmill preventive maintenance', 'Treadmill repair – diagnosis & fault finding', 'Running belt replacement (labour)', 'Running belt alignment & tensioning', 'Deck lubrication', 'Drive belt replacement (labour)', 'Motor brush replacement (labour)', 'Roller replacement (labour)', 'Incline motor repair', 'Speed & incline calibration', 'Treadmill – service & repair', 'Curved / manual treadmill – service & repair']],
    ['Cardio Equipment Service', 'Elliptical & cross trainer', 'job', ['Elliptical service', 'Elliptical bearing replacement (labour)', 'Pedal arm / crank repair', 'Resistance system repair', 'Elliptical cross trainer – service & repair', 'Adaptive motion trainer (AMT) – service & repair', 'Arc trainer – service & repair', 'Lateral trainer – service & repair', 'Cross trainer (total body) – service & repair']],
    ['Cardio Equipment Service', 'Bikes', 'job', ['Upright / recumbent bike service', 'Spin bike service', 'Spin bike brake pad replacement (labour)', 'Pedal & crank replacement (labour)', 'Upright bike – service & repair', 'Recumbent bike – service & repair', 'Spin bike / indoor cycle – service & repair', 'Air bike / fan bike – service & repair', 'Upper body ergometer (hand cycle) – service & repair']],
    ['Cardio Equipment Service', 'Rower & ski', 'job', ['Rower service', 'Rower chain / strap replacement (labour)', 'Rowing machine – service & repair', 'Ski erg – service & repair']],
    ['Cardio Equipment Service', 'Stair climber & stepmill', 'job', ['Stair climber service', 'Stair climber step chain repair', 'Stair climber / stepper – service & repair', 'Stepmill / revolving stairs – service & repair', 'Vertical climber – service & repair']],
    ['Cardio Equipment Service', 'Other cardio', 'job', ['Vibration plate – service & repair']],
    ['Strength Equipment Service', 'General strength service', 'job', ['Selectorized machine service', 'Cable replacement (labour)', 'Pulley replacement (labour)', 'Weight stack & guide rod lubrication', 'Plate-loaded machine service', 'Smith machine service', 'Bench & rack inspection / tightening']],
    ['Strength Equipment Service', 'Selectorized machines', 'job', ['Chest press machine – service & repair', 'Incline chest press machine – service & repair', 'Pec deck / rear delt fly – service & repair', 'Shoulder press machine – service & repair', 'Lateral raise machine – service & repair', 'Lat pulldown machine – service & repair', 'Seated row machine – service & repair', 'Lat pulldown / row combo – service & repair', 'Pullover machine – service & repair', 'Biceps curl machine – service & repair', 'Triceps extension machine – service & repair', 'Triceps dip / press machine – service & repair', 'Assisted chin & dip machine – service & repair', 'Abdominal crunch machine – service & repair', 'Back extension machine – service & repair', 'Rotary torso machine – service & repair', 'Leg press machine – service & repair', 'Leg extension machine – service & repair', 'Seated leg curl machine – service & repair', 'Lying leg curl machine – service & repair', 'Leg extension / curl combo – service & repair', 'Hip abductor / adductor – service & repair', 'Glute kickback machine – service & repair', 'Standing calf raise machine – service & repair', 'Seated calf raise machine – service & repair', 'Multi-station gym – service & repair']],
    ['Strength Equipment Service', 'Cable & functional', 'job', ['Cable crossover – service & repair', 'Functional trainer (dual adjustable pulley) – service & repair', 'Single cable column – service & repair', 'Lat pulldown / low row station – service & repair', 'Multi-jungle / multi-station cable rig – service & repair']],
    ['Strength Equipment Service', 'Plate loaded', 'job', ['Plate-loaded chest press – service & repair', 'Plate-loaded incline press – service & repair', 'Plate-loaded shoulder press – service & repair', 'Plate-loaded lat pulldown – service & repair', 'Plate-loaded row – service & repair', 'T-bar row – service & repair', 'Leg press 45° – service & repair', 'Hack squat – service & repair', 'Pendulum squat – service & repair', 'Belt squat – service & repair', 'V-squat – service & repair', 'Plate-loaded leg extension – service & repair', 'Plate-loaded leg curl – service & repair', 'Hip thrust machine – service & repair', 'Plate-loaded calf raise – service & repair', 'Landmine station – service & repair']],
    ['Strength Equipment Service', 'Racks, benches & free weights', 'job', ['Smith machine – service & repair', 'Power rack / squat cage – service & repair', 'Half rack – service & repair', 'Squat rack – service & repair', 'Olympic flat bench press – service & repair', 'Olympic incline bench press – service & repair', 'Olympic decline bench press – service & repair', 'Adjustable bench – service & repair', 'Flat bench – service & repair', 'Preacher curl bench – service & repair', 'Roman chair / hyperextension – service & repair', 'Ab / sit-up bench – service & repair', 'Dip & pull-up station (power tower) – service & repair', 'Dumbbell rack – service & repair', 'Barbell rack – service & repair', 'Weight plate tree – service & repair', 'Kettlebell rack – service & repair', 'Storage rack (accessories) – service & repair']],
    ['General Service', 'Visits, labour & contracts', 'job', ['Service visit / call-out charge', 'Diagnosis / inspection fee', 'Preventive maintenance visit (per gym)', 'Equipment installation & assembly', 'Equipment dismantling & relocation', 'Annual Maintenance Contract (AMC)', 'Emergency call-out (after hours)']],
    ['General Service', 'Assembly, dismantling & relocation', 'job', ['Gym equipment assembly', 'Gym equipment dismantling', 'Gym equipment relocation', 'Treadmill assembly', 'Multi-gym / home gym assembly']],
    ['General Service', 'Visits, labour & contracts', 'hour', ['Technician labour (per hour)']],
    ['Massage Chair Service', 'General', 'job', ['Massage chair service & repair', 'Massage chair preventive maintenance', 'Massage chair diagnosis & fault finding', 'Massage chair installation & assembly', 'Massage chair relocation (dismantle & reinstall)']],
    ['Massage Chair Service', 'Mechanism & motors', 'job', ['Massage roller / mechanism repair', 'Massage track (S / L-track) repair', 'Kneading / tapping motor replacement (labour)', 'Walking / travel motor replacement (labour)', 'Recline / leg rest actuator repair', 'Foot & calf massager repair', 'Gearbox / worm gear replacement (labour)']],
    ['Massage Chair Service', 'Air system', 'job', ['Airbag system repair (air leak)', 'Air pump replacement (labour)', 'Solenoid valve block replacement (labour)', 'Air hose replacement (labour)']],
    ['Massage Chair Service', 'Electronics', 'job', ['Massage chair control board repair', 'Massage chair remote / handset repair', 'Massage chair power supply repair', 'Massage chair heating function repair', 'Massage chair Bluetooth / speaker repair', 'Massage chair wiring & sensor repair']],
    ['Massage Chair Service', 'Upholstery', 'job', ['Massage chair PU leather / cover replacement', 'Massage chair airbag cover replacement', 'Massage chair cushion / pillow replacement']],
    ['Electronic Repair', 'Boards', 'job', ['MCB (motor control board) repair', 'MCB replacement & set-up (labour)', 'Console / display board repair', 'Lower board / inverter repair', 'Power supply board repair', 'Heart rate board repair']],
    ['Electronic Repair', 'Components & wiring', 'job', ['Board-level component replacement (labour)', 'Wiring harness repair', 'Safety key / emergency stop repair', 'Speed sensor replacement (labour)', 'Software / firmware update & reset']],
    ['Lathe Work', 'Machining', 'job', ['Shaft / axle machining', 'Roller shaft repair', 'Bushing / spacer fabrication', 'Bearing housing machining', 'Thread repair / re-threading']],
    ['Welding & Fabrication', 'Welding', 'job', ['Frame welding repair', 'Aluminium / stainless steel welding', 'Crack repair & reinforcement']],
    ['Welding & Fabrication', 'Fabrication', 'job', ['Bracket fabrication', 'Custom part fabrication', 'Frame modification']],
    ['Upholstery', 'Pads & seats', 'job', ['Seat pad re-upholstery', 'Back pad re-upholstery', 'Bench re-upholstery', 'Foam replacement', 'Vinyl / leather cover replacement', 'Grip / handle cover replacement']],
    ['Refurbishing & Painting', 'Refurbishing', 'job', ['Full equipment refurbishment', 'Rust removal & treatment', 'Chrome / metal polishing', 'Decal & label replacement', 'Deep cleaning & sanitising']],
    ['Refurbishing & Painting', 'Painting', 'job', ['Frame powder coating', 'Frame spray painting', 'Touch-up painting']],
    ['Flooring Installation', 'Rubber flooring', 'm²', ['Rubber flooring installation (per m²)', 'Interlocking rubber tile installation (per m²)', 'Rubber roll flooring installation – glued (per m²)', 'Old flooring removal & disposal (per m²)', 'Floor surface preparation & levelling (per m²)', 'Floor screed / self-levelling compound (per m²)', 'Rubber floor deep cleaning & sealing (per m²)', 'Artificial turf / sled track installation (per m²)']],
    ['Flooring Installation', 'Rubber flooring', 'm', ['Edge ramp / transition strip installation (per m)', 'Skirting / wall trim installation (per m)']],
    ['Flooring Installation', 'Rubber flooring', 'job', ['Flooring site measurement & survey', 'Flooring repair / tile replacement']]
  ];
  const PARTS = [
    ['Massage Chair Parts', 'Electronics', 'pcs', ['Massage chair main control board', 'Massage chair power supply board', 'Massage chair remote control / handset', 'Massage chair wiring harness', 'Massage chair limit switch / position sensor', 'Massage chair heating pad', 'Massage chair Bluetooth / speaker module']],
    ['Massage Chair Parts', 'Motors & mechanism', 'pcs', ['Massage chair kneading / tapping motor', 'Massage chair walking / travel motor', 'Massage chair recline / leg rest actuator', 'Massage chair foot roller motor', 'Massage chair gearbox / worm gear', 'Massage chair roller / ball head set', 'Massage chair track rail']],
    ['Massage Chair Parts', 'Air system', 'pcs', ['Massage chair air pump', 'Massage chair solenoid valve block', 'Massage chair airbag (shoulder / arm / calf)', 'Massage chair air hose set']],
    ['Massage Chair Parts', 'Covers & cushions', 'pcs', ['Massage chair backrest PU leather cover', 'Massage chair armrest cover', 'Massage chair calf / foot rest cover', 'Massage chair pillow / head cushion', 'Massage chair seat cushion']],
    ['Electronic Components', 'Boards', 'pcs', ['Motor control board (MCB)', 'Lower control board', 'Console / display board', 'Power supply board', 'Inverter board', 'Heart rate receiver board']],
    ['Electronic Components', 'Semiconductors', 'pcs', ['IGBT module', 'MOSFET', 'Bridge rectifier', 'Diode', 'Voltage regulator IC', 'Optocoupler', 'Microcontroller IC', 'Transistor']],
    ['Electronic Components', 'Passive components', 'pcs', ['Electrolytic capacitor', 'Film capacitor', 'Resistor', 'Fuse', 'Thermistor (NTC)', 'Varistor (MOV)', 'Relay', 'Inductor / choke']],
    ['Electronic Components', 'Sensors & switches', 'pcs', ['Speed sensor (reed / hall)', 'Incline sensor / potentiometer', 'Safety key magnet', 'Emergency stop switch', 'Heart rate grip sensor', 'Keypad / membrane switch']],
    ['Electronic Components', 'Power & wiring', 'pcs', ['Power cord', 'Power inlet socket (IEC)', 'On/off rocker switch', 'Circuit breaker', 'Wiring harness / data cable', 'Connectors & terminals', 'Cooling fan', 'Transformer']],
    ['Motors & Drive', 'Motors', 'pcs', ['Drive motor (DC)', 'Incline / lift motor', 'Generator / alternator (bike & elliptical)']],
    ['Motors & Drive', 'Motor parts', 'pcs', ['Motor brush set', 'Motor capacitor', 'Eddy current brake / resistance magnet', 'Motor flywheel / pulley']],
    ['Belts & Bearings', 'Bike & elliptical belts', 'pcs', ['Spin bike drive belt', 'Elliptical / bike poly-V belt']],
    ['Treadmill Parts', 'Deck & rollers', 'pcs', ['Running deck', 'Front roller', 'Rear roller', 'Deck cushion / elastomer', 'Side rail']],
    ['Treadmill Parts', 'Covers & consumables', 'pcs', ['Treadmill silicone lubricant', 'Motor hood cover']],
    ['Cardio Parts', 'Bike & elliptical', 'pcs', ['Pedal set', 'Pedal strap', 'Crank arm', 'Spin bike brake pad', 'Resistance knob', 'Seat / saddle', 'Handlebar grips', 'Console overlay / keypad sticker']],
    ['Strength Parts', 'Cables & pulleys', 'pcs', ['Cable end / ball stop', 'Pulley', 'Snap hook / carabiner']],
    ['Strength Parts', 'Cables & pulleys', 'm', ['Steel cable (per metre)']],
    ['Strength Parts', 'Weight stack & guides', 'pcs', ['Weight stack pin', 'Selector rod', 'Guide rod', 'Linear bearing / bushing', 'Weight plate']],
    ['Strength Parts', 'Handles & grips', 'pcs', ['Grip handle', 'Foam roller pad']],
    ['Upholstery Materials', 'Covers & foam', 'm', ['Vinyl / PU leather (per metre)']],
    ['Upholstery Materials', 'Covers & foam', 'pcs', ['Foam sheet', 'Ready-made seat pad', 'Ready-made back pad', 'Staples & upholstery adhesive']],
    ['Fabrication Materials', 'Steel & fixings', 'm', ['Steel tube / profile (per metre)']],
    ['Fabrication Materials', 'Steel & fixings', 'pcs', ['Steel plate', 'Bolts, nuts & washers set', 'Bushing stock (nylon / brass)']],
    ['Fabrication Materials', 'Welding consumables', 'pcs', ['Welding rods / wire', 'Grinding & cutting discs']],
    ['Paint & Finishing', 'Coatings', 'kg', ['Powder coat']],
    ['Paint & Finishing', 'Coatings', 'pcs', ['Spray paint (can)', 'Primer', 'Rust converter']],
    ['Paint & Finishing', 'Finishing', 'pcs', ['Decal / sticker set', 'Polish & cleaning chemicals']],
    ['Rubber Flooring', 'Interlocking tiles', 'm²', ['Interlocking rubber tile 10 mm', 'Interlocking rubber tile 15 mm', 'Interlocking rubber tile 20 mm', 'Interlocking rubber tile 25 mm', 'Interlocking rubber tile 30 mm', 'Interlocking EPDM speckled tile 15 mm', 'Interlocking EPDM speckled tile 20 mm', 'Interlocking EVA foam mat 20 mm']],
    ['Rubber Flooring', 'Rubber tiles (1 × 1 m)', 'm²', ['Rubber gym tile 15 mm', 'Rubber gym tile 20 mm', 'Rubber gym tile 25 mm', 'Rubber gym tile 30 mm', 'Heavy-duty rubber tile 40 mm (free-weight area)', 'Heavy-duty rubber tile 50 mm (lifting / drop zone)', 'EPDM speckled rubber tile 15 mm', 'EPDM speckled rubber tile 20 mm']],
    ['Rubber Flooring', 'Rubber rolls', 'm²', ['Rubber flooring roll 4 mm', 'Rubber flooring roll 6 mm', 'Rubber flooring roll 8 mm', 'Rubber flooring roll 10 mm', 'Rubber flooring roll 12 mm', 'EPDM speckled rubber roll 6 mm', 'EPDM speckled rubber roll 8 mm']],
    ['Rubber Flooring', 'Turf & special', 'm²', ['Artificial turf / sled track', 'Lifting platform rubber insert', 'Acoustic underlay (shock & sound)']],
    ['Rubber Flooring', 'Accessories', 'm', ['Interlocking edge ramp (bevel strip)', 'Rubber edge ramp / transition strip', 'Aluminium threshold / transition strip', 'Rubber skirting / wall trim']],
    ['Rubber Flooring', 'Accessories', 'pcs', ['Interlocking corner piece', 'Rubber tile connector / dowel pin', 'Deadlift platform (2 × 2 m)']],
    ['Rubber Flooring', 'Accessories', 'kg', ['PU flooring adhesive']],
    ['Rubber Flooring', 'Accessories', 'roll', ['Double-sided flooring tape', 'Floor protection film']],
    ['Rubber Flooring', 'Accessories', 'litre', ['Rubber floor cleaner / sealer']]
  ];
  // treadmill-database categories move under one main category
  const TM_MOVE = {'Running belts': 'Belts & Bearings › Running belts', 'Drive belts': 'Belts & Bearings › Drive belts', 'Bearings': 'Belts & Bearings › Bearings'};
  const JOBS = ['Electronic / board repair', 'Lathe & machining', 'Welding & fabrication', 'Upholstery', 'Refurbishing & painting'];
  const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 50);

  function importCatalog() {
    const st = S(); let added = 0;
    const addCat = c => { const main = c.split(S_)[0]; if (!st.stockCats.includes(main)) st.stockCats.push(main); if (!st.stockCats.includes(c)) st.stockCats.push(c); };
    const addItem = (main, sub, unit, name, service) => {
      const cat = main + S_ + sub; addCat(cat);
      const id = 'cat_' + slug(name);
      if (db.items.some(i => i.id === id || (i.name || '').toLowerCase() === name.toLowerCase())) return;
      db.items.push({id, name, sku: '', category: cat, cost: 0, price: 0, unit, minQty: service ? 0 : 1, service: !!service, descr: ''});
      added++;
    };
    // v4: 'Gym Equipment Service' split into Cardio / Strength / General service categories
    const OLDG = 'Gym Equipment Service', newCat = {};
    SERVICES.forEach(([m, sub, unit, names]) => names.forEach(n => { newCat['cat_' + slug(n)] = m + S_ + sub; }));
    const SUBMAP = {'Treadmill': 'Cardio Equipment Service › Treadmill', 'Elliptical & cross trainer': 'Cardio Equipment Service › Elliptical & cross trainer', 'Bikes': 'Cardio Equipment Service › Bikes', 'Rower & ski': 'Cardio Equipment Service › Rower & ski', 'Stair climber': 'Cardio Equipment Service › Stair climber & stepmill', 'Cardio equipment': 'Cardio Equipment Service › Other cardio', 'Strength equipment': 'Strength Equipment Service › General strength service', 'Strength – selectorized machines': 'Strength Equipment Service › Selectorized machines', 'Strength – cable & functional': 'Strength Equipment Service › Cable & functional', 'Strength – plate loaded': 'Strength Equipment Service › Plate loaded', 'Strength – racks, benches & free weights': 'Strength Equipment Service › Racks, benches & free weights', 'General': 'General Service › Visits, labour & contracts'};
    db.items.forEach(i => {
      const c = String(i.category || ''); if (c !== OLDG && !c.startsWith(OLDG + S_)) return;
      const to = newCat[i.id] || SUBMAP[c.slice(OLDG.length + S_.length)] || (i.service ? 'General Service › Visits, labour & contracts' : null);
      if (to) { i.category = to; addCat(to); }
    });
    st.stockCats = st.stockCats.filter(c => !(c === OLDG || c.startsWith(OLDG + S_)) || db.items.some(i => i.category === c || String(i.category || '').startsWith(c + S_)));
    SERVICES.forEach(([m, sub, unit, names]) => names.forEach(n => addItem(m, sub, unit, n, true)));
    PARTS.forEach(([m, sub, unit, names]) => names.forEach(n => addItem(m, sub, unit, n, false)));
    // group the treadmill-database categories
    Object.entries(TM_MOVE).forEach(([from, to]) => {
      let used = false;
      db.items.forEach(i => { if (i.category === from) { i.category = to; used = true; } });
      if (used || st.stockCats.includes(from)) { st.stockCats = st.stockCats.filter(c => c !== from); addCat(to); }
    });
    if (typeof TM_CATS !== 'undefined') Object.keys(TM_CATS).forEach(k => { if (TM_MOVE[TM_CATS[k]]) TM_CATS[k] = TM_MOVE[TM_CATS[k]]; });
    // old starter categories that no product uses are replaced by the catalog's categories
    const OLD = ['Belts', 'Motors', 'Electronics / Boards', 'Cables', 'Rollers', 'Decks', 'Consoles', 'Lubricant', 'Accessories'];
    st.stockCats = st.stockCats.filter(c => !OLD.includes(c) || db.items.some(i => i.category === c || String(i.category || '').startsWith(c + S_)));
    JOBS.forEach(j => { if (!st.jobTypes.includes(j)) st.jobTypes.push(j); });
    { const mains = ['Cardio Equipment Service', 'Strength Equipment Service', 'Massage Chair Service', 'General Service'].filter(m => st.stockCats.includes(m)); st.stockCats.forEach(c => { const m = c.split(S_)[0]; if (!mains.includes(m)) mains.push(m); });
      st.stockCats = mains.flatMap(m => st.stockCats.filter(c => c.split(S_)[0] === m)); } // keep each main category's sub-categories together
    st.catalogV1 = true; st.catalogVer = CATALOG_VER;
    save();
    return added;
  }
  window.importFitxCatalog = importCatalog;
  // keep future treadmill imports in the grouped categories
  if (typeof TM_CATS !== 'undefined') Object.keys(TM_CATS).forEach(k => { if (TM_MOVE[TM_CATS[k]]) TM_CATS[k] = TM_MOVE[TM_CATS[k]]; });

  // Products screen: button to add the catalog again (adds only what is missing)
  const origStock = window.viewStock;
  window.viewStock = function () {
    origStock();
    const bar = document.getElementById('tmImp');
    if (bar && !document.getElementById('catImp')) {
      bar.insertAdjacentHTML('afterend', `<button type="button" class="btn" id="catImp">${ICON.box}FitX catalog</button>`);
      document.getElementById('catImp').onclick = () => {
        if (!confirm('Add the FitX services & parts catalog?\n\nOnly items that are missing are added. Your prices and existing items are kept.')) return;
        const n = importCatalog(); render(); toast(n ? n + ' items added' : 'Catalog already complete');
      };
    }
    const cb = document.getElementById('catImp');
    if (cb && !document.getElementById('catExp')) {
      cb.insertAdjacentHTML('afterend', `<button type="button" class="btn" id="catExp">${ICON.dl || ''}Export catalog</button>`);
      document.getElementById('catExp').onclick = exportCatalogSheet;
    }
  };

  /* ---------- export the whole product & service catalog ---------- */
  function catalogRows() {
    const head = ['Name', 'Code / SKU', 'Main category', 'Sub-category', 'Type', 'Unit', 'Cost price', 'Sell price', 'In stock', 'Stock value', 'Min qty', 'Description'];
    const rows = db.items.slice().sort((a, b) => String(a.category || '').localeCompare(String(b.category || '')) || String(a.name).localeCompare(String(b.name))).map(i => {
      const [main, ...sub] = String(i.category || '').split(S_);
      const q = i.service ? '' : stockQty(i.id);
      return [i.name || '', i.sku || '', main || '', sub.join(S_), i.service ? 'Service' : 'Part', i.unit || '', r2(i.cost), r2(i.price), q, i.service ? '' : r2(num(q) * num(i.cost)), i.service ? '' : num(i.minQty), i.descr || ''];
    });
    return [head, ...rows];
  }
  window.catalogRows = catalogRows;
  const stamp = () => today();
  function exportCatalog(how) {
    const rows = catalogRows(), name = 'FitX-Product-Catalog-' + stamp();
    if (how === 'csv') {
      download(name + '.csv', '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n'), 'text/csv');
    } else if (how === 'json') {
      const items = db.items.map(i => ({name: i.name, sku: i.sku || '', category: i.category || '', unit: i.unit || '', price: r2(i.price), cost: r2(i.cost), service: !!i.service, descr: i.descr || ''}));
      download(name + '.json', JSON.stringify({fitx: 'import', v: 1, batch: 'Product catalog ' + stamp(), note: items.length + ' products & services', items}, null, 1), 'application/json');
    } else {
      const cell = v => typeof v === 'number' && isFinite(v) ? `<Cell ss:StyleID="n"><Data ss:Type="Number">${v}</Data></Cell>` : `<Cell><Data ss:Type="String">${xmlEsc(v)}</Data></Cell>`;
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="h"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#FF6A00" ss:Pattern="Solid"/></Style><Style ss:ID="n"><NumberFormat ss:Format="#,##0.00"/></Style></Styles>
<Worksheet ss:Name="Product catalog"><Table>${rows.map((r, i) => `<Row>${i === 0 ? r.map(v => `<Cell ss:StyleID="h"><Data ss:Type="String">${xmlEsc(v)}</Data></Cell>`).join('') : r.map(cell).join('')}</Row>`).join('')}</Table></Worksheet>
</Workbook>`;
      download(name + '.xls', xml, 'application/vnd.ms-excel');
    }
    toast('Catalog exported · ' + (rows.length - 1) + ' items');
  }
  function exportCatalogSheet() {
    const parts = db.items.filter(i => !i.service).length, svc = db.items.length - parts;
    openSheet('Export product catalog', `
      <p class="hint" style="margin-top:0">${db.items.length} items: ${parts} spare parts and ${svc} services, with category, unit, cost, sell price and stock on hand.</p>
      <div class="list">
        <button type="button" class="item" data-h="xls"><span class="ic">${ICON.dl || ''}</span><div class="main"><div class="t">Excel file (.xls)</div><div class="s">Opens in Excel or Google Sheets</div></div></button>
        <button type="button" class="item" data-h="csv"><span class="ic">${ICON.dl || ''}</span><div class="main"><div class="t">CSV file</div><div class="s">For any spreadsheet or other software</div></div></button>
        <button type="button" class="item" data-h="json"><span class="ic">${ICON.box}</span><div class="main"><div class="t">FitX import file (.json)</div><div class="s">Load the same catalog in another FitX Accounts company with Import entries</div></div></button>
      </div>`, el => el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => exportCatalog(b.dataset.h)));
  }
  window.exportCatalogSheet = exportCatalogSheet;

  // signed in to the cloud: add the catalog to the company data once it has loaded
  (window.FITX_AFTER_SYNC = window.FITX_AFTER_SYNC || []).push(() => {
    const missing = SERVICES.concat(PARTS).some(([m, sub, u, names]) => names.some(n => !db.items.some(i => i.id === 'cat_' + slug(n) || (i.name || '').toLowerCase() === n.toLowerCase())));
    if (!S().catalogV1 || (S().catalogVer || 1) < CATALOG_VER || missing) { const n = importCatalog(); if (n) { render(); toast(`FitX catalog added: ${n} services & parts`); } }
  });
  // first start after this update
  if (!S().catalogV1 || (S().catalogVer || 1) < CATALOG_VER) {
    const n = importCatalog();
    if (n) setTimeout(() => toast(`FitX catalog added: ${n} services & parts`), 1200);
  }
})();
