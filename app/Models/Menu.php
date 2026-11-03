<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Menu extends Model
{
    use HasFactory;

    protected $fillable = [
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
    ];

    protected $casts = [
        'target_id' => 'integer',
        'sort_order' => 'integer',
        'is_active' => 'boolean',
        'show_in_navigation' => 'boolean',
        'open_new_tab' => 'boolean',
    ];

    /**
     * Parent menu.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(
            self::class,
            'parent_id'
        );
    }

    /**
     * Child / submenu.
     */
    public function children(): HasMany
    {
        return $this->hasMany(
            self::class,
            'parent_id'
        )->orderBy('sort_order');
    }

    /**
     * Semua turunan menu secara recursive.
     */
    public function descendants(): HasMany
    {
        return $this->children()->with('descendants');
    }

    /**
     * Scope untuk menu aktif yang ditampilkan
     * pada navigasi public.
     */
    public function scopeVisible($query)
    {
        return $query
            ->where('is_active', true)
            ->where('show_in_navigation', true);
    }

    /**
     * Scope menu utama.
     */
    public function scopeRoot($query)
    {
        return $query->whereNull('parent_id');
    }
}
