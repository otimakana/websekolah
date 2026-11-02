<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('videos', function (Blueprint $table) {
            $table->id();

            $table->string('title');

            // URL asli YouTube yang dimasukkan admin
            $table->text('youtube_url');

            // ID video YouTube, misalnya dQw4w9WgXcQ
            $table->string('youtube_id')->nullable();

            $table->text('description')->nullable();

            // Bisa menggunakan thumbnail dari Media Library
            $table->foreignId('thumbnail_media_id')
                ->nullable()
                ->constrained('media')
                ->nullOnDelete();

            $table->timestamp('published_at')->nullable();

            $table->boolean('is_published')->default(false);

            $table->timestamps();

            $table->index('youtube_id');
            $table->index('published_at');
            $table->index('is_published');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('videos');
    }
};
