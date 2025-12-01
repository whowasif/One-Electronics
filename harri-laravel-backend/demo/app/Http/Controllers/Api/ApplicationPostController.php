<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller as BaseController;
use Illuminate\Http\Request;
use App\Models\ApplicationPost;

class ApplicationPostController extends BaseController
{
    public function index()
    {
        $posts = ApplicationPost::query()->orderByDesc('id')->get();
        return response()->json(['success'=>true,'data'=>$posts]);
    }

    public function show($id)
    {
        $post = ApplicationPost::findOrFail($id);
        return response()->json(['success'=>true,'data'=>$post]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'position' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'short_details' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'job_type' => 'nullable|string|max:100',
        ]);
        $post = ApplicationPost::create($data);
        return response()->json(['success'=>true,'data'=>$post,'message'=>'Job post created'],201);
    }

    public function update(Request $request, $id)
    {
        $post = ApplicationPost::findOrFail($id);
        $data = $request->validate([
            'position' => 'sometimes|required|string|max:255',
            'title' => 'sometimes|required|string|max:255',
            'short_details' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'job_type' => 'nullable|string|max:100',
        ]);
        $post->update($data);
        return response()->json(['success'=>true,'data'=>$post,'message'=>'Job post updated']);
    }

    public function destroy($id)
    {
        $post = ApplicationPost::findOrFail($id);
        $post->delete();
        return response()->json(['success'=>true,'message'=>'Job post deleted']);
    }
}
