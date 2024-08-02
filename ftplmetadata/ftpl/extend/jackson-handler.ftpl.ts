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
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.projectCode}-auto/src/main/java/${this.basePackage}/auto`;

        await fs.writeFile(`${autoSourceBasePath}/extend/web/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/package-info.ftpl.ejs`),
            {
                basePackage: basePackage
            }));


        basePackage = projectInfo.basePackage + ".auto.extend.web.jackson";

        let auditorRefHandlerImports: string[] = [];

        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);

        if (templateCode === 'server-runtime') {

            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpByUserNamesQuery;`);
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);

        } else {

            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelByUserNamesQuery;`);
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);

        }

        if (templateCode === 'server-runtime') {
            let enumRefHandlerImports: string[] = [];
            enumRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.enums.EnumMeta;`);
            enumRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.web.common.EnumController;`);
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/EnumRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/EnumRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    enumRefHandlerImports: enumRefHandlerImports,
                    util: util,
                }));
        }

        await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/AuditorRenderToRefHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/AuditorRenderToRefHandlerImpl.ftpl.ejs`),
            {
                templateCode: templateCode,
                baseDependence: baseDependence,
                basePackage: basePackage,
                auditorRefHandlerImports: auditorRefHandlerImports,
                util: util,
            }));

        if (templateCode === 'server-runtime') {
            let appCode = workInfo.code;
            let dictRefHandlerImports: string[] = [];
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemDictApi;`);
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.GetDictByCodesQuery;`);
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.GetDictByCodesVO;`);
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/DictRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/DictRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    appCode: appCode,
                    dictRefHandlerImports: dictRefHandlerImports,
                    util: util,
                }));

            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/RefRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/RefRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));

            let staffRefHandlerImports: string[] = [];
            staffRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemMultipleApi;`);
            staffRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectEmpUserFindByUserIdQuery;`);
            staffRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserGetOneVO;`);
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/StaffMultipleRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/StaffMultipleRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    staffRefHandlerImports: staffRefHandlerImports,
                    util: util,
                }));

            let deptRefHandlerImports: string[] = [];
            deptRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemMultipleApi;`);
            deptRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectOrgByOrgIdQuery;`);
            deptRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.OrgGetOneVO;`);
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/DeptMultipleRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/DeptMultipleRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    deptRefHandlerImports: deptRefHandlerImports,
                    util: util,
                }));
        }
    }
}
