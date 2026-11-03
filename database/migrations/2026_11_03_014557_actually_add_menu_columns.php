<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('menus', function (Blueprint $table) {
            $table->foreignId('parent_id')
                ->nullable()
                ->after('id')
                ->constrained('menus')
                ->nullOnDelete();

            $table->string('title')
                ->after('parent_id');

            $table->string('type')
                ->default('page')
                ->after('title');

            $table->unsignedBigInteger('target_id')
                ->nullable()
                ->after('type');

            $table->text('url')
                ->nullable()
                ->after('target_id');

            $table->string('slug')
                ->nullable()
                ->after('url');

            $table->unsignedInteger('sort_order')
                ->default(0)
                ->after('slug');

            $table->boolean('is_active')
                ->default(true)
                ->after('sort_order');

            $table->boolean('show_in_navigation')
                ->default(true)
                ->after('is_active');

            $table->boolean('open_new_tab')
                ->default(false)
                ->after('show_in_navigation');

            $table->index(['parent_id', 'sort_order']);
            $table->index(['is_active', 'show_in_navigation']);
            $table->index(['type', 'target_id']);
        });
    }

    public function down(): void
    {
        Schema::table('menus', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);

            $table->dropIndex(['parent_id', 'sort_order']);
            $table->dropIndex(['is_active', 'show_in_navigation']);
            $table->dropIndex(['type', 'target_id']);

            $table->dropColumn([
                'parent_id',
                'title',
                'type',
                'target_id',
                'url',
                'slug',
                'sort_order',
                'is_active',
                'show_in_navigation',
                'open_new_tab',
            ]);
        });
    }
};
