import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    let basePackage = projectInfo.basePackage + ".auto.pojo.po";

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
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

    // sequence rule
    await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppSequenceInfoPO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppSequenceInfoPO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

    if (projectInfo.isSyncDict) {
        // dict type
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/DictTypePO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/DictTypePO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: _fn
                }));

        // dict data
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/DictDataPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/DictDataPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: _fn
                }));
    }

    basePackage = projectInfo.basePackage + ".auto.pojo.form.system";

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/KernelUserCreateUpdateForm.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/KernelUserCreateUpdateForm.ftpl.ejs`),
            {basePackage: basePackage}));


    basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/AppOperateLogPageListVO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/AppOperateLogPageListVO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                tables: tables,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/KernelOrgVO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/KernelOrgVO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                tables: tables,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/KernelUserVO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/KernelUserVO.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                tables: tables,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/DictDataListVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/DictDataListVO.ftpl.ejs`),
                {basePackage: basePackage}));
    }

    basePackage = projectInfo.basePackage + ".auto.pojo.query.system";

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppOperateLogPageListQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppOperateLogPageListQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                tables: tables,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util
            }));


    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppSequenceInfoQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppSequenceInfoQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/FindSequenceQueryRule.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/FindSequenceQueryRule.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelOrgListQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelOrgListQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelUserListQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelUserListQuery.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/GetDictByCodeQuery.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/GetDictByCodeQuery.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util
                }));
    }


    basePackage = projectInfo.basePackage + ".auto.enums";
    await fs.writeFile(`${autoSourceApiBasePath}/enums/DomainSequenceRuleEnum.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/DomainSequenceRuleEnum.ftpl.ejs`),
        {basePackage: basePackage}));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceApiBasePath}/enums/DictTypeTypeEnum.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/DictTypeTypeEnum.ftpl.ejs`),
            {basePackage: basePackage}));
    }
}

