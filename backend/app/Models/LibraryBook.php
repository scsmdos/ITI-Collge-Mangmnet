<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LibraryBook extends Model
{
    protected $table = 'iti_library_books';
    protected $fillable = [
        'title', 'author', 'subject', 'isbn', 'rack_no',
        'total_copies', 'available_copies',
        'issued_to_student', 'issued_to_roll',
        'issue_date', 'return_due_date', 'returned_date',
        'fine_amount', 'status', 'trade_subject'
    ];
}
