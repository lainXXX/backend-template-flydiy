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

    await fs.writeFile(`${autoSourceBasePath}/dao/AppOperateLogMapper.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppOperateLogMapper.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`/${autoXmlBasePath}/AppOperateLogMapper.xml`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppOperateLogMapperXml.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`${autoSourceBasePath}/dao/AppSequenceRuleMapper.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppSequenceRuleMapper.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`${autoSourceBasePath}/dao/AppSequenceConfigMapper.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppSequenceConfigMapper.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`/${autoXmlBasePath}/AppSequenceRuleMapper.xml`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppSequenceRuleMapperXml.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`/${autoXmlBasePath}/AppSequenceConfigMapper.xml`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppSequenceConfigMapperXml.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));
}
