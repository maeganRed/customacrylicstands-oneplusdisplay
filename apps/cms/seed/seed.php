<?php
/**
 * OPD headless CMS seed data.
 *
 * Run from anywhere inside WordPress with:
 *   wp --path=/var/www/opd-wp --allow-root eval-file apps/cms/seed/seed.php
 *
 * Idempotent: terms are matched by slug and products by post_name, so the
 * script can be re-run on staging/production without creating duplicates.
 * Content is copied verbatim from src/data/products.ts and src/data/categories.ts.
 * The spec note is intentionally empty: the Astro front end then uses the
 * global default from src/data/productPage.ts, exactly as it does today.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit( 1 );
}

/** Create or update a term and return its ID. */
function opd_seed_term( $taxonomy, $slug, $name, $description ) {
	$existing = get_term_by( 'slug', $slug, $taxonomy );
	$args     = array(
		'name'        => $name,
		'slug'        => $slug,
		'description' => $description,
	);

	if ( $existing ) {
		$result = wp_update_term( $existing->term_id, $taxonomy, $args );
		return is_wp_error( $result ) ? 0 : (int) $result['term_id'];
	}

	$result = wp_insert_term( $name, $taxonomy, $args );
	return is_wp_error( $result ) ? 0 : (int) $result['term_id'];
}

/** Turn "Label: Value" strings into the label/value pairs stored in meta. */
function opd_seed_specs( $lines ) {
	$rows = array();
	foreach ( $lines as $line ) {
		$parts = explode( ':', $line, 2 );
		$rows[] = array(
			'label' => trim( $parts[0] ),
			'value' => isset( $parts[1] ) ? trim( $parts[1] ) : '',
		);
	}
	return $rows;
}

/** Create or update one product and all of its meta / term assignments. */
function opd_seed_product( $data ) {
	$existing = get_page_by_path( $data['slug'], OBJECT, 'product' );
	$postarr  = array(
		'post_type'    => 'product',
		'post_status'  => 'publish',
		'post_title'   => $data['h1'],
		'post_name'    => $data['slug'],
		'post_excerpt' => $data['description'],
		'post_content' => '',
	);

	if ( $existing ) {
		$postarr['ID'] = $existing->ID;
		$post_id       = wp_update_post( $postarr, true );
	} else {
		$post_id = wp_insert_post( $postarr, true );
	}

	if ( is_wp_error( $post_id ) ) {
		echo 'ERROR product ' . $data['slug'] . ': ' . $post_id->get_error_message() . "\n";
		return 0;
	}

	$meta = array(
		/* A. fact card */
		'opd_cn_name'          => $data['cn_name'],
		'opd_keywords'         => $data['keywords'],
		'opd_buyer'            => $data['buyer'],
		'opd_look'             => $data['overview'],
		'opd_put_inside'       => $data['put_inside'],
		'opd_special'          => $data['special'],
		'opd_differentiator'   => $data['differentiator'],
		'opd_objection'        => $data['objection'],

		/* B. copy */
		'opd_h1'               => $data['h1'],
		'opd_meta_title'       => $data['meta_title'],
		'opd_meta_description' => $data['meta_description'],
		'opd_description'      => $data['description'],
		'opd_highlights'       => $data['highlights'],
		'opd_features'         => $data['features'],
		'opd_specs'            => opd_seed_specs( $data['specs'] ),
		'opd_spec_note'        => '',
		'opd_faqs'             => $data['faqs'],

		/* C. media - no media items are seeded into a fresh local install */
		'opd_gallery'          => array(),
	);

	foreach ( $meta as $key => $value ) {
		update_post_meta( $post_id, $key, $value );
	}

	wp_set_object_terms( $post_id, array( $data['category_term_id'] ), 'product_category', false );
	wp_set_object_terms( $post_id, $data['industry_term_ids'], 'industry', false );

	return (int) $post_id;
}

/* ------------------------------------------------------------------------- *
 * src/data/categories.ts - 8 display types (group: style)
 * ------------------------------------------------------------------------- */
$opd_styles = array(
	array( 'floor-standing-displays', 'Floor-Standing Displays', 'Freestanding acrylic and PVC floor display stands for in-aisle promotions, product launches and full-range merchandising — built to your shelf load and store spec.' ),
	array( 'countertop-displays', 'Countertop Displays', 'Compact acrylic countertop display stands for checkout impulse buys, testers and sample trays — sized to your counter depth and product pack.' ),
	array( 'pegboard-hook-displays', 'Pegboard & Hook Displays', 'Pegboard and hook display stands for sachets, accessories and blister packs — cut to your hook pitch and product weight.' ),
	array( 'collectible-toy-display-cases', 'Collectible & Toy Display Cases', 'Lockable acrylic display cases for figurines, model kits, blind boxes and trading cards — clear fronts, dust-free shelves and rear restocking.' ),
	array( 'led-lighted-displays', 'LED & Lighted Displays', 'LED-lit acrylic display stands with edge-lit panels or backlit headers — for premium packaging that has to read from the aisle.' ),
	array( 'spinner-rotating-displays', 'Spinner & Rotating Displays', 'Spinner racks, carousels and motorized turntables that show every side of a product from one spot.' ),
	array( 'custom-acrylic-displays', 'Custom Acrylic Displays', 'Custom acrylic display stands cut, bent and diamond-polished around your product — clear, frosted, black or color-matched, MOQ 100 sets.' ),
	array( 'pvc-foam-board-displays', 'PVC Foam Board Displays', 'Printed PVC foam board display stands for seasonal promotions and retail rollouts — full-color UV print, flat-packed to cut freight.' ),
);

/* ------------------------------------------------------------------------- *
 * src/data/categories.ts - 8 industries (group: industry)
 * ------------------------------------------------------------------------- */
$opd_industries = array(
	array( 'cosmetic-displays', 'Cosmetics & Beauty Displays', 'Acrylic lipstick and perfume step risers, back-panel skincare stands and tester stations, plus PVC foam board beauty promo floor stands — built for beauty halls, travel retail and department stores.' ),
	array( 'vape-cbd-displays', 'Vape, CBD & Smoke Shop Displays', 'Lockable acrylic countertop cases, LED multi-tier vape juice racks and PVC counter pushers for age-restricted counters, vape shops and smoke shops.' ),
	array( 'food-bakery-displays', 'Food, Bakery & Cafe Displays', 'Dust-proof acrylic bakery and dessert cases, cafe sugar and straw organisers, acrylic table cards and menu holders, and PVC beverage and snack floor stands.' ),
	array( 'jewelry-eyewear-displays', 'Jewelry, Watch & Eyewear Displays', 'Acrylic eyewear and sunglasses stands, lockable or rotating, T-bar jewelry stands, watch C-ring holders and PVC promo standees — velvet or suede liners, LED options and hinged locks.' ),
	array( 'phone-tech-displays', 'Mobile Phone & Tech Accessories Displays', 'Acrylic phone and tablet holders with security cable holes or sloped rests, cable and earphone hook displays on PVC backboards, and backlit light boxes for tech stores.' ),
	array( 'collectibles-toy-displays', 'Collectibles, TCG & Toy Displays', 'Acrylic blind-box and figure dust cases, multi-tier risers, TCG and graded-card stands and PVC shaped toy-store promos — lockable fronts, dust-free shelves and rear restocking.' ),
	array( 'retail-pop-displays', 'Retail Store & POP Displays', 'PVC multi-tier floor display stands, shaped standees, acrylic countertop dump bins and price or sign holders for FMCG promotions in supermarkets, convenience stores and drugstores.' ),
	array( 'trade-show-office-displays', 'Trade Show, Event & Office Displays', 'Acrylic brochure and business-card holders, desk name plates and award stands, plus PVC standees and poster boards for exhibitions, events and office reception areas.' ),
);

$opd_style_ids    = array();
$opd_industry_ids = array();

foreach ( $opd_styles as $term ) {
	$opd_style_ids[ $term[0] ] = opd_seed_term( 'product_category', $term[0], $term[1], $term[2] );
}
foreach ( $opd_industries as $term ) {
	$opd_industry_ids[ $term[0] ] = opd_seed_term( 'industry', $term[0], $term[1], $term[2] );
}

/* ------------------------------------------------------------------------- *
 * src/data/products.ts - the three seeded products
 * ------------------------------------------------------------------------- */
$opd_products = array(
	array(
		'slug'             => 'custom-acrylic-lighter-display-cabinet-smoke-shops-convenience-stores',
		'h1'               => 'Custom Acrylic Lighter Display Cabinet for Smoke Shops and Convenience Stores',
		'meta_title'       => 'Custom Acrylic Lighter Display Cabinet | Wholesale Supplier',
		'meta_description' => 'Custom acrylic lighter display cabinets for smoke shops and convenience stores. Your size, your print, MOQ 100 sets. Free 3D design, samples in 2 days.',
		'category'         => 'custom-acrylic-displays',
		'industries'       => array( 'vape-cbd-displays', 'retail-pop-displays', 'jewelry-eyewear-displays' ),
		'description'      => 'This is a lockable acrylic lighter display cabinet for smoke shops, vape stores and convenience stores. Five clear trays hold lighters such as Zippo in rows. The front opens like a door and locks with a key. We make the cabinet to your size and print your artwork on the top and side panels. A sample is ready in 2 days and bulk orders in 12 to 15 days.',
		'overview'         => 'A lockable counter cabinet for lighter ranges and other small, high-value impulse lines: black side panels, a clear front door on a piano hinge and five clear tray shelves on a 50 mm pitch. Lighters sell where the queue forms, but they are easy to lose, so the range has to stay readable from the aisle and locked when nobody is watching. Sides and back are 5 mm black cast acrylic, the door and shelves 4 mm clear, with diamond-polished edges and non-marking feet. Specified for tobacco and convenience counters, kiosks, gift shops and hobby stores; height, shelf count, lock type and print follow your pack dimensions and the counter space you have.',
		'specs'            => array(
			'Size: Custom — sample shown 380 W × 300 D × 620 H mm',
			'Material: 3 / 5 / 8 mm cast acrylic, PVC foam board or a mix',
			'Print: UV print or screen print on top, sides and header',
			'Options: LED strip lighting, tinted door, barrel lock, printed header',
			'Design: Free 3D concept, structure and graphics drawing, revised until signed',
			'MOQ: 100 sets per design',
			'Lead time: Sample 2 days, bulk 12–15 days after drawing approval',
			'Packaging: Flat-pack, pre-assembled or pre-filled with your product',
			'Delivery: Your warehouse, single stores or mall docks; FOB, CIF or DDP',
		),
		'highlights'       => array(
			'Lockable Acrylic Cabinet',
			'5 Clear Lighter Trays',
			'Custom Size And Print',
			'MOQ 100 Sets',
		),
		'features'         => array(
			array(
				'title'       => 'Five Clear Trays',
				'description' => 'Each tray is cut to hold one row of lighters. Slim Zippo models and wider refillable ones both fit. We set the space between trays on the drawing.',
			),
			array(
				'title'       => 'Lockable Clear Door',
				'description' => 'The front panel opens like a door. A keyed cam lock keeps the lighters visible but not reachable. Two keys come with each cabinet.',
			),
			array(
				'title'       => 'Print On Top And Sides',
				'description' => 'The black acrylic side and top panels carry your artwork and brand graphics. We print with UV ink and match Pantone colours on request.',
			),
			array(
				'title'       => 'Made In Our Dongguan Factory',
				'description' => 'Cutting, polishing, printing and assembly happen in one plant. A 100 set order is ready in 12 to 15 days.',
			),
		),
		'faqs'             => array(
			array(
				'question' => 'What can this lighter display cabinet hold?',
				'answer'   => 'Most buyers use it for lighters such as Zippo. It also fits vapes, CBD cartridges and small gift items.',
			),
			array(
				'question' => 'How many lighters fit in one cabinet?',
				'answer'   => 'The count depends on tray depth and product size. We confirm the layout on the drawing before production.',
			),
			array(
				'question' => 'Can we print our own artwork on the cabinet?',
				'answer'   => 'Yes. We send die-line templates for each printed panel, so your art team can place brand graphics and your logo. If you have no artwork, send your logo files and we design the graphics here.',
			),
			array(
				'question' => 'What is the minimum order for this cabinet?',
				'answer'   => '100 sets per design. Smaller runs are possible for a first test, but the unit price is higher.',
			),
			array(
				'question' => 'How do we confirm the size and print?',
				'answer'   => 'We send a 3D drawing and a physical sample. You check the size, the lock and the print colour before production.',
			),
			array(
				'question' => 'Can you ship to our stores or warehouse?',
				'answer'   => 'Yes. We ship to a warehouse, to single stores or to mall receiving docks. We quote FOB, CIF or DDP.',
			),
		),
		'cn_name'          => '亚克力打火机展示柜定制',
		'keywords'         => 'lighter display cabinet, acrylic lighter case, smoke shop display',
		'buyer'            => '烟店、便利店、电子烟店采购负责人',
		'put_inside'       => 'Zippo 打火机、电子烟、CBD 雾化器、小件礼品',
		'special'          => '可上锁透明门 + 5 层透明托盘，侧板尺寸和印刷按客户定制',
		'differentiator'   => '托盘层距按包装尺寸出图，锁具、灯带和印刷面板都可更换',
		'objection'        => 'How many lighters fit in one cabinet?',
	),
	array(
		'slug'             => 'custom-3-tier-black-pvc-hot-sauce-floor-display-stand-flame-header',
		'h1'               => 'Custom 3 Tier Black PVC Hot Sauce Floor Display Stand With Flame Header',
		'meta_title'       => 'Black PVC Hot Sauce Display Stand | Wholesale Supplier',
		'meta_description' => 'Custom black PVC foam board hot sauce displays for condiment brands. Three deep shelves, flame header, side windows. Free 3D design, MOQ 100 sets.',
		'category'         => 'floor-standing-displays',
		'industries'       => array( 'phone-tech-displays', 'cosmetic-displays', 'collectibles-toy-displays' ),
		'description'      => 'This is a black PVC foam board floor display for hot sauce and condiment brands. Three deep shelves hold sauce bottles, flavored oil and BBQ glaze. The top shelf is cut at an angle so labels face the shopper. A flame shaped header sits above it. Rectangular cut-outs on the side panels let light in and work as handles. The photos show a Day of the Dead campaign. A sample is ready in 2 days.',
		'overview'         => 'A three-tier black PVC foam board floor display for hot sauce and condiment brands. The top shelf is cut at an angle so front labels face the shopper, and the two lower shelves are deep pockets that keep glass bottles upright. A flame-shaped header is die-cut from your artwork and sits above the top shelf, so the brand reads from the aisle. Rectangular cut-outs in both side panels let light reach the bottles and double as carry handles when staff move the stand. Full-colour UV print runs over the black board, edges and header, so dark artwork keeps its contrast. Shelf depth, the gap above each bottle and the header outline are set from your bottle sizes on the drawing. The photos show a Day of the Dead campaign, and any other theme can be printed on the same stand.',
		'specs'            => array(
			'Size: Custom — set from your bottle sizes and the shelf space in store',
			'Build: Three open shelves, flame die-cut header, tall base, side panels with rectangular cut-outs',
			'Material: Black PVC foam board, moisture resistant, sealed edges',
			'Header: Flame shape cut from your artwork, printed both sides',
			'Print: Full colour UV print on board, edges and header, matched to Pantone',
			'Design: Free 3D render from your bottle sizes, revised until signed',
			'MOQ: 100 sets per design',
			'Lead time: Sample 2 days, bulk 12–15 days after approval',
			'Packing & delivery: Flat-packed cartons; warehouse, stores or mall docks; FOB, CIF or DDP',
		),
		'highlights'       => array(
			'3 Deep Bottle Shelves',
			'Flame Cut Header',
			'Side Carry Windows',
			'Black PVC Foam Board',
		),
		'features'         => array(
			array(
				'title'       => 'Three Deep Shelves',
				'description' => 'Each shelf is cut deep enough for tall sauce bottles. Glass bottles stay upright when a shopper lifts one out. We set the depth and the gap above from your bottle sizes.',
			),
			array(
				'title'       => 'Die-Cut Flame Header',
				'description' => 'The header is cut in a flame shape and printed with your campaign graphic. It sits above the top shelf, so the brand reads from the aisle. We cut the outline from your artwork.',
			),
			array(
				'title'       => 'Side Windows And Handles',
				'description' => 'Rectangular cut-outs in both side panels show the bottles from the side. The same openings work as carry handles when staff move the stand. We cut them where your artwork allows.',
			),
			array(
				'title'       => 'Print On Black Board',
				'description' => 'Full colour UV print goes straight onto the black board. Dark artwork keeps its contrast, and we match your Pantone colours. The board resists moisture, so shelf edges stay straight.',
			),
		),
		'faqs'             => array(
			array(
				'question' => 'What bottles fit on this display?',
				'answer'   => 'Tall hot sauce bottles, flavored oil, BBQ sauce and glass drink bottles. We set each shelf depth from your bottle sizes.',
			),
			array(
				'question' => 'Do the side cut-outs work as handles?',
				'answer'   => 'Yes. They show the bottles from the side and work as carry handles. We cut them to the board thickness, so they stay rigid.',
			),
			array(
				'question' => 'Can we print our own artwork on the stand?',
				'answer'   => 'Yes. We send die-line templates for each printed panel, so your art team can place brand graphics and your logo. If you have no artwork, send your logo files and we design the graphics here.',
			),
			array(
				'question' => 'Will heavy glass bottles bend the shelves?',
				'answer'   => 'The shelves are deep and braced under the load on the drawing. Send your bottle weight and we set the bracing before production.',
			),
			array(
				'question' => 'What is the minimum order?',
				'answer'   => '100 sets per design. Smaller runs are possible for a first test, but the unit price is higher.',
			),
			array(
				'question' => 'How long do sample and bulk take?',
				'answer'   => 'A sample is ready in 2 days. Bulk runs 12 to 15 days after you sign the drawing.',
			),
		),
		'cn_name'          => '黑色 PVC 辣椒酱落地展示架定制',
		'keywords'         => 'hot sauce display stand, PVC floor display, condiment display',
		'buyer'            => '调味品、酱料与食品饮料品牌渠道负责人',
		'put_inside'       => '辣椒酱瓶、调味油、BBQ 酱、玻璃饮料瓶',
		'special'          => '火焰形模切头牌 + 三层层板 + 侧板矩形开窗兼提手',
		'differentiator'   => '层板深度按瓶身尺寸出图，火焰头牌按活动主题模切',
		'objection'        => 'Will heavy glass bottles bend the shelves?',
	),
	array(
		'slug'             => 'custom-5-tier-pvc-foam-board-snack-floor-display-stand-castors',
		'h1'               => 'Custom 5 Tier PVC Foam Board Snack Floor Display Stand with Castors',
		'meta_title'       => 'Custom PVC Snack Display Stand | Wholesale Supplier',
		'meta_description' => 'Custom PVC foam board snack floor displays for chocolate and candy brands. Five stepped trays, printed header, castors. Free 3D design, MOQ 100 sets.',
		'category'         => 'pvc-foam-board-displays',
		'industries'       => array( 'food-bakery-displays', 'retail-pop-displays', 'trade-show-office-displays' ),
		'description'      => 'This is a five tier PVC foam board snack display stand for chocolate and candy brands. Two columns of stepped trays hold boxed and bagged snacks. The printed header carries your artwork above the aisle. Castors let store staff move the stand for restocking. We print your artwork on the board and set the tray size from your pack sizes. A sample is ready in 2 days.',
		'overview'         => 'A five tier PVC foam board floor display for chocolate and candy brands. Two columns of stepped trays step back as they rise, so every row stays visible from the aisle. A cut header carries the brand graphics above the shelf line, and four castors let staff pull the stand out to refill it. The top tray is wide and deep for gift boxes; the lower trays split into separate cells. Wavy side panels are cut to match the campaign. Tray sizes and the header shape follow your pack sizes and the drawing, and the board resists moisture in warm stores.',
		'specs'            => array(
			'Size: Custom — set from your pack sizes and the space in store',
			'Build: Five stepped trays in two columns, four castors on the base',
			'Material: PVC foam board, moisture resistant, sealed edges',
			'Header: Cut to any shape, printed with your artwork',
			'Print: UV print on the header, side panels and trays',
			'Design: Free 3D render from your pack sizes, revised until signed',
			'MOQ: 100 sets per design',
			'Lead time: Sample 2 days, bulk 12–15 days after approval',
			'Packing & delivery: Flat-packed cartons; warehouse, stores or mall docks; FOB, CIF or DDP',
		),
		'highlights'       => array(
			'5 Stepped Trays',
			'Printed Brand Header',
			'Castors For Restocking',
			'PVC Foam Board',
		),
		'features'         => array(
			array(
				'title'       => 'Stepped Double Columns',
				'description' => 'Two columns of trays step back as they rise, so every row stays visible. Boxed and bagged snacks sit in separate trays. We size each tray from your pack sizes.',
			),
			array(
				'title'       => 'Printed Brand Header',
				'description' => 'A cut header sits on top and carries your brand graphics above the shelf line. We print it with your artwork, cut to any shape, in your Pantone colours. Wavy side panels can be cut to match the campaign.',
			),
			array(
				'title'       => 'Castors For Restocking',
				'description' => 'Four castors let staff pull the stand out to refill it, then push it back. That matters where the aisle is narrow. Locking castors are available on request.',
			),
			array(
				'title'       => 'Built For Snack Weight',
				'description' => 'PVC foam board holds its shape with boxed chocolate and bagged candy on every tray. The board resists moisture, which helps in warm stores. Edges are sealed, so the print stays neat.',
			),
		),
		'faqs'             => array(
			array(
				'question' => 'What can this snack display stand hold?',
				'answer'   => 'Boxed chocolate, bagged candy, wafer packs and gift boxes. Each tray is sized from your pack sizes.',
			),
			array(
				'question' => 'Does it come with castors?',
				'answer'   => 'Yes, four castors come as standard. Locking castors are available if your stores ask for them.',
			),
			array(
				'question' => 'Can we print our own artwork on the stand?',
				'answer'   => 'Yes. We send die-line templates for each printed panel, so your art team can place brand graphics and your logo. If you have no artwork, send your logo files and we design the graphics here.',
			),
			array(
				'question' => 'How many trays does it have?',
				'answer'   => 'The sample shows five tiers in two columns. We can change the count and the tray size on the drawing.',
			),
			array(
				'question' => 'What is the minimum order?',
				'answer'   => '100 sets per design. Smaller runs are possible for a first test, but the unit price is higher.',
			),
			array(
				'question' => 'How long do sample and bulk take?',
				'answer'   => 'A sample is ready in 2 days. Bulk runs 12 to 15 days after you sign the drawing.',
			),
		),
		'cn_name'          => '五层 PVC 泡棉板零食落地展示架定制',
		'keywords'         => 'snack display stand, PVC foam board display, candy floor display',
		'buyer'            => '巧克力、糖果与休闲食品品牌促销负责人',
		'put_inside'       => '盒装巧克力、袋装糖果、威化、礼盒',
		'special'          => '双列阶梯托盘 + 印刷头牌 + 四只脚轮',
		'differentiator'   => '托盘尺寸按包装规格出图，脚轮方便补货时移动展架',
		'objection'        => 'Does it come with castors?',
	),
);

$opd_seeded_ids = array();
foreach ( $opd_products as $product ) {
	$product['category_term_id']   = $opd_style_ids[ $product['category'] ];
	$product['industry_term_ids']  = array();
	foreach ( $product['industries'] as $slug ) {
		$product['industry_term_ids'][] = $opd_industry_ids[ $slug ];
	}
	$opd_seeded_ids[] = opd_seed_product( $product );
}

echo "Seed complete.\n";
echo 'Display types: ' . count( $opd_style_ids ) . "\n";
echo 'Industries: ' . count( $opd_industry_ids ) . "\n";
echo 'Products: ' . count( array_filter( $opd_seeded_ids ) ) . ' (' . implode( ', ', $opd_seeded_ids ) . ")\n";
