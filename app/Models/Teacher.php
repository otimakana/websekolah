<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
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
    ];

    protected $casts = [
        'photo_media_id' => 'integer',
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function photoMedia(): BelongsTo
    {
        return $this->belongsTo(
            Media::class,
            'photo_media_id'
        );
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeGuru($query)
    {
        return $query->where('type', 'guru');
    }

    public function scopeTendik($query)
    {
        return $query->where('type', 'tendik');
    }
}
