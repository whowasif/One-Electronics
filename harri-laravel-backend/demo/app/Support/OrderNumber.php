<?php

namespace App\Support;

class OrderNumber
{
    /**
     * Encode a numeric order id into a non-obvious string.
     * Reversible using the same secret key.
     */
    public static function encode(int $id): string
    {
        $secret = config('app.order_number_secret', env('ORDER_NUMBER_SECRET', 'one-electronics-order-secret'));
        // simple XOR-based reversible encoding, then base36
        $hash = $id ^ crc32($secret);
        return strtoupper(base_convert($hash, 10, 36));
    }

    /**
     * Decode an encoded order number back to its numeric id.
     * Returns null on failure.
     */
    public static function decode(string $orderNumber): ?int
    {
        $orderNumber = trim($orderNumber);
        if ($orderNumber === '') {
            return null;
        }

        $secret = config('app.order_number_secret', env('ORDER_NUMBER_SECRET', 'one-electronics-order-secret'));

        $value = intval(base_convert(strtolower($orderNumber), 36, 10));
        if ($value <= 0) {
            return null;
        }

        $id = $value ^ crc32($secret);
        if ($id <= 0) {
            return null;
        }

        return $id;
    }
}
