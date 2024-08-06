import {HimalayaUtil} from './himalaya-util';
import {HtmlJson, parse} from './index';

/**
 * TODO 增加后续的单元测试
 */
describe('Vue HimalayaUtil', () => {
    let htmlJson: HtmlJson;
    beforeEach(() => {
    });
    it('获取属性里面的key', () => {
        expect(HimalayaUtil.getVueAttrKey('class')).toEqual('class');
        expect(HimalayaUtil.getVueAttrKey('loading')).toEqual('loading');
        expect(HimalayaUtil.getVueAttrKey(':loading')).toEqual('loading');
        expect(HimalayaUtil.getVueAttrKey('@click')).toEqual('click');
    });
    it('获取Vue属性', () => {
        htmlJson = parse(`<a-button class="custom"
                                       [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
                                        #button type="primary" :loading="loading" @click="onClick($event, button)"></nzm-button>`)[0];
        expect(HimalayaUtil.getVueAttr(htmlJson, 'class')).toEqual({
            key: 'class',
            value: 'custom',
        });
        expect(HimalayaUtil.getVueAttr(htmlJson, 'loading')).toEqual({
            key: ':loading',
            value: 'loading',
        });
        expect(HimalayaUtil.getVueAttr(htmlJson, ':loading')).toEqual({
            key: ':loading',
            value: 'loading',
        });
    });

    // it('测试-只获取普通属性', () => {
    //   htmlJson = parse(`<nzm-button class="custom"
    //                                      [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
    //                                       #button type="primary" [loading]="loading" (click)="onClick($event, button)"></nzm-button>`)[0];
    //   expect(HimalayaUtil.getAttr(htmlJson, 'class')).toEqual({key: 'class', value: 'custom'});
    //   expect(HimalayaUtil.getAttr(htmlJson, 'loading')).toBeUndefined();
    //   expect(HimalayaUtil.getAttr(htmlJson, '[loading]')).toEqual({key: '[loading]', value: 'loading'});
    //   expect(HimalayaUtil.getAttr(htmlJson, '[(loading)]')).toBeUndefined();
    // });
    //
    // it('测试-获取ng属性', () => {
    //   htmlJson = parse(`<nzm-button class="custom"
    //                                      [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
    //                                       #button type="primary" [loading]="loading" (click)="onClick($event, button)"></nzm-button>`)[0];
    //   expect(HimalayaUtil.getNgAttr(htmlJson, 'class')).toEqual({key: 'class', value: 'custom'});
    //   expect(HimalayaUtil.getNgAttr(htmlJson, 'loading')).toEqual({key: '[loading]', value: 'loading'});
    //   expect(HimalayaUtil.getNgAttr(htmlJson, '[loading]')).toEqual({key: '[loading]', value: 'loading'});
    //   expect(HimalayaUtil.getNgAttr(htmlJson, '[(loading)]')).toEqual({key: '[loading]', value: 'loading'});
    //   expect(HimalayaUtil.getNgAttr(htmlJson, '(click)')).toEqual({key: '(click)', value: 'onClick($event, button)'});
    // });
    // it('测试-获取ng属性的key', () => {
    //   htmlJson = parse(`<nzm-button class="custom"
    //                                      [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
    //                                       #button type="primary" [loading]="loading" (click)="onClick($event, button)"></nzm-button>`)[0];
    //   expect(HimalayaUtil.getNgAttrKey('class')).toEqual('class');
    //   expect(HimalayaUtil.getNgAttrKey('loading')).toEqual('loading');
    //   expect(HimalayaUtil.getNgAttrKey('[(loading)]')).toEqual('loading');
    //   expect(HimalayaUtil.getNgAttrKey('[loading]')).toEqual('loading');
    //   expect(HimalayaUtil.getNgAttrKey('(click)')).toEqual('click');
    //   expect(HimalayaUtil.getNgAttrKey.bind(null, '[click)]')).toThrowError('不是angular属性');
    // });
    // it('测试-获取ng属性的绑定模式', () => {
    //   htmlJson = parse(`<nzm-button class="custom"
    //                                      [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
    //                                       #button type="primary" [loading]="loading" (click)="onClick($event, button)"></nzm-button>`)[0];
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode('class')).toEqual('none');
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode('loading')).toEqual('none');
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode('[(loading)]')).toEqual('twoWay');
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode('[loading]')).toEqual('oneWay');
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode('(click)')).toEqual('event');
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode.bind(null, '[click)]')).toThrowError('不是angular属性');
    // });
    // it('测试-设置ng属性的绑定模式', () => {
    //   htmlJson = parse(`<nzm-button class="custom"
    //                                      [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
    //                                       #button type="primary" [loading]="loading" (click)="onClick($event, button)"></nzm-button>`)[0];
    //   expect(HimalayaUtil.getNgAttrKeyBindingMode('class')).toEqual('none');
    //   expect(HimalayaUtil.setNgAttrKeyBindingMode('loading', 'twoWay')).toEqual('[(loading)]');
    //   expect(HimalayaUtil.setNgAttrKeyBindingMode('[(loading)]', 'event')).toEqual('(loading)');
    //   expect(HimalayaUtil.setNgAttrKeyBindingMode('[loading]', 'none')).toEqual('loading');
    // });
    // it('测试-判断是否是ng属性', () => {
    //   htmlJson = parse(`<nzm-button class="custom"
    //                                      [@collapseMotion]="isExpanded ? 'expanded' : 'collapsed'"
    //                                       #button type="primary" [loading]="loading" (click)="onClick($event, button)"></nzm-button>`)[0];
    //   expect(HimalayaUtil.isNgAttr('class')).toEqual(true);
    //   expect(HimalayaUtil.isNgAttr('loading')).toEqual(true);
    //   expect(HimalayaUtil.isNgAttr('[(loading)]')).toEqual(true);
    //   expect(HimalayaUtil.isNgAttr('[loading]')).toEqual(true);
    //   expect(HimalayaUtil.isNgAttr('loading]')).toEqual(false);
    //   expect(HimalayaUtil.isNgAttr('load[ing]')).toEqual(false);
    //   expect(HimalayaUtil.isNgAttr('load[in]g')).toEqual(false);
    //   expect(HimalayaUtil.isNgAttr('loading)')).toEqual(false);
    //   expect(HimalayaUtil.isNgAttr('load(ing)')).toEqual(false);
    //   expect(HimalayaUtil.isNgAttr('load(in)g')).toEqual(false);
    // });
});
