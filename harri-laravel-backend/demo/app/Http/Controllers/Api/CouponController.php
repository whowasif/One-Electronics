<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use App\Models\Coupon;

class CouponController extends BaseController
{
    private function transform(Coupon $c): array
    {
        // Return fields exactly as they exist in the MySQL coupon table
        return [
            'id' => (string)$c->id,
            'coupon_name' => $c->coupon_name,
            'coupon_type' => $c->coupon_type,
            'amount' => (float)$c->amount,
            'expire_date' => $c->expire_date?->toDateString(),
            'coupon_code' => $c->coupon_code,
            'terms' => $c->terms,
            'active' => (bool)$c->active,
            'minimum_amount' => (float)$c->minimum_amount,
        ];
    }

    public function index(Request $request)
    {
        $coupons = Coupon::query()->orderByDesc('id')->get()->map(fn($c) => $this->transform($c));
        return response()->json($coupons);
    }

    public function single(string $id)
    {
        $coupon = Coupon::find($id);
        if (!$coupon) return response()->json(['message' => 'Not found'], 404);
        return response()->json($this->transform($coupon));
    }

    public function add(Request $request)
    {
        $data = $request->all();
        $rules = [
            'coupon_name' => 'required|string',
            // coupon_type omitted from form; default applied below
            'amount' => 'required|numeric',
            'expire_date' => 'required|date',
            'coupon_code' => 'required|string|unique:coupon,coupon_code',
            'terms' => 'nullable|string',
            'active' => 'nullable|boolean',
            'minimum_amount' => 'required|numeric',
        ];
        $v = \Validator::make($data, $rules);
        if ($v->fails()) {
            return response()->json(['message' => 'Validation failed', 'errors' => $v->errors()], 422);
        }
        try {
            $coupon = Coupon::create([
                'coupon_name' => $data['coupon_name'],
                // legacy column may be numeric or short; use a safe default '0'
                'coupon_type' => $data['coupon_type'] ?? '0',
                'amount' => $data['amount'],
                'expire_date' => $data['expire_date'],
                'coupon_code' => $data['coupon_code'],
                'terms' => $data['terms'] ?? null,
                'active' => $data['active'] ?? true,
                'minimum_amount' => $data['minimum_amount'],
            ]);
            return response()->json($this->transform($coupon), 201);
        } catch (\Throwable $e) {
            \Log::error('coupon.add.error', ['error' => $e->getMessage(), 'payload' => $data]);
            return response()->json(['message' => 'Could not create coupon', 'error' => $e->getMessage()], 500);
        }
    }

    public function edit(Request $request, string $id)
    {
        $coupon = Coupon::find($id);
        if (!$coupon) return response()->json(['message' => 'Not found'], 404);
        $data = $request->all();
        $rules = [
            'coupon_name' => 'sometimes|string',
            'coupon_type' => 'sometimes|string',
            'amount' => 'sometimes|numeric',
            'expire_date' => 'sometimes|date',
            'coupon_code' => 'sometimes|string|unique:coupon,coupon_code,' . $coupon->id,
            'terms' => 'sometimes|string',
            'active' => 'sometimes|boolean',
            'minimum_amount' => 'sometimes|numeric',
        ];
        $v = \Validator::make($data, $rules);
        if ($v->fails()) {
            return response()->json(['message' => 'Validation failed', 'errors' => $v->errors()], 422);
        }
        try {
            $coupon->update([
                'coupon_name' => $data['coupon_name'] ?? $coupon->coupon_name,
                'coupon_type' => $data['coupon_type'] ?? $coupon->coupon_type,
                'amount' => $data['amount'] ?? $coupon->amount,
                'expire_date' => $data['expire_date'] ?? $coupon->expire_date,
                'coupon_code' => $data['coupon_code'] ?? $coupon->coupon_code,
                'terms' => $data['terms'] ?? $coupon->terms,
                'active' => $data['active'] ?? $coupon->active,
                'minimum_amount' => $data['minimum_amount'] ?? $coupon->minimum_amount,
            ]);
            return response()->json($this->transform($coupon->fresh()));
        } catch (\Throwable $e) {
            \Log::error('coupon.edit.error', ['error' => $e->getMessage(), 'id' => $id, 'payload' => $data]);
            return response()->json(['message' => 'Could not update coupon', 'error' => $e->getMessage()], 500);
        }
    }

    public function delete(string $id)
    {
        $coupon = Coupon::find($id);
        if (!$coupon) return response()->json(['success' => false, 'message' => 'Not found'], 404);
        try {
            $coupon->delete();
            return response()->json(['success' => true, 'message' => 'Deleted']);
        } catch (\Throwable $e) {
            \Log::error('coupon.delete.error', ['error' => $e->getMessage(), 'id' => $id]);
            return response()->json(['success' => false, 'message' => 'Could not delete coupon', 'error' => $e->getMessage()], 500);
        }
    }
}
