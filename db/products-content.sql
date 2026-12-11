-- Product content for the demo. Run once in Supabase > SQL Editor. Safe to run twice.
-- 1. Longer descriptions and a stock for the 20 products with photos
-- 2. Two of them sold out
-- 3. 20 new products (40 in all). They have no photo yet, so the site shows the illustration
-- Afterwards: npm run index-products, so the search knows the new products and descriptions

-- 1. Descriptions and stock (matched on the photo, so the ids do not matter)
update public.products p set description = v.description, stock = v.stock
from (values
  ('/images/arc-floor-lamp.jpg', 'A tall arc lamp that reaches over the sofa or reading chair, so the light lands where you need it. The marble base keeps it steady, and the soft fabric shade gives a warm, even glow. Height 190 cm, E27 bulb, cable with a foot switch.', 8),
  ('/images/dome-desk-lamp.jpg', 'A small dome lamp for the desk or the bedside table. The shade tilts so you can aim the light at your work or soften it towards the wall. Powder-coated metal, E14 bulb, 1.8 m fabric cable.', 14),
  ('/images/pebble-table-lamp.jpg', 'A rounded table lamp with a base shaped like a smooth river stone. The linen shade spreads a calm, low light that makes a room feel finished in the evening. Height 42 cm, E27 bulb.', 11),
  ('/images/woven-pendant.jpg', 'A hand-woven pendant that throws a soft pattern of light and shadow on the walls. Light enough to hang over the dining table, large enough to be the room''s focal point. Diameter 50 cm, E27 bulb, ceiling cup included.', 9),
  ('/images/birch-side-table.jpg', 'A light birch side table with rounded edges, sized for a coffee cup, a book and a small lamp. Treated with a matt oil that brings out the grain and keeps the wood easy to wipe clean. Height 52 cm, diameter 45 cm.', 12),
  ('/images/elm-coffee-table.jpg', 'A low coffee table in solid elm, where every top shows its own grain and knots. The thick legs and soft corners give it a calm, sturdy look in the middle of the room. 110 × 60 cm, height 40 cm.', 6),
  ('/images/oak-lounge-chair.jpg', 'A deep lounge chair with a frame of solid oak and a loose, padded seat cushion. Low enough to sink into with a book, firm enough to sit in for hours. The cover can be removed and washed at 40 °C.', 5),
  ('/images/pine-dining-chair.jpg', 'A simple dining chair in waxed pine with a curved back that supports you through a long dinner. Stackable two by two and light enough to move around the table. Seat height 45 cm.', 16),
  ('/images/cotton-cushion.jpg', 'A soft cushion cover in washed organic cotton with a hidden zip. The textured weave gives the sofa or bed a relaxed, lived-in look. 50 × 50 cm, filling sold separately, washable at 40 °C.', 25),
  ('/images/linen-throw.jpg', 'A light throw in stone-washed linen that gets softer every time it is washed. Warm enough for a cool evening and airy enough for summer nights. 130 × 170 cm, with frayed edges.', 10),
  ('/images/striped-runner.jpg', 'A flat-woven runner with calm stripes for the hallway, the kitchen or beside the bed. The tight weave makes it durable and easy to vacuum. 70 × 200 cm, cotton and jute.', 13),
  ('/images/wool-blanket.jpg', 'A thick blanket in soft wool that keeps you warm on the sofa all winter. The herringbone pattern and the stitched edges are made to last for years. 140 × 200 cm, air it outside instead of washing.', 7),
  ('/images/brass-vase.jpg', 'A slim vase in solid brass that slowly gets a deeper, warmer tone over time. Beautiful on its own, or with a single branch or a few dried stems. Height 28 cm, watertight inside.', 15),
  ('/images/ceramic-incense-holder.jpg', 'A small ceramic incense holder, glazed by hand so each piece is a little different. It catches the ash and gives a quiet moment of calm to any shelf. Diameter 10 cm, fits standard sticks.', 30),
  ('/images/oak-candle-holder.jpg', 'A candle holder turned from a single piece of oak, made for one thick block candle. Group two or three of different heights for a warm, cosy table. Height 12 cm, for candles up to 7 cm wide.', 22),
  ('/images/glass-carafe.jpg', 'A mouth-blown glass carafe with a cork stopper, perfect for water, cold brew or juice on the table. Holds 1 litre and fits in the fridge door. Wash the glass by hand.', 18),
  ('/images/dinner-plate.jpg', 'A stoneware dinner plate with a speckled glaze and a slightly raised edge. Heavy enough to feel solid, and safe in the dishwasher and microwave. Diameter 27 cm.', 40),
  ('/images/speckled-mug.jpg', 'A generous mug in speckled stoneware with a thick handle that is easy to hold. Keeps your coffee or tea warm a little longer. Holds 350 ml, dishwasher safe.', 35),
  ('/images/stoneware-bowl.jpg', 'A deep stoneware bowl for breakfast, soup or a big salad. The glaze stops just above the foot, so you can feel the raw clay. Diameter 16 cm, dishwasher safe.', 28),
  ('/images/tea-pot.jpg', 'A round teapot in matt stoneware with a removable steel strainer for loose-leaf tea. The short spout pours without dripping. Holds 1 litre, wash by hand.', 9)
) as v(image_url, description, stock)
where p.image_url = v.image_url;

-- 2. Two products sold out (two products with photos, never the first ones the tests use)
update public.products set stock = 0
where image_url in ('/images/woven-pendant.jpg', '/images/linen-throw.jpg');

-- 3. Twenty new products, four in each category. Skipped if a product with the same name exists
insert into public.products (name, description, material, price, stock, category, image_url)
select v.name, v.description, v.material, v.price, v.stock, v.category, ''
from (values
  ('Linen Shade Wall Light', 'A wall light with a pleated linen shade that gives a soft, indirect glow. Mount it beside the bed or the sofa to free up the table. Plug-in cable with a switch, E14 bulb.', 'Linen and brass', 990, 10, 'lighting'),
  ('Rattan Floor Lamp', 'A floor lamp with a hand-woven rattan shade on a slim black stand. It throws a warm, patterned light that brings summer feeling into the room. Height 150 cm, E27 bulb.', 'Rattan and metal', 1790, 6, 'lighting'),
  ('Ceramic Bedside Lamp', 'A small bedside lamp with a glazed ceramic base and a cream fabric shade. Just enough light to read by without waking anyone. Height 36 cm, E14 bulb.', 'Ceramic and cotton', 690, 15, 'lighting'),
  ('Brass Reading Lamp', 'A reading lamp in brushed brass with an adjustable arm and head. Put it next to the armchair and aim the light right at your book. Height 130 cm, E27 bulb.', 'Brass', 1490, 7, 'lighting'),
  ('Walnut Bookshelf', 'A low bookshelf in walnut veneer with three open shelves. Room for books, records and plants, and a top that works as a sideboard. 120 × 30 cm, height 80 cm.', 'Walnut veneer', 3490, 4, 'furniture'),
  ('Bouclé Accent Chair', 'A rounded accent chair covered in soft bouclé, with a curved back that hugs you. It adds texture and warmth to a reading corner or bedroom. Seat height 42 cm.', 'Bouclé and oak', 3990, 5, 'furniture'),
  ('Oak Bench', 'A simple bench in solid oak for the hallway, at the foot of the bed or by the dining table. Seats two adults and can hold shoes or baskets underneath. 120 cm long.', 'Solid oak', 2290, 8, 'furniture'),
  ('Rattan Bar Stool', 'A bar stool with a woven rattan seat and a metal footrest. Light, comfortable and made for the kitchen island. Seat height 65 cm.', 'Rattan and metal', 1290, 12, 'furniture'),
  ('Velvet Cushion', 'A cushion cover in soft cotton velvet that changes tone in the light. A cosy contrast to linen and wool on the sofa. 45 × 45 cm, filling sold separately.', 'Cotton velvet', 290, 24, 'textiles'),
  ('Jute Rug', 'A hand-woven rug in natural jute with a chunky texture. It brings warmth and structure to the living room or the bedroom. 160 × 230 cm.', 'Jute', 1990, 6, 'textiles'),
  ('Waffle Bath Towel', 'A light, quick-drying bath towel in waffle-weave cotton. It gets softer with every wash and dries fast between showers. 70 × 140 cm, washable at 60 °C.', 'Organic cotton', 249, 30, 'textiles'),
  ('Linen Bedding Set', 'A bedding set in washed linen that keeps you cool in summer and warm in winter. Includes one duvet cover and two pillowcases. 150 × 210 cm and 50 × 60 cm.', 'Washed linen', 1290, 9, 'textiles'),
  ('Terracotta Planter', 'A planter in raw terracotta that lets the soil breathe, with a drainage hole and a saucer. Made for herbs, olive trees and other plants that like a dry pot. Diameter 24 cm.', 'Terracotta', 349, 20, 'decor'),
  ('Round Wall Mirror', 'A round mirror with a thin frame in brushed brass. It brings light into a small hallway and makes the room feel bigger. Diameter 60 cm, hanging hook included.', 'Glass and brass', 1190, 8, 'decor'),
  ('Marble Bookends', 'A pair of heavy bookends in polished marble. They keep your favourite books in place and look good on their own on a shelf. 12 cm high, sold as a pair.', 'Marble', 590, 14, 'decor'),
  ('Dried Flower Bouquet', 'A bouquet of dried pampas, bunny tails and wheat in soft, natural tones. It lasts for years without water. About 60 cm tall.', 'Dried flowers', 399, 16, 'decor'),
  ('Linen Napkin Set', 'Four napkins in stone-washed linen that make every dinner feel a little more special. They get softer with each wash and need no ironing. 45 × 45 cm, set of four.', 'Washed linen', 349, 25, 'tableware'),
  ('Glass Tumblers', 'A set of four tumblers in recycled glass with a light green tone. Sturdy enough for every day and nice enough for guests. Holds 300 ml, dishwasher safe.', 'Recycled glass', 299, 30, 'tableware'),
  ('Olive Wood Board', 'A serving board cut from a single piece of olive wood, with a natural edge. Use it for bread, cheese or as a calm base on the table. 40 × 20 cm, oil it now and then.', 'Olive wood', 449, 12, 'tableware'),
  ('Ceramic Serving Bowl', 'A wide serving bowl in glazed ceramic for salads, pasta or fruit. The soft white glaze lets the colours of the food stand out. Diameter 28 cm, dishwasher safe.', 'Ceramic', 549, 10, 'tableware')
) as v(name, description, material, price, stock, category)
where not exists (select 1 from public.products p where p.name = v.name);

-- Check: 40 products, 2 sold out
select count(*) as products, count(*) filter (where stock = 0) as sold_out from public.products;
