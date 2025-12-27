<?php

require __DIR__ . '/../vendor/autoload.php';

$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

$fields = [
    [
        'key' => 'specifications',
        'label' => 'Specifications',
        'type' => 'textarea',
        'required' => false,
    ],
    [
        'key' => 'wattage',
        'label' => 'Wattage',
        'type' => 'number',
        'required' => false,
    ],
    [
        'key' => 'color',
        'label' => 'Color',
        'type' => 'text',
        'required' => false,
    ],
    [
        'key' => 'has_battery',
        'label' => 'Has Battery',
        'type' => 'boolean',
        'required' => false,
    ],
    [
        'key' => 'battery_capacity',
        'label' => 'Battery Capacity',
        'type' => 'text',
        'required' => false,
    ],
    [
        'key' => 'switch_type',
        'label' => 'Switch Type',
        'type' => 'text',
        'required' => false,
    ],
    [
        'key' => 'socket_type',
        'label' => 'Socket Type',
        'type' => 'text',
        'required' => false,
    ],
    [
        'key' => 'features',
        'label' => 'Features',
        'type' => 'textarea',
        'required' => false,
    ],
];

$categories = DB::table('product_category')->select('id', 'name')->orderBy('id')->get();
$existingIds = DB::table('category_spec_templates')->pluck('category_id')->map(fn ($v) => (int) $v)->all();
$existingSet = array_fill_keys($existingIds, true);

$created = [];
foreach ($categories as $category) {
    $categoryId = (int) $category->id;
    if (isset($existingSet[$categoryId])) {
        continue;
    }

    DB::table('category_spec_templates')->insert([
        'category_id' => $categoryId,
        'fields' => json_encode($fields),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $created[] = ['id' => $categoryId, 'name' => $category->name];
}

$result = [
    'categories_total' => count($categories),
    'templates_existing_before' => count($existingIds),
    'templates_created' => count($created),
    'created' => $created,
];

echo json_encode($result, JSON_PRETTY_PRINT) . PHP_EOL;
