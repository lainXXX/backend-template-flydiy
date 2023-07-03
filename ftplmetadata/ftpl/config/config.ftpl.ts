import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    let basePackage = projectInfo.basePackage + ".auto.config";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    await fs.writeFile(`${autoSourceBasePath}/config/FeignMultipartSupportConfig.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/FeignMultipartSupportConfig.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage}));

    await fs.writeFile(`${autoSourceBasePath}/config/DataPermissionContext.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataPermissionContext.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

    await fs.writeFile(`${autoSourceBasePath}/config/DataPermissionHandlerImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataPermissionHandlerImpl.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

    await fs.writeFile(`${autoSourceBasePath}/config/DataPermissionRuleProvider.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataPermissionRuleProvider.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

    await fs.writeFile(`${autoSourceBasePath}/config/DataPermissionRuleProviderImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataPermissionRuleProviderImpl.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

    await fs.writeFile(`${autoSourceBasePath}/config/MasterSlaveConfig.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/MasterSlaveConfig.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));
}