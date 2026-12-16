'use strict';

const hasOwn = Object.prototype.hasOwnProperty;
const toKey = field => (typeof field === 'symbol' ? field : String(field));

// Handlebars v3 only denylists a few names (constructor, __proto__, ...), so templates can
// still reach inherited members as values, helpers or partials. Restrict every lookup to own
// properties, matching the v4 default (allowProtoPropertiesByDefault/allowProtoMethodsByDefault: false).
function harden(handlebars) {
    const Base = handlebars.JavaScriptCompiler;

    function OwnPropertyCompiler() {}
    OwnPropertyCompiler.prototype = Object.create(Base.prototype);
    OwnPropertyCompiler.prototype.constructor = OwnPropertyCompiler;
    OwnPropertyCompiler.prototype.compiler = OwnPropertyCompiler;
    OwnPropertyCompiler.prototype.nameLookup = function (parent, name, type) {
        const lookup = Base.prototype.nameLookup.call(this, parent, name, type);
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
        // Coerce once: a field with a stateful toString could pass the check as one key and read another.
        const key = toKey(field);
        return hasOwn.call(obj, key) ? obj[key] : undefined;
    });

    const ownPartial = (partials, name) => (hasOwn.call(partials, name) ? partials[name] : undefined);
    handlebars.VM = Object.assign({}, handlebars.VM, {
        resolvePartial(partial, context, options) {
            if (!partial) {
                return ownPartial(options.partials, options.name);
            }
            if (!partial.call && !options.name) {
                options.name = partial;
                return ownPartial(options.partials, partial);
            }
            return partial;
        },
    });

    return handlebars;
}

module.exports = harden;
