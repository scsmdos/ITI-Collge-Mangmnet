const fs = require('fs');

let code = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Check if we already have apiFetch
if (!code.includes('const apiFetch = async')) {
  // Insert apiFetch right before loadCoreData
  const apiFetchCode = `
  // Custom fetch wrapper to inject auth token
  const apiFetch = async (url, options = {}) => {
    const token = localStorage.getItem('iti_token');
    const headers = {
      ...options.headers,
      ...(token ? { 'Authorization': \`Bearer \${token}\` } : {})
    };
    
    const response = await fetch(url, { ...options, headers });
    
    if (response.status === 401) {
      setIsAuthenticated(false);
      localStorage.removeItem('iti_token');
      localStorage.removeItem('iti_user');
      toast.error('Session expired. Please login again.');
    }
    
    return response;
  };

  // Load all core data from APIs
`;
  code = code.replace('  // Load all core data from APIs\n', apiFetchCode);
}

// 2. Replace all "await fetch(" with "await apiFetch(" inside App.jsx methods
// We can't replace the global fetch if we don't want to, but it's safer to just regex replace
code = code.replace(/await fetch\(/g, 'await apiFetch(');

// 3. Update initial state for isAuthenticated
code = code.replace(
  "const [isAuthenticated, setIsAuthenticated] = useState(false)",
  "const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('iti_token'))"
);

// 4. Update logout handler
const logoutCode = `                          localStorage.removeItem('iti_token');
                          localStorage.removeItem('iti_user');
                          apiFetch(\`\${API_BASE_URL}/api/logout\`, { method: 'POST' }).catch(()=>console.log('logout error'));
                          setSidebarCollapsed(true);`;

code = code.replace(
  "setSidebarCollapsed(true);",
  logoutCode
);

fs.writeFileSync('src/App.jsx', code);
console.log('Fetch updated');
