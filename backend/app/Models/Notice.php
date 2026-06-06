<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notice extends Model
{
    protected $table = 'iti_notices';
    protected $fillable = [
        'title', 'content', 'category', 'priority', 'audience',
        'posted_by', 'valid_till', 'event_date', 'event_venue', 'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];
}
