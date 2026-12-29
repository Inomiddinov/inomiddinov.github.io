Codera's browser runtimes contain unmodified upstream software.

Pyodide: Mozilla Public License 2.0 (see MPL-2.0.txt).
Source and release information: https://github.com/pyodide/pyodide
NPM package and exact release: https://www.npmjs.com/package/pyodide
The Pyodide runtime also embeds CPython and its standard library.
CPython copyright and licensing: https://docs.python.org/3/license.html
CPython source/release information: https://github.com/python/cpython

sql.js: MIT license (see sql.js-LICENSE.txt and sql.js-AUTHORS.txt).
Source: https://github.com/sql-js/sql.js
NPM package: https://www.npmjs.com/package/sql.js
SQLite itself is in the public domain: https://www.sqlite.org/copyright.html

The package-lock.json for Codera records the exact versions and package integrity
checks for the released runtimes. The Pyodide lockfile records the embedded
Python version. No additional Python wheel packages are distributed by Codera.
