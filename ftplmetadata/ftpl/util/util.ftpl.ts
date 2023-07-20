import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {

    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let basePackage = projectInfo.basePackage + ".auto.util";

    await fs.writeFile(`${autoSourceBasePath}/util/DataCheckUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/DataCheckUtil.ftpl.ejs`),
        {basePackage: basePackage}));

    await fs.writeFile(`${autoSourceBasePath}/util/MasterRefUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/MasterRefUtil.ftpl.ejs`),
        {basePackage: basePackage}));


    let translateUtilImports: string[] = [];
    translateUtilImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
    await fs.writeFile(`${autoSourceBasePath}/util/TranslateUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/TranslateUtil.ftpl.ejs`),
        {basePackage: basePackage, translateUtilImports: translateUtilImports}));

    let sequenceRuleUtilImports: string[] = [];
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.enums.DomainSequenceRuleEnum;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppSequenceInfoPO;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.dao.AppSequenceInfoMapper;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);
    sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.api.SequenceRuleApi;`);

    await fs.writeFile(`${autoSourceBasePath}/util/SequenceRuleUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/SequenceRuleUtil.ftpl.ejs`),
        {basePackage: basePackage, sequenceRuleUtilImports: sequenceRuleUtilImports}));

    await fs.writeFile(`${autoSourceBasePath}/util/ObjectIsNotNullUtil.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/util/ObjectIsNotNullUtil.ftpl.ejs`),
        {basePackage: basePackage}));

}
