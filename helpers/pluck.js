'use strict';

const factory = () => {
    return function(collection, path) {
        if (collection && Array.isArray(collection)) {
            const key = String(path);
            return collection.map(item => Object.hasOwnProperty.call(item, key) ? item[key] : undefined);
        }
        return [];
    };
};

module.exports = [{
    name: 'pluck',
    factory: factory,
}];
