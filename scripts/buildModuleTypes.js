const fs = require('fs');
const path = require('path');

const PACKAGE_DIR = path.join(__dirname, '../package');

fs.readdirSync(PACKAGE_DIR)
  .filter((file) => file.endsWith('.d.ts'))
  .forEach((file) => {
    const declarations = fs.readFileSync(path.join(PACKAGE_DIR, file), 'utf8');

    fs.writeFileSync(
      path.join(PACKAGE_DIR, file.replace('.d.ts', '.d.mts')),
      declarations.replace(/from '(\.\/[^']+)'/g, "from '$1.mjs'")
    );
  });
