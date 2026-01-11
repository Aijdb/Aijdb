module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
    
    // Performance-related rules
    
    // Enforce exhaustive deps for hooks (prevents stale closures)
    'react-hooks/exhaustive-deps': 'warn',
    
    // Prevent unnecessary re-renders from inline functions
    // Note: This is a custom rule you'd need to add
    
    // Warn on console.log (should be removed in production)
    'no-console': ['warn', { allow: ['warn', 'error', 'time', 'timeEnd'] }],
    
    // Prevent unused variables (dead code)
    '@typescript-eslint/no-unused-vars': ['error', { 
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
    }],
  },
};
