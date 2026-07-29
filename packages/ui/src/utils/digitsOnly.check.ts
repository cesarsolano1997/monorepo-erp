// Correr:  npx esbuild packages/ui/src/utils/digitsOnly.check.ts --bundle --platform=node | node
import assert from 'node:assert'
import { digitsOnly } from './digitsOnly'

assert.equal(digitsOnly('20261234'), '20261234')
assert.equal(digitsOnly('2026abc1234'), '20261234')
assert.equal(digitsOnly('-12.5'), '125')
assert.equal(digitsOnly('  '), '')
assert.equal(digitsOnly(''), '')
assert.equal(digitsOnly('²³'), '')

console.log('digitsOnly ok')
