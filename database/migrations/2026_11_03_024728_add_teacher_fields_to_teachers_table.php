<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teachers', function (Blueprint $table) {
            $table->string('name')->after('id');
            $table->string('nip')->nullable()->index();
            $table->enum('type', ['guru', 'tendik'])->default('guru')->index();
            $table->string('position')->nullable();
            $table->string('subject')->nullable();
            $table->foreignId('photo_media_id')
                ->nullable()
                ->constrained('media')
                ->nullOnDelete();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('bio')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();

            $table->index(['type', 'is_active', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::table('teachers', function (Blueprint $table) {
            $table->dropForeign(['photo_media_id']);

            $table->dropIndex(['nip']);
            $table->dropIndex(['type']);
            $table->dropIndex(['is_active']);
            $table->dropIndex(['type', 'is_active', 'sort_order']);

            $table->dropColumn([
                'name',
                'nip',
                'type',
                'position',
                'subject',
                'photo_media_id',
                'email',
                'phone',
                'bio',
                'sort_order',
                'is_active',
            ]);
        });
    }
};
