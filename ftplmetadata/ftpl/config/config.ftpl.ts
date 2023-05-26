import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;

    let basePackage = projectInfo.basePackage + ".auto.config";

    let basePackageExt = projectInfo.basePackage + ".ext.config";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

    const extEjsBasePath = '{projectCode}-ext/src/main/java/{basePackage}/ext';

    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    const extSourceBasePath = `${fs.getAlias("projectCode")}-ext/src/main/java/${fs.getAlias("basePackage")}/ext`;

    await fs.writeFile(`${autoSourceBasePath}/config/FeignMultipartSupportConfig.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/FeignMultipartSupportConfig.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage}));
    await fs.writeFile(`${extSourceBasePath}/config/CommonInterceptor.java`, await ejs.render(
            await fs.getFtplEjs(`/${extEjsBasePath}/config/CommonInterceptor.ftpl.ejs`),
            {projectInfo: projectInfo, basePackage: basePackageExt}));
    await fs.writeFile(`${extSourceBasePath}/config/InterceptorConfig.java`, await ejs.render(
                await fs.getFtplEjs(`/${extEjsBasePath}/config/InterceptorConfig.ftpl.ejs`),
                {projectInfo: projectInfo, basePackage: basePackageExt}));
}