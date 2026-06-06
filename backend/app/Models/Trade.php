<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Trade extends Model
{
    protected $table = 'iti_trades';

    protected $fillable = ['name', 'code', 'duration_years'];

    public function students(): HasMany
    {
        return $this->hasMany(Student::class, 'trade_id');
    }

    public function instructors(): HasMany
    {
        return $this->hasMany(Instructor::class, 'trade_id');
    }

    public function inventories(): HasMany
    {
        return $this->hasMany(Inventory::class, 'trade_id');
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'trade_id');
    }
}
