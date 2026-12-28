// Ingredient knowledge base. Original dataset, written for this project.
// status: 'halal' | 'mushbooh' (doubtful, needs verification) | 'haram'
// Every entry is a starting point for the shopper, not a fatwa.

const I = (id, name, status, category, reason, aliases = [], notes = '') =>
  ({ id, name, status, category, reason, aliases, notes });

export const INGREDIENTS = [
  // ---------- Animal derivatives ----------
  I('pork', 'Pork / pig derivatives', 'haram', 'Animal', 'Pork in any form is explicitly forbidden in the Quran (2:173, 6:145).', ['pig', 'porcine', 'swine', 'pork fat', 'pork powder', 'bacon', 'ham', 'prosciutto', 'chorizo']),
  I('lard', 'Lard', 'haram', 'Animal', 'Rendered pork fat, so it is forbidden.', ['pig fat', 'hog fat']),
  I('gelatin-pork', 'Gelatin (pork)', 'haram', 'Animal', 'Gelatin made from pig skin or bones is forbidden.', ['pork gelatin', 'porcine gelatin']),
  I('gelatin', 'Gelatin', 'mushbooh', 'Animal', 'Usually pork or cattle/bones. Halal only when certified beef or fish gelatin.', ['gelatine', 'e441', 'gelatin capsules']),
  I('collagen', 'Collagen', 'mushbooh', 'Animal', 'Often from pig skin or non-slaughtered cattle; check the source.', ['collagen peptides', 'hydrolysed collagen']),
  I('tallow', 'Tallow / animal fat', 'mushbooh', 'Animal', 'Beef or mutton fat is halal only if the animal was slaughtered correctly; pork tallow is forbidden.', ['beef fat', 'suet', 'animal fat', 'animal shortening', 'shortening']),
  I('carmine', 'Carmine / Cochineal (E120)', 'haram', 'Colour', 'Red colour from crushed cochineal insects. Most scholars do not allow eating insects.', ['e120', 'cochineal', 'carminic acid', 'cochineal extract', 'carmoisine is different - see e122']),
  I('shellac', 'Shellac (E904)', 'mushbooh', 'Glazing', 'Resin secreted by the lac insect. Many scholars permit it as a non-flesh secretion; others avoid it.', ['e904', 'confectioner\'s glaze', 'lac resin']),
  I('cysteine', 'L-cysteine (E920)', 'mushbooh', 'Improver', 'Dough conditioner that can be made from feathers, hair or microbial fermentation.', ['e920', 'l cysteine', 'l-cysteine hydrochloride']),
  I('rennet', 'Rennet', 'mushbooh', 'Enzyme', 'Animal rennet comes from a calf stomach; halal only if the calf was slaughtered Islamically. Microbial and plant rennet are halal.', ['animal rennet', 'calf rennet', 'rennin', 'chymosin']),
  I('microbial-rennet', 'Microbial / plant rennet', 'halal', 'Enzyme', 'Produced by fermentation or from plants, no animal origin.', ['microbial rennet', 'vegetable rennet', 'fermentation produced chymosin']),
  I('pepsin', 'Pepsin', 'mushbooh', 'Enzyme', 'Stomach enzyme, usually porcine. Avoid unless declared halal.', ['porcine pepsin']),
  I('lipase', 'Lipase', 'mushbooh', 'Enzyme', 'Enzyme often of animal (including pig) origin; can also be microbial.', ['animal lipase']),
  I('glycerol', 'Glycerol / Glycerin (E422)', 'mushbooh', 'Humectant', 'Can come from plant oil or animal fat. Halal if vegetable or certified.', ['e422', 'glycerin', 'glycerine', 'vegetable glycerin', 'monopropylene glycol is different']),
  I('fatty-acids', 'Fatty acids & mono/diglycerides (E471)', 'mushbooh', 'Emulsifier', 'Fat-derived; halal only when the fat is vegetable or from halal slaughter.', ['e471', 'mono and diglycerides', 'monoglycerides', 'diglycerides', 'e472', 'e473', 'e474', 'e475', 'e476', 'e477', 'e479']),
  I('stearic', 'Stearic acid / stearates (E570)', 'mushbooh', 'Anti-caking', 'Usually plant or animal fat derived; the origin decides.', ['e570', 'magnesium stearate', 'calcium stearate', 'sodium stearoyl lactylate', 'e481', 'e482']),
  I('polysorbates', 'Polysorbates (E432-E436)', 'mushbooh', 'Emulsifier', 'Built on fatty acids that may be animal derived.', ['e432', 'e433', 'e434', 'e435', 'e436', 'polysorbate 80', 'polysorbate 20']),
  I('sorbitan', 'Sorbitan esters (E491-E495)', 'mushbooh', 'Emulsifier', 'Fatty acid esters; source of the fat decides.', ['e491', 'e492', 'e493', 'e494', 'e495']),
  I('bone-char', 'Bone char / animal charcoal', 'mushbooh', 'Processing aid', 'Used to refine sugar and some colours; may come from cattle bones.', ['bone charcoal', 'animal charcoal', 'e153', 'vegetable carbon']),
  I('isinglass', 'Isinglass', 'mushbooh', 'Fining', 'Fish bladder used to clear drinks. Fish is halal, but some avoid it in drinks.', ['fish gelatine']),
  I('whey', 'Whey', 'mushbooh', 'Dairy', 'A cheese by-product; carries the same rennet question as the cheese it came from.', ['whey powder', 'whey protein', 'whey concentrate']),
  I('cheese', 'Cheese', 'mushbooh', 'Dairy', 'Rennet in most European cheeses can be animal based; look for microbial rennet or halal certification.', ['hard cheese', 'parmesan', 'gouda', 'cheddar', 'emmental']),
  I('milk', 'Milk & cream', 'halal', 'Dairy', 'Milk from halal animals is permissible.', ['cream', 'skimmed milk', 'whole milk', 'butterfat', 'milk fat', 'milk powder', 'skimmed milk powder', 'whole milk powder', 'milk solids', 'dried milk', 'milk protein']),
  I('butter', 'Butter / ghee', 'halal', 'Dairy', 'Dairy fat from cattle, sheep or goats is permissible.', ['ghee', 'butter oil', 'clarified butter']),
  I('lactose', 'Lactose', 'halal', 'Dairy', 'Milk sugar, permissible.', ['milk sugar']),
  I('eggs', 'Eggs', 'halal', 'Animal', 'Eggs of permissible birds are halal.', ['egg white', 'egg yolk', 'albumen', 'dried egg']),
  I('honey', 'Honey', 'halal', 'Sweetener', 'Explicitly permitted in the Quran.', ['bee honey']),
  I('beeswax', 'Beeswax (E901)', 'halal', 'Glazing', 'A secretion of bees, generally accepted as permissible.', ['e901', 'white beeswax', 'yellow beeswax']),
  I('lanolin', 'Lanolin', 'halal', 'Cosmetic', 'Sheep wool fat; wool is not najis, so it is generally accepted.', ['wool fat', 'wool grease']),

  // ---------- Alcohol & intoxicants ----------
  I('ethanol', 'Ethanol / alcohol', 'haram', 'Solvent', 'Alcohol that intoxicates is khamr and forbidden as a drink or additive in intoxicating quantity.', ['alcohol', 'ethyl alcohol', 'e1510', 'drinking alcohol']),
  I('wine', 'Wine / beer / spirits', 'haram', 'Alcohol', 'Intoxicating drinks are forbidden, including as flavour.', ['rum', 'beer', 'brandy', 'liqueur', 'cognac', 'whisky', 'vodka', 'rum flavouring']),
  I('vanilla-extract', 'Vanilla extract', 'mushbooh', 'Flavour', 'Most extract is steeped in alcohol. Vanilla flavouring, paste or pods avoid the issue.', ['vanilla essence', 'vanilla flavouring is fine']),
  I('vinegar', 'Vinegar', 'halal', 'Acid', 'The majority allow wine vinegar because the alcohol has turned to acid; some avoid it.', ['wine vinegar', 'spirit vinegar', 'balsamic vinegar']),
  I('soy-sauce', 'Soy sauce', 'halal', 'Condiment', 'Naturally brewed soy sauce contains only traces of alcohol; the majority consider it permissible.', ['shoyu', 'tamari']),
  I('cochineal-spirit', 'Flavouring carriers (alcohol based)', 'mushbooh', 'Flavour', 'Some liquid flavourings and colours use alcohol as a carrier solvent.', ['flavouring carrier']),

  // ---------- Colours ----------
  I('e100', 'Curcumin (E100)', 'halal', 'Colour', 'Plant extract of turmeric.', ['curcumin']),
  I('e101', 'Riboflavin (E101)', 'halal', 'Colour', 'Vitamin B2, normally produced by fermentation.', ['riboflavin', 'vitamin b2']),
  I('e102', 'Tartrazine (E102)', 'halal', 'Colour', 'Synthetic yellow dye, no animal origin.', ['tartrazine', 'yellow 5']),
  I('e104', 'Quinoline yellow (E104)', 'halal', 'Colour', 'Synthetic dye.', ['quinoline yellow']),
  I('e110', 'Sunset yellow (E110)', 'halal', 'Colour', 'Synthetic dye.', ['sunset yellow', 'yellow 6']),
  I('e122', 'Azorubine (E122)', 'halal', 'Colour', 'Synthetic red dye, unrelated to carmine.', ['azorubine', 'carmoisine']),
  I('e124', 'Ponceau 4R (E124)', 'halal', 'Colour', 'Synthetic dye.', ['ponceau 4r']),
  I('e127', 'Erythrosine (E127)', 'halal', 'Colour', 'Synthetic dye.', ['erythrosine', 'red 3']),
  I('e129', 'Allura red (E129)', 'halal', 'Colour', 'Synthetic dye.', ['allura red', 'red 40']),
  I('e131', 'Patent blue V (E131)', 'halal', 'Colour', 'Synthetic dye.', ['patent blue']),
  I('e132', 'Indigotine (E132)', 'halal', 'Colour', 'Synthetic dye.', ['indigotine', 'indigo carmine']),
  I('e133', 'Brilliant blue (E133)', 'halal', 'Colour', 'Synthetic dye.', ['brilliant blue', 'blue 1']),
  I('e140', 'Chlorophylls (E140)', 'halal', 'Colour', 'Plant pigment.', ['chlorophyll']),
  I('e150', 'Caramel colour (E150a-d)', 'halal', 'Colour', 'Heated sugar; no animal input in the standard grades.', ['caramel colour', 'e150a', 'e150b', 'e150c', 'e150d', 'plain caramel']),
  I('e160', 'Carotenes & paprika (E160a-f)', 'halal', 'Colour', 'Plant pigments.', ['carotene', 'beta carotene', 'e160a', 'paprika extract', 'e160c', 'annatto', 'e160b', 'lycopene', 'e160d']),
  I('e162', 'Beetroot red (E162)', 'halal', 'Colour', 'Plant extract.', ['beetroot red', 'betanin']),
  I('e163', 'Anthocyanins (E163)', 'halal', 'Colour', 'Plant pigments from berries and grapes.', ['anthocyanins']),
  I('e170', 'Calcium carbonate (E170)', 'halal', 'Colour', 'Mineral.', ['calcium carbonate', 'chalk']),
  I('e171', 'Titanium dioxide (E171)', 'halal', 'Colour', 'Mineral white pigment.', ['titanium dioxide']),
  I('e172', 'Iron oxides (E172)', 'halal', 'Colour', 'Mineral pigments.', ['iron oxide']),
  I('e175', 'Gold (E175)', 'halal', 'Colour', 'Edible gold; gold itself is not forbidden.', ['edible gold']),

  // ---------- Preservatives ----------
  I('e200', 'Sorbic acid & sorbates (E200-E203)', 'halal', 'Preservative', 'Synthetic preservative.', ['sorbic acid', 'e200', 'e202', 'potassium sorbate', 'e203', 'calcium sorbate']),
  I('e210', 'Benzoates (E210-E219)', 'halal', 'Preservative', 'Synthetic preservative.', ['benzoic acid', 'e210', 'e211', 'sodium benzoate', 'e212', 'e218', 'e219']),
  I('e220', 'Sulphites (E220-E228)', 'halal', 'Preservative', 'Inorganic preservative.', ['sulphur dioxide', 'e220', 'e221', 'e223', 'e224', 'sodium metabisulphite', 'e228']),
  I('e234', 'Nisin (E234)', 'mushbooh', 'Preservative', 'Antibiotic produced in milk; the milk base is not an issue, but some prefer to verify.', ['nisin']),
  I('e235', 'Natamycin (E235)', 'halal', 'Preservative', 'Fermentation product.', ['natamycin', 'pimaricin']),
  I('e249', 'Nitrites & nitrates (E249-E252)', 'halal', 'Preservative', 'Inorganic salts.', ['potassium nitrite', 'e249', 'sodium nitrite', 'e250', 'e251', 'e252', 'sodium nitrate']),
  I('e260', 'Acetic acid (E260)', 'halal', 'Acid', 'Synthetic or fermented acid.', ['acetic acid', 'e260']),

  // ---------- Antioxidants ----------
  I('e300', 'Ascorbic acid (E300-E302)', 'halal', 'Antioxidant', 'Vitamin C, synthetic or plant based.', ['ascorbic acid', 'e300', 'e301', 'sodium ascorbate', 'e302', 'vitamin c']),
  I('e304', 'Ascorbyl palmitate (E304)', 'mushbooh', 'Antioxidant', 'Fatty acid ester; the fat may be animal.', ['ascorbyl palmitate']),
  I('e306', 'Tocopherols (E306-E309)', 'halal', 'Antioxidant', 'Vitamin E, normally from vegetable oil.', ['tocopherol', 'e306', 'e307', 'e308', 'e309', 'vitamin e']),
  I('e320', 'BHA / BHT (E320-E321)', 'halal', 'Antioxidant', 'Synthetic antioxidant.', ['bha', 'bht', 'e320', 'e321']),
  I('e322', 'Lecithin (E322)', 'halal', 'Emulsifier', 'Almost always soy or sunflower lecithin, which is permissible.', ['lecithin', 'soya lecithin', 'sunflower lecithin']),
  I('e330', 'Citric acid & citrates (E330-E333)', 'halal', 'Acid', 'Fermentation acid, no animal input.', ['citric acid', 'e330', 'e331', 'e332', 'e333', 'sodium citrate']),
  I('e338', 'Phosphoric acid & phosphates (E338-E343)', 'halal', 'Acid', 'Mineral acid and salts.', ['phosphoric acid', 'e338', 'e339', 'e340', 'e341', 'e343']),
  I('e385', 'EDTA (E385)', 'halal', 'Antioxidant', 'Synthetic chelating agent.', ['edta', 'calcium disodium edta']),

  // ---------- Thickeners, gums, stabilisers ----------
  I('e400', 'Alginates (E400-E405)', 'halal', 'Thickener', 'From brown seaweed.', ['alginic acid', 'e400', 'sodium alginate', 'e401', 'e405']),
  I('e406', 'Agar (E406)', 'halal', 'Thickener', 'Seaweed based, a common vegetarian gelatin substitute.', ['agar', 'agar agar']),
  I('e407', 'Carrageenan (E407)', 'halal', 'Thickener', 'Red seaweed extract.', ['carrageenan', 'e407']),
  I('e410', 'Locust bean & guar gum (E410-E412)', 'halal', 'Thickener', 'Plant seed gums.', ['locust bean gum', 'e410', 'guar gum', 'e412', 'tara gum', 'e417']),
  I('e414', 'Gum arabic (E414)', 'halal', 'Thickener', 'Tree sap.', ['gum arabic', 'acacia gum']),
  I('e415', 'Xanthan gum (E415)', 'halal', 'Thickener', 'Fermentation gum.', ['xanthan gum', 'e415']),
  I('e418', 'Gellan gum (E418)', 'halal', 'Thickener', 'Fermentation gum.', ['gellan gum']),
  I('e420', 'Sorbitol & mannitol (E420-E421)', 'halal', 'Sweetener', 'Sugar alcohols, plant derived.', ['sorbitol', 'e420', 'mannitol', 'e421', 'maltitol', 'e965', 'xylitol', 'e967', 'erythritol', 'e968', 'isomalt', 'e953']),
  I('e440', 'Pectin (E440)', 'halal', 'Thickener', 'Fruit based gelling agent.', ['pectin', 'e440']),
  I('e450', 'Phosphates in bakery (E450-E452)', 'halal', 'Stabiliser', 'Mineral salts.', ['e450', 'e451', 'e452', 'sodium phosphates']),
  I('e460', 'Cellulose & derivatives (E460-E469)', 'halal', 'Thickener', 'Plant fibre.', ['cellulose', 'e460', 'e461', 'methylcellulose', 'e464', 'e466', 'e468', 'carboxymethyl cellulose', 'e469']),
  I('e440b', 'Amidated pectin (E440ii)', 'halal', 'Thickener', 'Fruit derived.', ['amidated pectin']),

  // ---------- Anti-caking & minerals ----------
  I('e500', 'Carbonates (E500-E505)', 'halal', 'Anti-caking', 'Minerals.', ['sodium bicarbonate', 'e500', 'baking soda', 'e501', 'e503', 'e504', 'e505']),
  I('e507', 'Hydrochloric acid & sulphates (E507-E517)', 'halal', 'Acid', 'Minerals.', ['e507', 'e511', 'magnesium chloride', 'e513', 'e514', 'e515', 'e516', 'e517']),
  I('e520', 'Aluminium salts (E520-E523)', 'halal', 'Stabiliser', 'Minerals.', ['e520', 'e521', 'e522', 'e523']),
  I('e524', 'Sodium hydroxide (E524)', 'halal', 'Acidity regulator', 'Mineral base.', ['sodium hydroxide', 'e524', 'e525', 'e526', 'e527', 'e528', 'e529']),
  I('e535', 'Ferrocyanides (E535-E538)', 'halal', 'Anti-caking', 'Minerals.', ['e535', 'e536', 'e538']),
  I('e551', 'Silicon dioxide (E551)', 'halal', 'Anti-caking', 'Mineral.', ['silicon dioxide', 'silica', 'e551', 'e552', 'e553']),
  I('e575', 'Glucono-delta-lactone (E575)', 'halal', 'Acidity regulator', 'Fermentation product.', ['glucono delta lactone', 'e575']),

  // ---------- Flavour enhancers ----------
  I('e620', 'Glutamates (E620-E625)', 'halal', 'Flavour enhancer', 'Fermentation produced.', ['monosodium glutamate', 'msg', 'e621', 'e620', 'e622', 'e623', 'e624', 'e625']),
  I('e626', 'Ribonucleotides (E626-E629)', 'halal', 'Flavour enhancer', 'Usually yeast or fermentation derived.', ['e626', 'e627', 'disodium guanylate', 'e628', 'e629', 'disodium inosinate']),
  I('e630', 'Inosinate blends (E630-E635)', 'mushbooh', 'Flavour enhancer', 'Can be made from meat or fish extract in some regions.', ['e630', 'e631', 'e632', 'e633', 'e634', 'e635']),
  I('e636', 'Maltol (E636-E637)', 'halal', 'Flavour enhancer', 'Synthetic.', ['maltol', 'ethyl maltol']),

  // ---------- Waxes & glazing ----------
  I('e900', 'Anti-foaming agents (E900-E908)', 'halal', 'Glazing', 'Synthetic silicones and waxes.', ['e900', 'dimethyl polysiloxane', 'e905', 'microcrystalline wax']),
  I('e902', 'Candelilla wax (E902)', 'halal', 'Glazing', 'Plant wax.', ['candelilla wax']),
  I('e903', 'Carnauba wax (E903)', 'halal', 'Glazing', 'Plant wax.', ['carnauba wax', 'e903']),

  // ---------- Sweeteners ----------
  I('e950', 'Intense sweeteners (E950-E962)', 'halal', 'Sweetener', 'Synthetic or plant derived, no animal input.', ['aspartame', 'e951', 'acesulfame k', 'e950', 'sucralose', 'e955', 'saccharin', 'e954', 'steviol glycosides', 'e960', 'stevia', 'neotame', 'e961', 'cyclamate', 'e952', 'thaumatin', 'e957']),
  I('e1105', 'Lysozyme (E1105)', 'mushbooh', 'Preservative', 'Enzyme from egg white; egg is halal, so most accept it, but it is animal derived.', ['lysozyme']),
  I('e1200', 'Polydextrose (E1200)', 'halal', 'Bulking agent', 'Synthetic carbohydrate.', ['polydextrose', 'e1201', 'e1202']),
  I('e1400', 'Modified starches (E1400-E1452)', 'halal', 'Thickener', 'Plant starch derivatives.', ['modified starch', 'e1400', 'e1412', 'e1422', 'e1442', 'e1450']),
  I('e1505', 'Triethyl citrate (E1505)', 'halal', 'Solvent', 'Synthetic.', ['triethyl citrate']),
  I('e1520', 'Propylene glycol (E1520)', 'halal', 'Humectant', 'Synthetic, not the same as glycerol.', ['propylene glycol', 'e1520', 'propanediol']),

  // ---------- Generic label wording ----------
  I('natural-flavouring', 'Natural flavouring', 'mushbooh', 'Flavour', 'An umbrella term that can hide animal or alcohol based components.', ['natural flavour', 'natural flavor', 'natural flavouring', 'flavourings', 'flavoring', 'flavouring']),
  I('emulsifier', 'Unspecified emulsifier', 'mushbooh', 'Emulsifier', 'Emulsifiers are often fat based, and the fat may be animal.', ['emulsifiers', 'stabiliser', 'stabilizer']),
  I('mono', 'E471 without source', 'mushbooh', 'Emulsifier', 'Mono- and diglycerides are the most common hidden animal-fat additive.', ['mono- and diglycerides of fatty acids']),
  I('spices', 'Spices & herbs', 'halal', 'Seasoning', 'Plant based.', ['spice', 'spices', 'herbs', 'pepper', 'paprika', 'cumin', 'coriander', 'cinnamon']),
  I('salt', 'Salt', 'halal', 'Seasoning', 'Mineral.', ['sea salt', 'table salt', 'sodium chloride']),
  I('sugar', 'Sugar', 'halal', 'Sweetener', 'Plant derived. Bone char refining is used in some countries; most scholars still permit it.', ['cane sugar', 'beet sugar', 'sucrose', 'glucose', 'fructose', 'dextrose', 'corn syrup', 'glucose syrup', 'invert sugar', 'glucose-fructose syrup', 'fructose-glucose syrup', 'high fructose corn syrup', 'maltodextrin']),
  I('flour', 'Flour & grains', 'halal', 'Grain', 'Plant based.', ['wheat flour', 'rice', 'oats', 'barley', 'maize', 'corn', 'semolina', 'starch']),
  I('oils', 'Vegetable oils', 'halal', 'Fat', 'Plant oils are permissible.', ['sunflower oil', 'rapeseed oil', 'olive oil', 'palm oil', 'coconut oil', 'soya oil', 'canola oil', 'vegetable oil', 'vegetable fat', 'vegetable fats', 'palm fat', 'shea oil']),
  I('water', 'Water', 'halal', 'Base', 'Permissible.', ['spring water', 'mineral water']),
  I('cocoa', 'Cocoa & chocolate', 'halal', 'Ingredient', 'Cocoa is plant based. Check the added fats and emulsifiers in the chocolate.', ['cocoa mass', 'cocoa butter', 'cocoa powder', 'chocolate', 'dark chocolate']),
  I('vanilla', 'Vanilla flavour / pods', 'halal', 'Flavour', 'Vanilla flavouring without alcohol is permissible.', ['vanilla flavour', 'vanilla flavor', 'vanilla bean', 'vanillin', 'natural vanilla flavouring', 'natural vanilla flavoring', 'vanilla flavouring', 'vanilla flavoring', 'vanilla aroma']),
  I('yeast', 'Yeast', 'halal', 'Raising agent', 'Microorganism, permissible.', ['baker\'s yeast', 'yeast extract']),
  I('gelatin-free', 'Pectin / agar gelling', 'halal', 'Thickener', 'Plant gelling agents used instead of gelatin.', ['gelling agent pectin']),
  I('carmine-alt', 'Beetroot or paprika colour', 'halal', 'Colour', 'Plant based red colours, a safe substitute for carmine.', ['red beet concentrate']),
];

export const CATEGORIES = [...new Set(INGREDIENTS.map(i => i.category))].sort();

// Fast lookup: id, alias and E-number maps
export const BY_ID = new Map(INGREDIENTS.map(i => [i.id, i]));
import { LANG_ALIASES } from './languages.js';

export const ALIAS_MAP = new Map();
for (const item of INGREDIENTS) {
  ALIAS_MAP.set(item.name.toLowerCase(), item);
  for (const a of item.aliases) ALIAS_MAP.set(a.toLowerCase(), item);
}
const byId = new Map(INGREDIENTS.map(i => [i.id, i]));
for (const [term, id] of Object.entries(LANG_ALIASES)) {
  const item = byId.get(id);
  if (item && !ALIAS_MAP.has(term)) ALIAS_MAP.set(term, item);
}
