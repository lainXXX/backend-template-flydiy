import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const apis: any[] = MD.apis;
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if (apis === null || apis.length === 0) {
        return;
    }

    // entityController
    for (const api of apis) {
        // 主键id数据类型
        const className = api.className;
        await fs.writeFile(`${autoSourceBasePath}/web/logic/${className}LogicController.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/web/logic/Logic_EntityController.ftpl.ejs`),
            {
                api: api,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                apiClassName: className,
                util: util,
                fn: _fn
            }));

        await fs.writeFile(`${autoSourceApiBasePath}/api/${className}Api.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/Logic_FeignClient.ftpl.ejs`),
            {
                api: api,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                apiClassName: className,
                util: util,
                fn: _fn
            }));
    }

    await fs.writeFile(`${autoSourceBasePath}/web/system/AppOperateLogController.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/web/system/AppOperateLogController.ftpl.ejs`),
        {projectInfo: projectInfo, baseDependence: baseDependence, util: util, fn: _fn}));

}
