<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use Illuminate\Http\Request;
use App\Models\Application;
use App\Models\ApplicationPost;

class ApplicationController extends BaseController
{
    /**
     * List applications (admin)
     */
    public function index(Request $request)
    {
        $query = Application::query()->orderByDesc('id');
        if ($request->has('post_id')) {
            $query->where('application_post_id', $request->post_id);
        }
        $apps = $query->get();
        return response()->json(['success'=>true,'data'=>$apps]);
    }

    /**
     * Show single application
     */
    public function show($id)
    {
        $app = Application::findOrFail($id);
        return response()->json(['success'=>true,'data'=>$app]);
    }

    /**
     * Delete an application (optional admin action)
     */
    public function destroy($id)
    {
        $app = Application::findOrFail($id);
        $app->delete();
        return response()->json(['success'=>true,'message'=>'Application deleted']);
    }

    public function recent()
    {
        $applications = Application::query()
            ->orderByDesc('id')
            ->limit(10)
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }
}
