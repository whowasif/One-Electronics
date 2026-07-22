<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use App\Models\Product;
use Illuminate\Support\Facades\Schema;

class ProductController extends BaseController
{
    private function transform(Product $p): array
    {
        // Derive itemInfo classification for homepage popular section
        $itemInfo = null;
        if ($p->is_top_rated) {
            $itemInfo = 'top-rated';
        } elseif ($p->is_best_selling) {
            $itemInfo = 'best-selling';
        } elseif ($p->is_latest_product) {
            $itemInfo = 'latest-product';
        } elseif (isset($p->specs['itemInfo'])) {
            // fallback to any existing specs itemInfo if present
            $itemInfo = $p->specs['itemInfo'];
        }
        // Normalize image_url into image_1 / image_2 while keeping backwards compatibility
        $imageData = $p->image_url;
        $image1 = null;
        $image2 = null;

        if (is_array($imageData)) {
            $image1 = $imageData['image_1'] ?? ($imageData[0] ?? null);
            $image2 = $imageData['image_2'] ?? ($imageData[1] ?? null);
        } elseif (is_string($imageData)) {
            $trim = ltrim($imageData);
            if ($trim !== '' && ($trim[0] === '[' || $trim[0] === '{')) {
                $decoded = json_decode($imageData, true);
                if (is_array($decoded)) {
                    $image1 = $decoded['image_1'] ?? ($decoded[0] ?? null);
                    $image2 = $decoded['image_2'] ?? ($decoded[1] ?? null);
                } elseif (is_string($decoded)) {
                    $image1 = $decoded;
                }
            } else {
                // legacy single URL string
                $image1 = $imageData;
            }
        }

        $image = $image1 ?: $image2;

        return [
            '_id' => (string) $p->id,
            'title' => $p->name,
            'description' => $p->description,
            // Keep originalPrice as raw decimal (admin panel expects number, shop can still use it)
            'originalPrice' => (float) $p->price,
            'discount' => $p->specs['discount'] ?? 0,
            'brand' => $p->brand,
            'category' => $p->category_id,
            'type' => $p->specs['type'] ?? 'general',
            'tags' => $p->specs['tags'] ?? [],
            'color' => $p->specs['color'] ?? null,
            'itemInfo' => $itemInfo,
            'image' => $image,
            'imageUrl' => [
                'image_1' => $image1,
                'image_2' => $image2,
            ],
            'relatedImages' => $p->specs['relatedImages'] ?? [],
            'isFeatured' => (bool) ($p->is_featured ?? false),
            // Include database fields for product details page
            'product_type' => $p->product_type,
            'model' => $p->model,
            'wattage' => $p->wattage,
            'battery_capacity' => $p->battery_capacity,
            'switch_type' => $p->switch_type,
            'socket_type' => $p->socket_type,
            'features' => $p->features,
            'video_url' => $p->video_url,
            'video_public_id' => $p->video_public_id,
            'specs' => $p->specs,
        ];
    }

    // Admin panel expects a richer product object wrapped in { success, data }
    private function adminPanelTransform(Product $p): array
    {
        $base = $this->transform($p); // reuse itemInfo/image/tags
        return [
            '_id' => $base['_id'],
            'sku' => $p->specs['sku'] ?? ('SKU-' . $p->id),
            'title' => $base['title'],
            'parent' => $p->specs['parent'] ?? 'general',
            'children' => $p->specs['children'] ?? 'general',
            'tags' => $base['tags'],
            'image' => $base['image'],
            'originalPrice' => $base['originalPrice'],
            'price' => $base['originalPrice'], // using same price for now
            'discount' => $base['discount'],
            'relatedImages' => $base['relatedImages'],
            'description' => $p->description ?? '',
            'orderQuantity' => $p->specs['orderQuantity'] ?? 0,
            'brand' => [
                'name' => $p->brand ?? 'Unknown',
                'id' => (string) ($p->specs['brand_id'] ?? $p->brand ?? '0'),
            ],
            'category' => [
                'name' => $p->specs['category_name'] ?? ('Category ' . ($p->category_id ?? '')), 
                'id' => (string) ($p->category_id ?? '0'),
            ],
            'unit' => $p->specs['unit'] ?? 'pcs',
            'quantity' => $p->stock ?? 0,
            'colors' => $p->specs['colors'] ?? [],
            'type' => $base['type'] ?? 'general',
            'itemInfo' => $base['itemInfo'] ?? null,
            'status' => $p->specs['status'] ?? 'active',
            'video_url' => $p->video_url,
            'video_public_id' => $p->video_public_id,
        ];
    }

    public function showing(Request $request)
    {
        $page = (int) $request->query('page', 1);
        $limit = (int) $request->query('limit', 50); // Reasonable default per page
        $limit = min($limit, 100); // Cap at 100 to prevent abuse
        $query = Product::query()->orderByDesc('id');

        // Optional filter by category_id when provided (frontend passes category_id)
        $categoryId = $request->query('category_id');
        if ($categoryId) {
            $query->where('category_id', $categoryId);
        }
        $total = $query->count();
        $products = $query->forPage($page, $limit)->get();
        if (config('app.debug')) {
            \Log::info('ProductController.showing', ['page' => $page, 'limit' => $limit, 'returned' => $products->count(), 'total' => $total]);
        }
        return response()->json([
            'products' => $products->map(fn($p) => $this->transform($p)),
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
        ]);
    }

    // Add new product from admin panel
    public function add(Request $request)
    {
        $data = $request->all();

        // basic validation
        // Support both legacy admin payload and simplified form payload
        $rules = [
    'title' => 'sometimes|string',
    'name' => 'sometimes|string',
    'price' => 'sometimes|numeric',
    'price_tk' => 'sometimes|numeric',
    'category.id' => 'sometimes',
    'category_id' => 'sometimes',
    // allow either a single URL string or a structured object; main check is done later
    'image_url' => 'sometimes',
];
        $validator = \Validator::make($data, $rules);
        if ($validator->fails()) {
            return response()->json(["message" => "Validation failed", "errorMessages" => collect($validator->errors()->all())->map(fn($m) => ['message'=>$m])], 422);
        }

        try {
            \Log::info('Product.add.start', [
                'payload_keys' => array_keys($data),
                'image_field_type' => isset($data['image']) ? gettype($data['image']) : 'unset',
                'image_url_field_type' => isset($data['image_url']) ? gettype($data['image_url']) : 'unset',
                'image_url_value' => $data['image_url'] ?? null,
            ]);

            // Normalize image field early. Support both legacy single URL and {image_1,image_2} JSON.
            // Prefer structured image_url when available; fall back to legacy image string.
            $rawImage = $data['image_url'] ?? $data['image'] ?? null;
            $imageNormalized = null;
            if (is_array($rawImage) && (isset($rawImage['image_1']) || isset($rawImage['image_2']))) {
                // New format: explicit image_1 / image_2
                $imageNormalized = [
                    'image_1' => $rawImage['image_1'] ?? null,
                    'image_2' => $rawImage['image_2'] ?? null,
                ];
            } elseif (is_array($rawImage)) {
                // Legacy array of URLs – coerce into image_1/image_2
                $imageNormalized = [
                    'image_1' => $rawImage[0] ?? null,
                    'image_2' => $rawImage[1] ?? null,
                ];
            } elseif (is_string($rawImage)) {
                $trim = ltrim($rawImage);
                if ($trim !== '' && ($trim[0] === '[' || $trim[0] === '{')) {
                    $decoded = json_decode($rawImage, true);
                    if (is_array($decoded) && (isset($decoded['image_1']) || isset($decoded['image_2']))) {
                        $imageNormalized = [
                            'image_1' => $decoded['image_1'] ?? ($decoded[0] ?? null),
                            'image_2' => $decoded['image_2'] ?? ($decoded[1] ?? null),
                        ];
                    } elseif (is_array($decoded)) {
                        $imageNormalized = [
                            'image_1' => $decoded[0] ?? null,
                            'image_2' => $decoded[1] ?? null,
                        ];
                    } elseif (is_string($decoded)) {
                        $imageNormalized = [ 'image_1' => $decoded, 'image_2' => null ];
                    } else {
                        $imageNormalized = [ 'image_1' => $rawImage, 'image_2' => null ];
                    }
                } else {
                    // plain URL string
                    $imageNormalized = [ 'image_1' => $rawImage, 'image_2' => null ];
                }
            }

            // Detect actual column type in database (may differ from migration if not rebuilt)
            $imageColumnType = null;
            try {
                $imageColumnType = Schema::getColumnType('products', 'image_url');
            } catch (\Throwable $schemaE) {
                \Log::warning('Product.add.column_type_lookup_failed', ['error' => $schemaE->getMessage()]);
            }

            $imageForDb = $imageNormalized;
            if (is_array($imageNormalized)) {
                // Always persist as JSON text; cast will decode it
                $imageForDb = json_encode($imageNormalized);
            } elseif ($imageNormalized !== null && $imageColumnType === 'json') {
                // Column is JSON but we only have a scalar; wrap into image_1
                $imageForDb = json_encode(['image_1' => $imageNormalized, 'image_2' => null]);
            }

            \Log::info('Product.add.image_normalized', [
                'has_image_value' => $imageNormalized !== null,
                'raw_image_type' => gettype($rawImage),
                'raw_image_value' => $rawImage,
                'normalized_image' => $imageNormalized,
                'image_for_db' => $imageForDb,
                'image_column_type' => $imageColumnType,
            ]);

            $reservedSpecKeys = [
                'sku', 'parent', 'children', 'tags', 'discount', 'relatedImages', 'unit', 'colors', 'status',
                'video_url', 'video_public_id', 'itemInfo',
            ];

            $dynamicSpecs = [];
            if (array_key_exists('specs', $data)) {
                if (is_array($data['specs'])) {
                    $dynamicSpecs = $data['specs'];
                } elseif (is_string($data['specs']) && trim($data['specs']) !== '') {
                    $dynamicSpecs = ['specifications' => $data['specs']];
                }
            }

            // Allow template-driven fields to also populate columns (and canonical specs keys)
            $wattageFromSpecs = (is_array($dynamicSpecs) && array_key_exists('wattage', $dynamicSpecs)) ? $dynamicSpecs['wattage'] : null;
            $batteryFromSpecs = (is_array($dynamicSpecs) && array_key_exists('battery_capacity', $dynamicSpecs)) ? $dynamicSpecs['battery_capacity'] : null;
            $switchFromSpecs = (is_array($dynamicSpecs) && array_key_exists('switch_type', $dynamicSpecs)) ? $dynamicSpecs['switch_type'] : null;
            $socketFromSpecs = (is_array($dynamicSpecs) && array_key_exists('socket_type', $dynamicSpecs)) ? $dynamicSpecs['socket_type'] : null;
            $featuresFromSpecs = (is_array($dynamicSpecs) && array_key_exists('features', $dynamicSpecs)) ? $dynamicSpecs['features'] : null;
            $couponFromSpecs = (is_array($dynamicSpecs) && array_key_exists('coupon_id', $dynamicSpecs)) ? $dynamicSpecs['coupon_id'] : null;

            $specs = [
                'sku' => $data['sku'] ?? null,
                'parent' => $data['parent'] ?? null,
                'children' => $data['children'] ?? null,
                'tags' => $data['tags'] ?? [],
                'discount' => $data['discount'] ?? 0,
                'relatedImages' => $data['relatedImages'] ?? [],
                'unit' => $data['unit'] ?? null,
                'colors' => $data['colors'] ?? [],
                'status' => $data['status'] ?? 'active',
                // New simplified-form fields captured in specs as well
                'type' => $data['product_type'] ?? ($data['type'] ?? null),
                'wattage' => $data['wattage'] ?? $wattageFromSpecs,
                'battery_capacity' => $data['battery_capacity'] ?? $batteryFromSpecs,
                'switch_type' => $data['switch_type'] ?? $switchFromSpecs,
                'socket_type' => $data['socket_type'] ?? $socketFromSpecs,
                'features' => $data['features'] ?? $featuresFromSpecs,
                'coupon_id' => $data['coupon_id'] ?? $couponFromSpecs,
                'specs_raw' => $data['specs'] ?? null,
                'video_url' => $data['video_url'] ?? null,
                'video_public_id' => $data['video_public_id'] ?? null,
            ];

            if (is_array($dynamicSpecs)) {
                foreach ($dynamicSpecs as $k => $v) {
                    if (!is_string($k) || $k === '') continue;
                    if (in_array($k, $reservedSpecKeys, true)) continue;
                    $specs[$k] = $v;
                }
            }

            // Normalize features if provided as plain text
            $featuresVal = null;
            $featuresSource = null;
            if (array_key_exists('features', $data)) {
                $featuresSource = $data['features'];
            } elseif ($featuresFromSpecs !== null) {
                $featuresSource = $featuresFromSpecs;
            }
            if ($featuresSource !== null) {
                if (is_string($featuresSource)) {
                    $decodedF = json_decode($featuresSource, true);
                    $featuresVal = $decodedF ?? [$featuresSource];
                } elseif (is_array($featuresSource)) {
                    $featuresVal = $featuresSource;
                }
            }

            \Log::info('Product.add.before_create', [
                'resolved_name' => $data['title'] ?? $data['name'] ?? 'Unnamed Product',
                'resolved_category_id' => $data['category']['id'] ?? $data['category_id'] ?? null,
                'resolved_price' => $data['price'] ?? $data['price_tk'] ?? $data['originalPrice'] ?? 0,
                'resolved_stock' => $data['quantity'] ?? $data['stock'] ?? ($data['orderQuantity'] ?? 0),
                'image_for_db' => $imageForDb,
            ]);

            $product = Product::create([
                'name' => $data['title'] ?? $data['name'] ?? 'Unnamed Product',
                'description' => $data['description'] ?? null,
                'category_id' => $data['category']['id'] ?? $data['category_id'] ?? null,
                'price' => $data['price'] ?? $data['price_tk'] ?? $data['originalPrice'] ?? 0,
                'brand' => is_array($data['brand'] ?? null) ? ($data['brand']['name'] ?? null) : ($data['brand'] ?? null),
                'product_type' => $data['product_type'] ?? $data['type'] ?? null,
                'model' => $data['model'] ?? null,
                'stock' => $data['quantity'] ?? $data['stock'] ?? ($data['orderQuantity'] ?? 0),
                'image_url' => $imageForDb,
                'image_public_id' => $data['image_public_id'] ?? null,
                'wattage' => $data['wattage'] ?? $wattageFromSpecs,
                'battery_capacity' => $data['battery_capacity'] ?? $batteryFromSpecs,
                'switch_type' => $data['switch_type'] ?? $switchFromSpecs,
                'socket_type' => $data['socket_type'] ?? $socketFromSpecs,
                'features' => $featuresVal,
                'coupon_id' => $data['coupon_id'] ?? $couponFromSpecs,
                'is_featured' => filter_var($data['is_featured'] ?? false, FILTER_VALIDATE_BOOLEAN),
                'video_url' => $data['video_url'] ?? null,
                'video_public_id' => $data['video_public_id'] ?? null,
                'specs' => $specs,
            ]);

            $fresh = $product->fresh();
            \Log::info('Product.add.saved', [
                'id' => $fresh->id,
                'image_url_raw' => $fresh->getAttributes()['image_url'] ?? null,
                'image_url_cast' => $fresh->image_url,
            ]);

            if (!$fresh->image_url) {
                \Log::warning('Product.add.no_image', ['id' => $fresh->id]);
            }

            return response()->json(["success" => true, "data" => $this->adminPanelTransform($fresh)], 201);
        } catch (\Throwable $e) {
            \Log::error('Product.add.error', [
                'error' => $e->getMessage(),
                'payload' => $data,
                'trace' => substr($e->getTraceAsString(), 0, 1000)
            ]);
            return response()->json(['message' => 'Could not create product', 'error' => $e->getMessage()], 500);
        }
    }

    // Edit existing product
    public function edit(Request $request, $id)
    {
        $product = Product::find($id);
        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }
        $data = $request->all();
        try {
            \Log::info('Product.edit.start', [
                'id' => $id,
                'payload_keys' => array_keys($data),
                'image_field_type' => isset($data['image']) ? gettype($data['image']) : 'unset',
                'image_url_field_type' => isset($data['image_url']) ? gettype($data['image_url']) : 'unset',
                'existing_image_url_raw' => $product->getAttributes()['image_url'] ?? null,
                'existing_image_url_cast' => $product->image_url,
            ]);

            // Normalize incoming image similar to add() to handle possible json column type
            $rawImage = $data['image_url'] ?? $data['image'] ?? $product->image_url;
            $imageNormalized = null;
            if (is_array($rawImage)) {
                // Prefer explicit image_1/image_2 keys if present (new format)
                if (isset($rawImage['image_1']) || isset($rawImage['image_2'])) {
                    $imageNormalized = [
                        'image_1' => $rawImage['image_1'] ?? null,
                        'image_2' => $rawImage['image_2'] ?? null,
                    ];
                } else {
                    // Legacy array: [url1, url2]
                    $imageNormalized = [
                        'image_1' => $rawImage[0] ?? null,
                        'image_2' => $rawImage[1] ?? null,
                    ];
                }
            } elseif (is_string($rawImage)) {
                $trim = ltrim($rawImage);
                if ($trim !== '' && ($trim[0] === '[' || $trim[0] === '{')) {
                    $decoded = json_decode($rawImage, true);
                    if (is_array($decoded) && (isset($decoded['image_1']) || isset($decoded['image_2']))) {
                        $imageNormalized = [
                            'image_1' => $decoded['image_1'] ?? ($decoded[0] ?? null),
                            'image_2' => $decoded['image_2'] ?? ($decoded[1] ?? null),
                        ];
                    } elseif (is_array($decoded)) {
                        $imageNormalized = [
                            'image_1' => $decoded[0] ?? null,
                            'image_2' => $decoded[1] ?? null,
                        ];
                    } elseif (is_string($decoded)) {
                        $imageNormalized = [ 'image_1' => $decoded, 'image_2' => null ];
                    } else {
                        $imageNormalized = [ 'image_1' => $rawImage, 'image_2' => null ];
                    }
                } else {
                    // if DB stored quoted JSON string ("url"), decode first
                    $maybeDecoded = json_decode($rawImage, true);
                    if (is_string($maybeDecoded)) {
                        $imageNormalized = [ 'image_1' => $maybeDecoded, 'image_2' => null ]; // strip quotes
                    } else {
                        $imageNormalized = [ 'image_1' => $rawImage, 'image_2' => null ];
                    }
                }
            }
            $imageColumnType = null;
            try {
                $imageColumnType = \Schema::getColumnType('products', 'image_url');
            } catch (\Throwable $schemaE) {
                \Log::warning('Product.edit.column_type_lookup_failed', ['error' => $schemaE->getMessage()]);
            }
            $imageForDb = $imageNormalized;
            if (is_array($imageNormalized)) {
                // Always persist as JSON text when we have a structured array
                $imageForDb = json_encode($imageNormalized);
            } elseif ($imageNormalized !== null && $imageColumnType === 'json') {
                // Column is JSON but we only have a scalar; wrap into image_1
                $imageForDb = json_encode(['image_1' => $imageNormalized, 'image_2' => null]);
            }
            \Log::info('Product.edit.incoming_image', [
                'id' => $id,
                'raw_type' => gettype($rawImage),
                'column_type' => $imageColumnType,
                'normalized_image' => $imageNormalized,
                'image_for_db' => $imageForDb,
            ]);

            $reservedSpecKeys = [
                'sku', 'parent', 'children', 'tags', 'discount', 'relatedImages', 'unit', 'colors', 'status',
                'video_url', 'video_public_id', 'itemInfo',
            ];

            $dynamicSpecs = [];
            if (array_key_exists('specs', $data)) {
                if (is_array($data['specs'])) {
                    $dynamicSpecs = $data['specs'];
                } elseif (is_string($data['specs']) && trim($data['specs']) !== '') {
                    $dynamicSpecs = ['specifications' => $data['specs']];
                }
            }

            // Promote certain template fields to real columns if present
            $wattageUpdate = $product->wattage;
            $batteryUpdate = $product->battery_capacity;
            $switchUpdate = $product->switch_type;
            $socketUpdate = $product->socket_type;
            $couponUpdate = $product->coupon_id;
            if (array_key_exists('wattage', $data)) $wattageUpdate = $data['wattage'];
            elseif (is_array($dynamicSpecs) && array_key_exists('wattage', $dynamicSpecs)) $wattageUpdate = $dynamicSpecs['wattage'];
            if (array_key_exists('battery_capacity', $data)) $batteryUpdate = $data['battery_capacity'];
            elseif (is_array($dynamicSpecs) && array_key_exists('battery_capacity', $dynamicSpecs)) $batteryUpdate = $dynamicSpecs['battery_capacity'];
            if (array_key_exists('switch_type', $data)) $switchUpdate = $data['switch_type'];
            elseif (is_array($dynamicSpecs) && array_key_exists('switch_type', $dynamicSpecs)) $switchUpdate = $dynamicSpecs['switch_type'];
            if (array_key_exists('socket_type', $data)) $socketUpdate = $data['socket_type'];
            elseif (is_array($dynamicSpecs) && array_key_exists('socket_type', $dynamicSpecs)) $socketUpdate = $dynamicSpecs['socket_type'];
            if (array_key_exists('coupon_id', $data)) $couponUpdate = $data['coupon_id'];
            elseif (is_array($dynamicSpecs) && array_key_exists('coupon_id', $dynamicSpecs)) $couponUpdate = $dynamicSpecs['coupon_id'];

            $specs = $product->specs ?? [];
            $specs = array_merge($specs, [
                'sku' => $data['sku'] ?? ($specs['sku'] ?? null),
                'parent' => $data['parent'] ?? ($specs['parent'] ?? null),
                'children' => $data['children'] ?? ($specs['children'] ?? null),
                'tags' => $data['tags'] ?? ($specs['tags'] ?? []),
                'discount' => $data['discount'] ?? ($specs['discount'] ?? 0),
                'relatedImages' => $data['relatedImages'] ?? ($specs['relatedImages'] ?? []),
                'unit' => $data['unit'] ?? ($specs['unit'] ?? null),
                'colors' => $data['colors'] ?? ($specs['colors'] ?? []),
                // Keep these canonical keys in specs (whether coming from columns or template)
                'type' => $data['product_type'] ?? ($data['type'] ?? ($specs['type'] ?? null)),
                'wattage' => $data['wattage'] ?? (is_array($dynamicSpecs) && array_key_exists('wattage', $dynamicSpecs) ? $dynamicSpecs['wattage'] : ($specs['wattage'] ?? null)),
                'battery_capacity' => $data['battery_capacity'] ?? (is_array($dynamicSpecs) && array_key_exists('battery_capacity', $dynamicSpecs) ? $dynamicSpecs['battery_capacity'] : ($specs['battery_capacity'] ?? null)),
                'switch_type' => $data['switch_type'] ?? (is_array($dynamicSpecs) && array_key_exists('switch_type', $dynamicSpecs) ? $dynamicSpecs['switch_type'] : ($specs['switch_type'] ?? null)),
                'socket_type' => $data['socket_type'] ?? (is_array($dynamicSpecs) && array_key_exists('socket_type', $dynamicSpecs) ? $dynamicSpecs['socket_type'] : ($specs['socket_type'] ?? null)),
                'coupon_id' => $data['coupon_id'] ?? (is_array($dynamicSpecs) && array_key_exists('coupon_id', $dynamicSpecs) ? $dynamicSpecs['coupon_id'] : ($specs['coupon_id'] ?? null)),
            ]);

            if (is_array($dynamicSpecs)) {
                foreach ($dynamicSpecs as $k => $v) {
                    if (!is_string($k) || $k === '') continue;
                    if (in_array($k, $reservedSpecKeys, true)) continue;
                    $specs[$k] = $v;
                }
                // Keep a raw copy for diagnostics/back-compat
                if (array_key_exists('specs', $data)) {
                    $specs['specs_raw'] = $data['specs'];
                }
            }
            // Normalize incoming features
            $featuresVal = null;
            $featuresSource = null;
            if (array_key_exists('features', $data)) {
                $featuresSource = $data['features'];
            } elseif (is_array($dynamicSpecs) && array_key_exists('features', $dynamicSpecs)) {
                $featuresSource = $dynamicSpecs['features'];
            }
            if ($featuresSource !== null) {
                if (is_string($featuresSource)) {
                    $decodedF = json_decode($featuresSource, true);
                    $featuresVal = $decodedF ?? [$featuresSource];
                } elseif (is_array($featuresSource)) {
                    $featuresVal = $featuresSource;
                }
            }

            if ($featuresSource !== null) {
                $specs['features'] = $featuresSource;
            }

            $product->update([
                'name' => $data['name'] ?? $data['title'] ?? $product->name,
                'description' => $data['description'] ?? $product->description,
                'category_id' => $data['category_id'] ?? ($data['category']['id'] ?? $product->category_id),
                'price' => $data['price'] ?? $product->price,
                'brand' => is_array($data['brand'] ?? null) ? ($data['brand']['name'] ?? $product->brand) : ($data['brand'] ?? $product->brand),
                'product_type' => $data['product_type'] ?? $product->product_type,
                'model' => $data['model'] ?? $product->model,
                'stock' => $data['stock'] ?? $data['quantity'] ?? $product->stock,
                'image_url' => $imageForDb,
                'image_public_id' => $data['image_public_id'] ?? $product->image_public_id,
                'wattage' => $wattageUpdate,
                'battery_capacity' => $batteryUpdate,
                'switch_type' => $switchUpdate,
                'socket_type' => $socketUpdate,
                'features' => $featuresVal ?? $product->features,
                'coupon_id' => $couponUpdate,
                'is_featured' => filter_var($data['is_featured'] ?? $product->is_featured, FILTER_VALIDATE_BOOLEAN),
                'video_url' => array_key_exists('video_url', $data) ? $data['video_url'] : $product->video_url,
                'video_public_id' => array_key_exists('video_public_id', $data) ? $data['video_public_id'] : $product->video_public_id,
                'specs' => $specs,
            ]);

            $fresh = $product->fresh();
            \Log::info('Product.edit.saved', [
                'id' => $fresh->id,
                'image_url_raw' => $fresh->getAttributes()['image_url'] ?? null,
                'image_url_cast' => $fresh->image_url,
            ]);

            return response()->json(['success' => true, 'data' => $this->adminPanelTransform($product->fresh())]);
        } catch (\Throwable $e) {
            \Log::error('Product.edit.error', ['error' => $e->getMessage(), 'id' => $id, 'payload' => $data]);
            return response()->json(['message' => 'Could not update product', 'error' => $e->getMessage()], 500);
        }
    }

    // Delete product
    public function remove(string $id)
    {
        $product = Product::find($id);
        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }
        try {
            // Attempt Cloudinary deletion if we have a public_id
            try {
                $publicId = $product->image_public_id ?? null;
                if ($publicId) {
                    $client = new \Cloudinary\Cloudinary([
                        'cloud' => [
                            'cloud_name' => config('cloudinary.cloud_name'),
                            'api_key' => config('cloudinary.api_key'),
                            'api_secret' => config('cloudinary.api_secret'),
                        ],
                        'url' => [
                            'secure' => config('cloudinary.secure', true),
                        ],
                    ]);
                    $res = $client->uploadApi()->destroy($publicId);
                    \Log::info('Product.cloudinary.destroy', ['id' => $id, 'public_id' => $publicId, 'result' => $res]);
                } else {
                    \Log::info('Product.cloudinary.skip', ['id' => $id, 'reason' => 'no_public_id']);
                }
            } catch (\Throwable $ce) {
                \Log::error('Product.cloudinary.delete_failed', ['id' => $id, 'error' => $ce->getMessage()]);
                // Continue to delete DB row regardless
            }
            $product->delete();
            return response()->json(['message' => 'Deleted']);
        } catch (\Throwable $e) {
            \Log::error('Product.delete.error', ['error' => $e->getMessage(), 'id' => $id]);
            return response()->json(['message' => 'Could not delete product', 'error' => $e->getMessage()], 500);
        }
    }

    // Legacy /api/products/all for admin panel grid expecting { success, data: IProduct[] }
    public function legacyAll(Request $request)
    {
        // Deep diagnostic logging start
        $startTime = microtime(true);
        $memoryStart = memory_get_usage(true);
        \Log::info('legacyAll.request', [
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'headers' => $request->headers->all(),
            'query' => $request->query(),
        ]);

        \DB::enableQueryLog();
        $query = Product::query()->orderByDesc('id');
        $products = $query->get();
        $rawSql = \DB::getQueryLog();

        $count = $products->count();
        $ids = $products->pluck('id');
        $nullImageIds = $products->filter(fn($p) => empty($p->image_url))->pluck('id');
        $missingNameIds = $products->filter(fn($p) => empty($p->name))->pluck('id');
        $stockSummary = [
            'total_stock' => (int) $products->sum('stock'),
            'zero_stock_ids' => $products->filter(fn($p) => ($p->stock ?? 0) === 0)->pluck('id'),
        ];

        // Transform while capturing any anomalies
        $transformed = [];
        $anomalies = [];
        foreach ($products as $p) {
            try {
                $t = $this->adminPanelTransform($p);
                // Basic validation of required fields for frontend rendering
                $missing = [];
                foreach (['_id','title','price','image'] as $field) {
                    if (!array_key_exists($field, $t) || $t[$field] === null || $t[$field] === '') {
                        $missing[] = $field;
                    }
                }
                if ($missing) {
                    $anomalies[] = [
                        'product_id' => $p->id,
                        'missing_fields' => $missing,
                    ];
                }
                $transformed[] = $t;
            } catch (\Throwable $e) {
                $anomalies[] = [
                    'product_id' => $p->id,
                    'error' => $e->getMessage(),
                ];
            }
        }

        $memoryEnd = memory_get_usage(true);
        $durationMs = (microtime(true) - $startTime) * 1000;

        \Log::info('legacyAll.response_summary', [
            'duration_ms' => round($durationMs,2),
            'memory_mb_start' => round($memoryStart / 1048576,2),
            'memory_mb_end' => round($memoryEnd / 1048576,2),
            'memory_mb_delta' => round(($memoryEnd - $memoryStart)/1048576,2),
            'sql' => $rawSql,
            'product_count' => $count,
            'product_ids' => $ids,
            'null_image_ids' => $nullImageIds,
            'missing_name_ids' => $missingNameIds,
            'stock' => $stockSummary,
            'anomalies' => $anomalies,
        ]);

        return response()->json([
            'success' => true,
            'diagnostic' => [
                'duration_ms' => round($durationMs,2),
                'product_count' => $count,
                'anomaly_count' => count($anomalies),
            ],
            'data' => $transformed,
        ]);
    }

    public function discount(Request $request)
    {
        $products = Product::all()->filter(function ($p) {
            return ($p->specs['discount'] ?? 0) > 0;
        })->values();
        return response()->json([
            'products' => $products->map(fn($p) => $this->transform($p))
        ]);
    }

    public function single(string $id)
    {
        $product = Product::find($id);
        if (!$product) {
            return response()->json(['message' => 'Not found'], 404);
        }
        return response()->json($this->transform($product));
    }

    // Admin-focused single product (richer data for edit form)
    public function adminSingle(string $id)
    {
        $product = Product::find($id);
        if (!$product) {
            return response()->json(['message' => 'Not found'], 404);
        }
        $base = $this->adminPanelTransform($product);
        // Merge raw DB columns for edit form convenience
        $raw = [
            'id' => (string)$product->id,
            'name' => $product->name,
            'description' => $product->description,
            'category_id' => $product->category_id,
            'price' => (float)$product->price,
            'brand_raw' => $product->brand,
            'product_type' => $product->product_type,
            'model' => $product->model,
            'stock' => $product->stock,
            'image_url' => $product->image_url,
            'wattage' => $product->wattage,
            'battery_capacity' => $product->battery_capacity,
            'switch_type' => $product->switch_type,
            'socket_type' => $product->socket_type,
            'features' => $product->features,
            'coupon_id' => $product->coupon_id,
            'is_featured' => (bool)$product->is_featured,
            'is_top_rated' => (bool)$product->is_top_rated,
            'is_best_selling' => (bool)$product->is_best_selling,
            'is_latest_product' => (bool)$product->is_latest_product,
        ];
        return response()->json(array_merge($base, $raw));
    }

    public function related(Request $request)
    {
        $id = $request->query('current');
        $current = $id ? Product::find($id) : null;
        $baseQuery = Product::query();
        if ($current) {
            // prefer same brand, fallback to same category
            $brand = $current->brand;
            $cat = $current->category_id;
            $baseQuery->where('id', '!=', $current->id)
                ->where(function ($q) use ($brand, $cat) {
                    $q->where('brand', $brand)->orWhere('category_id', $cat);
                });
        }
        $products = $baseQuery->orderByDesc('id')->limit(6)->get();
        return response()->json([
            'product' => $products->map(fn($p) => $this->transform($p))
        ]);
    }

    public function featured(Request $request)
    {
        $limit = (int) $request->query('limit', 12);
        $products = Product::query()
            ->where('is_featured', true)
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
        return response()->json([
            'products' => $products->map(fn($p) => $this->transform($p))
        ]);
    }
}
