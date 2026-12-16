'use strict';

const hasOwn = Object.prototype.hasOwnProperty;

// Handlebars v3 only denylists a few names (constructor, __proto__, ...), so templates can
// still reach inherited members. Restrict context/data lookups to own properties, matching
// the v4 default (allowProtoPropertiesByDefault/allowProtoMethodsByDefault: false).
function harden(handlebars) {
    const Base = handlebars.JavaScriptCompiler;

    function OwnPropertyCompiler() {}
    OwnPropertyCompiler.prototype = Object.create(Base.prototype);
    OwnPropertyCompiler.prototype.constructor = OwnPropertyCompiler;
    OwnPropertyCompiler.prototype.compiler = OwnPropertyCompiler;
    OwnPropertyCompiler.prototype.nameLookup = function (parent, name, type) {
        const lookup = Base.prototype.nameLookup.call(this, parent, name, type);
        if (type !== 'context' && type !== 'data') {
            return lookup;
        }
        const isOwn = [this.aliasable('Object.prototype.hasOwnProperty'), '.call(', parent, ',', JSON.stringify(name), ')'];
        return ['(', isOwn, ' ? ', lookup, ' : undefined)'];
    };
    OwnPropertyCompiler.isValidJavaScriptVariableName = Base.isValidJavaScriptVariableName;
    OwnPropertyCompiler.RESERVED_WORDS = Base.RESERVED_WORDS;

    handlebars.JavaScriptCompiler = OwnPropertyCompiler;

    handlebars.registerHelper('lookup', (obj, field) => {
        if (obj === null || obj === undefined) {
            return obj;
        }
        return hasOwn.call(obj, field) ? obj[field] : undefined;
    });

    return handlebars;
}

module.exports = harden;
