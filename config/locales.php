<?php

return [

    'supported' => ['en', 'my', 'zh'],

    'default' => 'my',

    /*
    | Public URLs are locale-free (e.g. /news). Language is chosen via
    | session/cookie. Legacy /en/*, /my/*, /zh/* paths 301 to the clean URL.
    */

    /*
    | Content translations fall through this list after the active locale.
    | Requested locale -> my -> en.
    */
    'fallback' => ['my', 'en'],

    'cookie' => 'locale',

    /*
    | Admin dashboard lives outside the public locale prefix.
    | http://127.0.0.1:8000/mongla/admin
    */
    'admin_prefix' => 'mongla',

];
