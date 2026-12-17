const Lab = require('lab'),
      lab = exports.lab = Lab.script(),
      describe = lab.experiment,
      it = lab.it,
      expect = require('code').expect,
      { buildRenderer, testRunner } = require('../spec-helpers');

describe('pluck helper', function() {
    const context = {
        users: [
          { 'user': 'barney', 'age': 36 },
          { 'user': 'fred',   'age': 40 }
        ],
        null: null,
        undefined: undefined,
    };

    const runTestCases = testRunner({context});

    it('should get the values from all elements in collection', function(done) {
        runTestCases([
            {
                input: '{{pluck users "age"}}',
                output: '36,40',
            },
            {
                input: '{{#each (pluck users "user")}}hello {{this}} {{/each}}',
                output: 'hello barney hello fred ',
            },
        ], done);
    });

    it('should return undefined when accessing proto/constructor', function(done) {
        runTestCases([
            {
                input: '{{pluck users "__proto__"}}',
                output: ',',
            },
            {
                input: '{{pluck users "constructor"}}',
                output: ',',
            },
        ], done);
    });

    it('should convert the key to a string once', function(done) {
        let calls = 0;
        const key = { toString: () => (calls++ === 0 ? 'a' : 'b') };
        const pluck = buildRenderer().handlebars.helpers.pluck;

        expect(pluck([{a: 1, b: 2}, {b: 3}], key)).to.equal([1, undefined]);
        expect(calls).to.equal(1);
        done();
    });

    it('should return empty array when null is provided', function(done) {
        runTestCases([
            {
                input: '{{pluck null "age"}}',
                output: '',
            },
            {
                input: '{{pluck undefined "age"}}',
                output: '',
            },
        ], done);
    });
});
