import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const templateCode = projectInfo.templateCode;

    let basePackage = projectInfo.basePackage + ".auto.extend.web";
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    await fs.writeFile(`${autoSourceBasePath}/extend/web/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/package-info.ftpl.ejs`),
        {
            basePackage: basePackage
        }));


    basePackage = projectInfo.basePackage + ".auto.extend.web.jackson";

    let auditorRefHandlerImports: string[] = [];

    auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);

    if (templateCode === 'server-runtime') {

        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpUserListQuery;`);
        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);

    } else {

        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelUserListQuery;`);
        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);

    }

    await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/AuditorRenderToRefHandlerImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/AuditorRenderToRefHandlerImpl.ftpl.ejs`),
        {
            templateCode: templateCode,
            baseDependence: baseDependence,
            basePackage: basePackage,
            auditorRefHandlerImports: auditorRefHandlerImports,
            util: util,
            fn: _fn
        }));
}