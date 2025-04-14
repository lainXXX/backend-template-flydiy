import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new JacksonHandlerFtpl();
}

export class JacksonHandlerFtpl extends MainHandler {
    private projectInfo: any;
    private workInfo: any;
    private baseDependence: any;
    private projectCode: any;
    private basePackage: any;

    init(MD: any): void {
        this.projectInfo = MD.projectInfo;
        this.workInfo = MD.work[0];
        this.baseDependence = MD.projectInfo.baseDependence;
        this.projectCode = MD.projectCode;
        this.basePackage = MD.basePackage;
    }

    async action(): Promise<void> {

        const projectInfo = this.projectInfo;
        const workInfo = this.workInfo;
        const baseDependence = this.baseDependence;
        const templateCode = projectInfo.templateCode;

        let basePackage = projectInfo.basePackage + ".auto.extend.web";
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.projectCode}-auto/src/main/java/${this.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.projectCode}-auto-api/src/main/java/${this.basePackage}/auto`;
        // 代码源文件的基础路径Controller包
        const autoSourceControllerBasePath = `${this.projectCode}-auto-Controller/src/main/java/${this.basePackage}/auto`;

        // 生成包信息文件
        await fs.writeFile(`${autoSourceBasePath}/extend/web/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/package-info.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        basePackage = projectInfo.basePackage + ".auto.extend.web.jackson.handler.toref";

        // 生成审计人渲染引用处理器所需导包
        let auditorRefHandlerImports: string[] = [];
        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.RemoteUserApiService;`);
        if (templateCode === 'server-runtime') {
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpByUserNamesQuery;`);
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);
        } else {
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelByUserNamesQuery;`);
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);
        }

        if (!projectInfo.isMonolithic) {
            // 生成审计人渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/toref/AuditorRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/AuditorRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    auditorRefHandlerImports: auditorRefHandlerImports,
                    util: util,
                    projectInfo: projectInfo,
                }));
        }

        if (templateCode === 'server-runtime') {

            let appCode = workInfo.code;
            let dictRefHandlerImports: string[] = [];

            // 生成枚举渲染引用处理器所需导包
            let enumRefHandlerImports: string[] = [];
            enumRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.enums.EnumMeta;`);
            enumRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.web.common.EnumController;`);
            // 生成枚举渲染引用处理器实现类
            if (!projectInfo.isDubbo) {
                await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/toref/EnumRenderToRefHandlerImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/EnumRenderToRefHandlerImpl.ftpl.ejs`),
                    {
                        templateCode: templateCode,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        enumRefHandlerImports: enumRefHandlerImports,
                        util: util,
                        projectInfo: projectInfo,
                    }));
            } else {
                await fs.writeFile(`${autoSourceControllerBasePath}/extend/handler/EnumRenderToRefHandlerImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/EnumRenderToRefHandlerImpl.ftpl.ejs`),
                    {
                        templateCode: templateCode,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        enumRefHandlerImports: enumRefHandlerImports,
                        util: util,
                        projectInfo: projectInfo,
                    }));
            }
            // 生成字典渲染引用处理器所需导包
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeDictApi;`);
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.GetDictByCodesQuery;`);
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.GetDictByCodesVO;`);
            // 生成字典渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/toref/DictRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/DictRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    appCode: appCode,
                    dictRefHandlerImports: dictRefHandlerImports,
                    util: util,
                    projectInfo: projectInfo,
                }));

            // 生成人员多选渲染引用处理器所需导包
            let empRefHandlerImports: string[] = [];
            empRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeOrgApi;`);
            empRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectEmpUserFindByUserIdQuery;`);
            empRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserGetOneVO;`);
            // 生成人员多选渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/toref/EmpRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/EmpRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    empRefHandlerImports: empRefHandlerImports,
                    util: util,
                    projectInfo: projectInfo,
                }));

            // 组织（部门）多选渲染引用处理器所需导包
            let orgRefHandlerImports: string[] = [];
            orgRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeOrgApi;`);
            orgRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectOrgByOrgIdQuery;`);
            orgRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.OrgGetOneVO;`);
            // 生成组织（部门）多选渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/toref/OrgRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/OrgRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    orgRefHandlerImports: orgRefHandlerImports,
                    util: util,
                    projectInfo: projectInfo,
                }));

            // 生成引用渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/toref/RefRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/toref/RefRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        }

        // 生成审计人渲染前置处理器实现所需导包
        let auditorBeforeHandlerImports: string[] = [];
        auditorBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpByUserNamesQuery;`);
        auditorBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);
        auditorBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.RemoteUserApiService;`);

        basePackage = projectInfo.basePackage + ".auto.extend.web.jackson.handler.before";

        await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/before/AuditorBeforeRenderHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/before/AuditorBeforeRenderHandlerImpl.ftpl.ejs`),
            {
                templateCode: templateCode,
                baseDependence: baseDependence,
                basePackage: basePackage,
                auditorBeforeHandlerImports: auditorBeforeHandlerImports,
                util: util,
            }));

        // 生成组织（部门）多选渲染前置处理器实现所需导包
        let orgBeforeHandlerImports: string[] = [];
        orgBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeOrgApi;`);
        orgBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectOrgByOrgIdQuery;`);
        orgBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.OrgGetOneVO;`);

        await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/before/OrgBeforeRenderHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/before/OrgBeforeRenderHandlerImpl.ftpl.ejs`),
            {
                templateCode: templateCode,
                baseDependence: baseDependence,
                basePackage: basePackage,
                orgBeforeHandlerImports: orgBeforeHandlerImports,
                util: util,
                projectInfo: projectInfo,
            }));

        // 生成人员多选渲染前置处理器实现所需导包
        let userBeforeHandlerImports: string[] = [];
        userBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeOrgApi;`);
        userBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectEmpUserFindByUserIdQuery;`);
        userBeforeHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserGetOneVO;`);

        await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/handler/before/UserBeforeRenderHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/handler/before/UserBeforeRenderHandlerImpl.ftpl.ejs`),
            {
                templateCode: templateCode,
                baseDependence: baseDependence,
                basePackage: basePackage,
                userBeforeHandlerImports: userBeforeHandlerImports,
                util: util,
                projectInfo: projectInfo,
            }));

        basePackage = projectInfo.basePackage + ".auto.extend";

        await fs.writeFile(`${autoSourceApiBasePath}/extend/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.extend.web";

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.extend.web.jackson";

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/jackson/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/jackson/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.extend.web.jackson.serializer";

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/jackson/serializer/AuditorByUsernameSerializer.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/jackson/serializer/AuditorByUsernameSerializer.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/jackson/serializer/EmpUserByUserIdSerializer.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/jackson/serializer/EmpUserByUserIdSerializer.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/jackson/serializer/EmpUsersByUserIdsSerializer.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/jackson/serializer/EmpUsersByUserIdsSerializer.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/jackson/serializer/OrgByOrgIdSerializer.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/jackson/serializer/OrgByOrgIdSerializer.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        await fs.writeFile(`${autoSourceApiBasePath}/extend/web/jackson/serializer/OrgByOrgIdsSerializer.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/extend/web/jackson/serializer/OrgByOrgIdsSerializer.ftpl.ejs`),
            {
                basePackage: basePackage
            }));
    }

}
