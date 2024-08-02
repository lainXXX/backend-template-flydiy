import {arrayIncludes} from './compat';
import {Attribute, HtmlJson} from './format';
import {ParseDefaults} from './tags';

export function formatAttributes(attributes: Attribute[]): string {
    return attributes.reduce((attrs, attribute) => {
        const {key, value} = attribute;
        if (value) {
            const quoteEscape = value.indexOf('"') !== -1;
            const quote = quoteEscape ? '\'' : '"';
            return `${attrs} ${key}=${quote}${value}${quote}`;
        } else {
            return `${attrs} ${key}`;
        }
    }, '');
}

export function toHTML(tree: HtmlJson[], options: ParseDefaults): string {
    return tree.map((node) => {
        if (node.type === 'text') {
            return node.content;
        }
        if (node.type === 'comment') {
            return `<!--${node.content}-->`;
        }
        const {tagName, attributes, children} = node;
        const isSelfClosing = arrayIncludes(options.voidTags, tagName);
        return isSelfClosing
            ? `<${tagName}${formatAttributes(attributes)}>`
            : `<${tagName}${formatAttributes(attributes)}>${toHTML(children, options)}</${tagName}>`;
    }).join('');
}

export default {toHTML};
