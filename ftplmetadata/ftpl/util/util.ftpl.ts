import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // Ejs模版文件基础路径
    const extEjsBasePath = '{projectCode}-ext/src/main/java/{basePackage}/ext';
    // 代码源文件的基础路径
    const extSourceBasePath = `${fs.getAlias("projectCode")}-ext/src/main/java/${fs.getAlias("basePackage")}/ext`;

    // Ejs模版文件基础路径
    const autoApiEjsBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoApiSourceBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let basePackage = projectInfo.basePackage + ".auto.util";
    let basePackageAutoApi = projectInfo.basePackage + ".auto.util.UserUtils";

    let basePackageExt = projectInfo.basePackage;

    await fs.writeFile(`${autoSourceBasePath}/util/DataCheckUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/DataCheckUtil.ftpl.ejs`),
        {basePackage: basePackage}));

    await fs.writeFile(`${autoSourceBasePath}/util/MasterRefUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/MasterRefUtil.ftpl.ejs`),
        {basePackage: basePackage}));

    await fs.writeFile(`${extSourceBasePath}/util/UrlUtils.java`, await ejs.render(
            await fs.getFtplEjs(`/${extEjsBasePath}/util/UrlUtils.ftpl.ejs`),
            {basePackage: basePackageExt}));

    await fs.writeFile(`${autoApiSourceBasePath}/util/UserUtils.java`, await ejs.render(
             await fs.getFtplEjs(`/${autoApiEjsBasePath}/util/UserUtils.ftpl.ejs`),
             {basePackage: basePackageExt}));


    let translateUtilImports: string[] = [];
    translateUtilImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
    await fs.writeFile(`${autoSourceBasePath}/util/TranslateUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/TranslateUtil.ftpl.ejs`),
        {basePackage: basePackage, translateUtilImports: translateUtilImports}));

    let sequenceRuleUtilImports: string[] = [];
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.enums.DomainSequenceRuleEnum;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppSequenceInfoPO;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.dao.AppSequenceInfoMapper;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceRuleQuery;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.api.SequenceRuleApi;`);

    await fs.writeFile(`${autoSourceBasePath}/util/SequenceRuleUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/SequenceRuleUtil.ftpl.ejs`),
        {basePackage: basePackage, sequenceRuleUtilImports: sequenceRuleUtilImports,basePackageAutoApi: basePackageAutoApi}));

}
