import {format, HtmlJson} from './format';
import lexer from './lexer';
import parser from './parser';
import {toHTML} from './stringify';
import {ParseDefaults, parseDefaults} from './tags';

export function parse(str: string, options: ParseDefaults = parseDefaults): HtmlJson[] {
    const tokens = lexer(str, options);
    const nodes = parser(tokens, options);
    return format(nodes, options);
}

export function stringify(ast: HtmlJson[], options: ParseDefaults = parseDefaults): string {
    return toHTML(ast, options);
}

export {HtmlJson, Attribute} from './format';
export {ParseDefaults} from './tags';

export const Himalaya = {
    parse,
    stringify,
    parseDefaults: parseDefaults,
};

export * from './himalaya-util';
