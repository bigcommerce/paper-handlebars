const Lab = require('lab'),
      lab = exports.lab = Lab.script(),
      describe = lab.experiment,
      it = lab.it,
      expect = require('code').expect,
      { buildRenderer, testRunner } = require('../spec-helpers');

function keyReturning(...names) {
    let calls = 0;
    return {
        toString: () => names[Math.min(calls++, names.length - 1)],
        calls: () => calls,
    };
}

describe('pick helper', function() {
    const pick = (...args) => buildRenderer().handlebars.helpers.pick(...args, {});
    const runTestCases = testRunner({context: {obj: {a: 1, b: 2, c: 3}, keys: ['a', 'c']}});

    it('should pick own properties', function(done) {
        expect(pick({a: 1, b: 2}, ['a', 'missing'])).to.equal({a: 1});
        runTestCases([
            {
                input: '{{#with (pick obj keys)}}{{a}}-{{b}}-{{c}}{{/with}}',
                output: '1--3',
            },
        ], done);
    });

    it('should skip inherited properties', function(done) {
        expect(pick({a: 1}, ['toString', 'hasOwnProperty', 'a'])).to.equal({a: 1});
        expect(pick('abc', ['length', 'toString'])).to.equal({length: 3});
        done();
    });

    it('should return an empty object for a missing target or non-array paths', function(done) {
        expect(pick(null, ['a'])).to.equal({});
        expect(pick(undefined, ['a'])).to.equal({});
        expect(pick({a: 1}, 'a')).to.equal({});
        done();
    });

    it('should convert each key to a string once', function(done) {
        const key = keyReturning('a', 'b', 'c');
        expect(pick({a: 1, b: 2}, [key])).to.equal({a: 1});
        expect(key.calls()).to.equal(1);
        done();
    });
});
