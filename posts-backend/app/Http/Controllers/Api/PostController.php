<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    // 1. عرض كل المقالات (Read)
    public function index()
    {
        return response()->json(Post::latest()->get());
    }

    // 2. إضافة مقال جديد (Create)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title'   => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post = Post::create($validated);

        return response()->json($post, 201);
    }

    // عرض مقال واحد فقط
    public function show(Post $post)
    {
        return response()->json($post);
    }

    // 3. تعديل مقال موجود (Update)
    public function update(Request $request, Post $post)
    {
        $validated = $request->validate([
            'title'   => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post->update($validated);

        return response()->json($post);
    }

    // 4. حذف مقال (Delete)
    public function destroy(Post $post)
    {
        $post->delete();

        return response()->json(['message' => 'تم حذف المقال بنجاح']);
    }
}