const fs = require('fs');
let code = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Add import
if (!code.includes("react-hot-toast")) {
  code = code.replace("import React, { useState, useEffect } from 'react'", "import React, { useState, useEffect } from 'react'\nimport { Toaster, toast } from 'react-hot-toast'");
}

// 2. Remove state
code = code.replace(/[ \t]*const \[alertError, setAlertError\] = useState\(''\)\n/g, "");
code = code.replace(/[ \t]*const \[alertSuccess, setAlertSuccess\] = useState\(''\)\n/g, "");

// 3. Replace calls
code = code.replace(/setAlertError\((['"`].*?['"`])\)/g, "toast.error($1)");
code = code.replace(/setAlertSuccess\((['"`].*?['"`])\)/g, "toast.success($1)");

// 4. Remove setTimeouts clearing the alert
code = code.replace(/[ \t]*setTimeout\(\(\) => (toast\.success|setAlertSuccess)\(''\), 3000\);?\n/g, "");

// 5. Remove remaining empty calls
code = code.replace(/(toast\.success|setAlertSuccess)\(''\);?/g, "");

// 6. Replace the JSX block
const jsxBlockRegex = /[ \t]*\{\/\* Top Banner Alert System \*\/\}[\s\S]*?\{\/\* Main Layout Grid \*\/\}/;
code = code.replace(jsxBlockRegex, `      <Toaster 
        position="top-right" 
        toastOptions={{
          duration: 3000,
          style: {
            background: '#ffffff',
            color: '#1e293b',
            fontSize: '12px',
            fontWeight: 'bold',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            borderRadius: '10px',
            border: '1px solid #f1f5f9'
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#f43f5e',
              secondary: '#fff',
            },
          },
        }} 
      />\n\n      {/* Main Layout Grid */}`);

fs.writeFileSync('src/App.jsx', code);
console.log('Done replacement');
