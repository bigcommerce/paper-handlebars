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
