<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class CategorySpecTemplateController extends BaseController
{
    public function show(string $categoryId)
    {
        $row = DB::table('category_spec_templates')->where('category_id', $categoryId)->first();
        if (!$row) {
            return response()->json(['success' => true, 'data' => ['category_id' => (string) $categoryId, 'fields' => []]]);
        }

        $fields = [];
        try {
            $fields = json_decode($row->fields, true) ?: [];
        } catch (\Throwable $e) {
            $fields = [];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'category_id' => (string) $row->category_id,
                'fields' => is_array($fields) ? $fields : [],
                'updated_at' => $row->updated_at,
            ]
        ]);
    }

    public function upsert(Request $request, string $categoryId)
    {
        $data = $request->all();

        $validator = Validator::make($data, [
            'fields' => 'required|array',
            'fields.*.key' => 'required|string|max:64',
            'fields.*.label' => 'required|string|max:128',
            'fields.*.type' => 'required|string|in:text,number,select,boolean,textarea',
            'fields.*.required' => 'sometimes|boolean',
            'fields.*.options' => 'sometimes|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $fields = $data['fields'];

        // Normalize keys: trim and ensure stable shape
        $normalized = array_values(array_map(function ($f) {
            $key = isset($f['key']) ? trim((string) $f['key']) : '';
            $label = isset($f['label']) ? trim((string) $f['label']) : '';
            $type = isset($f['type']) ? (string) $f['type'] : 'text';
            $required = (bool) ($f['required'] ?? false);
            $options = $f['options'] ?? [];
            if (!is_array($options)) $options = [];
            $options = array_values(array_filter(array_map(fn($o) => trim((string) $o), $options), fn($o) => $o !== ''));

            $out = [
                'key' => $key,
                'label' => $label,
                'type' => $type,
                'required' => $required,
            ];
            if ($type === 'select') {
                $out['options'] = $options;
            }
            return $out;
        }, $fields));

        // Basic de-dupe by key (keep first)
        $seen = [];
        $deduped = [];
        foreach ($normalized as $f) {
            if ($f['key'] === '' || isset($seen[$f['key']])) continue;
            $seen[$f['key']] = true;
            $deduped[] = $f;
        }

        $existing = DB::table('category_spec_templates')->where('category_id', $categoryId)->first();
        if ($existing) {
            DB::table('category_spec_templates')
                ->where('category_id', $categoryId)
                ->update([
                    'fields' => json_encode($deduped),
                    'updated_at' => now(),
                ]);
        } else {
            DB::table('category_spec_templates')->insert([
                'category_id' => $categoryId,
                'fields' => json_encode($deduped),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => ['category_id' => (string) $categoryId, 'fields' => $deduped],
        ]);
    }
}
