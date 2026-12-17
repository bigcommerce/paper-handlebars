'use strict';

const Code = require('code');
const Lab = require('lab');
const lab = exports.lab = Lab.script();
const expect = Code.expect;
const it = lab.it;
const describe = lab.describe;

const HandlebarsRenderer = require('../../index');

const logger = { info() {}, warn() {}, error() {}, debug() {}, log() {} };

describe('v3 own-property lookup', () => {
    ['v3', 'v4'].forEach(version => {
        describe(version, () => {
            const render = (template, context) =>
                new HandlebarsRenderer({}, {}, version, logger).renderString(template, context);

            it('does not resolve inherited members', async () => {
                const result = await render(
                    '[{{#if list.push}}push{{/if}}{{#if valueOf}}valueOf{{/if}}{{#if __lookupSetter__}}setter{{/if}}]',
                    { list: [1] },
                );
                expect(result).to.equal('[]');
            });

            it('does not resolve inherited members through lookup', async () => {
                const result = await render('[{{#if (lookup list "push")}}push{{/if}}]', { list: [1] });
                expect(result).to.equal('[]');
            });

            it('does not reach Function through a stateful lookup key', async () => {
                const result = await render(
                    '[{{#with (lookup (lookup "s" "sub") (extend (JSONparseSafe \'{"0":"safe","1":"constructor","length":2}\') ' +
                    'toString=(lookup (JSONparseSafe "[]") "shift")))}}{{name}}{{/with}}]',
                    {},
                );
                expect(result).to.equal('[]');
            });

            it('coerces the lookup key once', async () => {
                let calls = 0;
                const key = { toString: () => (calls++ ? 'constructor' : 'name') };
                const result = await render('[{{#with (lookup fn key)}}{{name}}{{/with}}]', { fn: function fn() {}, key });
                expect(result).to.equal('[]');
            });

            it('does not resolve inherited members as helpers', async () => {
                for (const template of ['[{{valueOf}}]', '[{{hasOwnProperty "a"}}]', '[{{__lookupSetter__ "__proto__"}}]']) {
                    const result = await render(template, { a: 1 }).catch(() => '[]');
                    expect(result).to.equal('[]');
                }
            });

            it('does not resolve inherited members as partials', async () => {
                for (const template of ['{{> toString}}', '{{> valueOf}}']) {
                    const error = await render(template, {}).then(() => null, e => e);
                    expect(error.message).to.include('could not be found');
                }
            });

            it('still resolves own properties', async () => {
                const result = await render(
                    '{{list.length}}{{s.length}}{{obj.x.y}}{{lookup list 1}}{{#each list as |it i|}}{{i}}{{it}}{{../s}}{{/each}}{{@root.s}}',
                    { list: ['a', 'b'], s: 'hi', obj: { x: { y: 1 } } },
                );
                expect(result).to.equal('221b0ahi1bhihi');
            });
        });
    });
});
