const pkg = require('react-resizable-panels');
try {
  const version = require('react-resizable-panels/package.json').version;
  console.log('Version:', version);
} catch (e) {
  console.log('Version verification failed:', e.message);
}
console.log('Exports:', Object.keys(pkg));
