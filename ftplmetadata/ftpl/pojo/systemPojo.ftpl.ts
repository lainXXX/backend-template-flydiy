import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // operate log po
    await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppOperateLogPO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppOperateLogPO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));


    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppOperateLogPageListQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppOperateLogPageListQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                tables: tables,
                baseDependence: baseDependence,
                util: util
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/AppOperateLogPageListVO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/AppOperateLogPageListVO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                tables: tables,
                baseDependence: baseDependence,
                util: util
            }));


    // sequence rule
    await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppSequenceRulePO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppSequenceRulePO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

    await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppSequenceConfigPO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppSequenceConfigPO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));
    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppSequenceRuleQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppSequenceRuleQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppSequenceConfigQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppSequenceConfigQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));
}

