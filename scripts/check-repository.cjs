const { execFileSync, spawnSync } = require('node:child_process');

const paths = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0');
const localEnv = /(?:^|\/)\.env(?:\.|$)/;
const credentials = /\.(?:key|p12|pfx|keystore|jks)$/i;

for (const path of paths) {
  if ((localEnv.test(path) && path !== '.env.example') || credentials.test(path)) {
    console.error(`Remove the local environment or credential file from the Git index: ${path}`);
    process.exitCode = 1;
  }
}

if (paths.includes('.env.example')) {
  const template = execFileSync('git', ['show', ':.env.example'], { encoding: 'utf8' });
  const blankOrComment = /^\s*(?:#.*)?$/;
  const publicPlaceholder = /^EXPO_PUBLIC_[A-Z0-9_]+=$/;
  if (
    template
      .split(/\r?\n/)
      .some((line) => !blankOrComment.test(line) && !publicPlaceholder.test(line))
  ) {
    console.error('List public variable names with blank values in the indexed .env.example.');
    process.exitCode = 1;
  }
}

const privateKeys = spawnSync(
  'git',
  ['grep', '--cached', '-l', '-I', '-E', '-e', '^-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----'],
  { stdio: 'ignore' },
);

if (privateKeys.status === 0) {
  console.error('The Git index contains private key material. Remove it before committing.');
  process.exitCode = 1;
} else if (privateKeys.status !== 1) {
  console.error('Could not check the Git index for private keys.');
  process.exitCode = 1;
}
