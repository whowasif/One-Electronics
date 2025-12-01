<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use App\Models\ApplicationPost;

class CareerController extends BaseController
{
    /**
     * GET /api/careers
     * Returns all application posts and distinct positions
     */
    public function index()
    {
        $posts = ApplicationPost::query()
            ->orderByDesc('id')
            ->get(['id','position','title','short_details','location','job_type']);

        $positions = ApplicationPost::query()
            ->select('position')
            ->distinct()
            ->orderBy('position')
            ->pluck('position');

        return response()->json([
            'success' => true,
            'data' => [
                'posts' => $posts,
                'positions' => $positions,
            ],
        ]);
    }
}
