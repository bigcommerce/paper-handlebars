const merge = require('./mixinDeep');
const {Remarkable} = require('remarkable');
const {linkify} = require('remarkable/linkify');

module.exports = function markdown(config) {

    if (typeof config === 'string') {
        return helper.apply(this, arguments);
    }

    config = config || {};
    if (config.fn || config.hash || arguments.length > 1) {
        return helper.apply(this, arguments);
    }

    function helper(context, options) {

        if (typeof context === 'string') {
            const opts = merge({}, config, options);
            const md = buildRemarkable(opts);
            return md.render(context);
        }

        if (typeof context === 'object' && typeof context.fn === 'function') {
            options = context;
            context = {};
        }

        options = merge({html: true, breaks: true}, config, options);
        options = merge({}, options, options.markdown, options.hash);
        if (Object.hasOwnProperty.call(options, 'lang')) {
            options.langPrefix = options.lang;
        }

        const md = buildRemarkable(options);
        const ctx = merge({}, options, (this && this.context) || this || {}, context);
        return md.render(options.fn(ctx));
    }

    function buildRemarkable(options) {
        const remarkable = options.linkify === true ? new Remarkable(options).use(linkify) : new Remarkable(options);
        delete options.linkify;
        return remarkable;
    }

    return helper;
};
