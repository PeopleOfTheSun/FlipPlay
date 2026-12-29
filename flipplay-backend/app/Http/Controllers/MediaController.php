<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $media = Media::with('users')->latest()->get();

        return MediaResource::collection($media);
    }

    public function show(Media $medium): MediaResource
    {
        $medium->load('users');

        return new MediaResource($medium);
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('file_path')) {
            $data['file_path'] = $request->file('file_path')->store('media', 'public');
        }

        $medium = Media::create($data);
        $medium->load('users');

        return (new MediaResource($medium))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $medium): MediaResource
    {
        $data = $request->validated();

        if ($request->hasFile('file_path')) {
            if ($medium->file_path && Storage::disk('public')->exists($medium->file_path)) {
                Storage::disk('public')->delete($medium->file_path);
            }

            $data['file_path'] = $request->file('file_path')->store('media', 'public');
        }

        $medium->update($data);
        $medium->load('users');

        return new MediaResource($medium);
    }

    public function destroy(Media $medium): JsonResponse
    {
        if ($medium->file_path && Storage::disk('public')->exists($medium->file_path)) {
            Storage::disk('public')->delete($medium->file_path);
        }

        $medium->delete();

        return response()->json([
            'message' => 'Media deleted successfully',
        ], 200);
    }
}
