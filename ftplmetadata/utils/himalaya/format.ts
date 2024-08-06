export function splitHead(str: string, sep: string): string[] {
    const idx = str.indexOf(sep);
    if (idx === -1) return [str];
    return [str.slice(0, idx), str.slice(idx + sep.length)];
}

export function unquote(str: string): string {
    const car = str.charAt(0);
    const end = str.length - 1;
    const isQuoteStart = car === '"' || car === '\'';
    if (isQuoteStart && car === str.charAt(end)) {
        return str.slice(1, end);
    }
    return str;
}

export interface Attribute {
    key: string;
    value: string;
}

export interface HtmlJson {
    type: 'element' | 'text' | 'comment';
    tagName?: string;
    children: HtmlJson[];
    attributes: Attribute[];
    content?: string;
    position?: string;
}

export function format(nodes: any[], options: any): HtmlJson[] {
    return nodes.map((node) => {
        const type = node.type;
        let outputNode: any;
        if (type === 'element') {
            outputNode = {
                type,
                tagName: node.tagName,
                attributes: formatAttributes(node.attributes as string[]),
                children: format(node.children, options),
            };
        } else {
            outputNode = {
                type,
                content: node.content,
                attributes: [],
            };
        }
        if (options.includePositions) {
            outputNode.position = node.position;
        }
        return outputNode;
    });
}

export function formatAttributes(attributes: string[]): Attribute[] {
    return attributes.map((attribute) => {
        const parts = splitHead(attribute.trim(), '=');
        const key = parts[0];
        const value = typeof parts[1] === 'string'
            ? unquote(parts[1])
            : null as any;
        return {
            key,
            value,
        };
    });
}
