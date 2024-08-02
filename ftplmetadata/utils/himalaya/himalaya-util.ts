import {Attribute, HtmlJson} from './format';

type VueBindingMode = 'single' | 'event' | 'none';

// type NgBindingMode = 'single' | 'double' | 'event' | 'none';

export class HimalayaUtil {
    /**
     * 获取Vue的Prop属性
     * :value="'primary'" || type="primary"
     */
    static getVueAttr(htmlJson: HtmlJson, vueKey: string): Attribute | undefined {
        const key = HimalayaUtil.getVueAttrKey(vueKey);
        // 查找属性
        const attribute = htmlJson.attributes.find((attribute) => {
            const reg = new RegExp(`^(${key})$|^(:${key})$`);
            return reg.test(attribute.key);
        });
        return attribute;
    }

    /**
     * 获取Vue属性中的key
     * [name] ==> name
     * (click) ==> click
     */
    static getVueAttrKey(key: string): string {
        const mode = HimalayaUtil.getVueAttrKeyBindingMode(key);
        let match: RegExpMatchArray | null;
        let name = '';
        switch (mode) {
            case 'single':
                match = key.match(/^:([A-Za-z0-9-]*)$/);
                name = match ? match[1] : '';
                break;
            case 'event':
                match = key.match(/^@([A-Za-z0-9-]*)$/);
                name = match ? match[1] : '';
                break;
            case 'none':
                match = key.match(/^([A-Za-z0-9-]*)$/);
                name = match ? match[1] : '';
                break;
        }
        if (name) {
            return name;
        } else {
            throw new Error('获取vue属性名失败: ' + key);
        }
    }

    /**
     * 获取vue属性的绑定类型
     * [name] ==> 'oneWay'
     * (click) ==> 'event'
     */
    static getVueAttrKeyBindingMode(key: string): VueBindingMode {
        if (!HimalayaUtil.isVueAttr(key)) {
            throw new Error('不是Vue属性');
        }
        if (/^:[A-Za-z0-9-]*$/.test(key)) {
            return 'single';
        } else if (/^@[A-Za-z0-9-]*$/.test(key)) {
            return 'event';
        } else if (/^[A-Za-z0-9-]*$/.test(key)) {
            return 'none';
        } else {
            throw new Error('无效的vue属性');
        }
    }

    /**
     * 是否是vue属性
     */
    static isVueAttr(ngKey: string): boolean {
        if (/^:[A-Za-z0-9-]*$/.test(ngKey)) {
            return true;
        } else if (/^@[A-Za-z0-9-]*$/.test(ngKey)) {
            return true;
        } else if (/^[A-Za-z0-9-]*$/.test(ngKey)) {
            return true;
        } else {
            return false;
        }
    }

    static isVuePropAttrKey(key: string): boolean {
        const mode = HimalayaUtil.getVueAttrKeyBindingMode(key);
        return mode === 'single' || mode === 'none';
    }

    static exitsVueAttr(htmlJson: HtmlJson, key: string): boolean {
        return !!HimalayaUtil.getVueAttr(htmlJson, key);
    }
}
