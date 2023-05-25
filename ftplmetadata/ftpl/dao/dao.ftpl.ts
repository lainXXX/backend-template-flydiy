import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // XML模版文件基础路径
    const autoXmlBasePath = `${fs.getAlias("projectCode")}-auto/src/main/resources/mapper/auto`;

    let basePackage = projectInfo.basePackage + ".auto.dao";
    let appOperateLogMapperImports: string[] = [];
    appOperateLogMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
    appOperateLogMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
    await fs.writeFile(`${autoSourceBasePath}/dao/AppOperateLogMapper.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppOperateLogMapper.ftpl.ejs`),
        {
            appOperateLogMapperImports: appOperateLogMapperImports,
            basePackage: basePackage,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    let namespace = projectInfo.basePackage + ".auto.dao.AppOperateLogMapper";
    let resultType = projectInfo.basePackage + ".auto.pojo.po.AppOperateLogPO";
    await fs.writeFile(`/${autoXmlBasePath}/AppOperateLogMapper.xml`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppOperateLogMapperXml.ftpl.ejs`),
        {
            namespace: namespace,
            resultType: resultType,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    let appSequenceInfoMapperImports: string[] = [];
    appSequenceInfoMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppSequenceInfoQuery;`);
    appSequenceInfoMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppSequenceInfoPO;`);
    await fs.writeFile(`${autoSourceBasePath}/dao/AppSequenceInfoMapper.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppSequenceInfoMapper.ftpl.ejs`),
        {
            basePackage: basePackage,
            appSequenceInfoMapperImports: appSequenceInfoMapperImports,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    namespace = projectInfo.basePackage + ".auto.dao.AppSequenceInfoMapper";
    resultType = projectInfo.basePackage + ".auto.pojo.po.AppSequenceInfoPO";
    await fs.writeFile(`/${autoXmlBasePath}/AppSequenceInfoMapper.xml`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppSequenceInfoMapperXml.ftpl.ejs`),
        {
            namespace: namespace,
            resultType: resultType,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceBasePath}/dao/DictDataMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/DictDataMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

        await fs.writeFile(`${autoSourceBasePath}/dao/DictTypeMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/DictTypeMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));
    }
}
