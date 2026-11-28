<?php
/**
 * Fixed company facts shared by the prompt template and the copy validator.
 *
 * This is the only place where these numbers and claims live. The prompt
 * injects the block verbatim; the validator uses the same block as the
 * allow-list for number sourcing. Do not edit one without the other in mind.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define(
	'OPD_PC_SITE_FACTS',
	implode(
		"\n",
		array(
			'MOQ: 100 sets per design',
			'Sample: 24H solution confirmation, 48H sample delivery; sample fee ~US$100, refunded at 100 sets',
			'Bulk lead time: 12–15 days after sample approval',
			'Tolerance: ±1 mm',
			'Factory: 23,000 m² in Dongguan, ~150 staff, since 2013',
			'Certifications: only BSCI, ISO 9001, FSC, SEDEX, Disney, Universal (no other marks)',
			'Print: die-line template per printed panel; client artwork or our design service; Pantone match',
			'Packing: flat-pack for 90%+ container load; pre-assembled or pre-filled options',
			'Shipping: FOB, CIF or DDP',
			'Custom only: 100% custom, no stock items, no logo-on-blank framing',
		)
	)
);
