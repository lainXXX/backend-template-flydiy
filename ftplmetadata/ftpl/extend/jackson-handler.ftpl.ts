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

        // 生成包信息文件
        await fs.writeFile(`${autoSourceBasePath}/extend/web/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/package-info.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        basePackage = projectInfo.basePackage + ".auto.extend.web.jackson";

        // 生成审计人渲染引用处理器所需导包
        let auditorRefHandlerImports: string[] = [];
        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);
        if (templateCode === 'server-runtime') {
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpByUserNamesQuery;`);
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);
        } else {
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelByUserNamesQuery;`);
            auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);
        }
        // 生成审计人渲染引用处理器实现类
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

            // 生成枚举渲染引用处理器所需导包
            let enumRefHandlerImports: string[] = [];
            enumRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.enums.EnumMeta;`);
            enumRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.web.common.EnumController;`);
            // 生成枚举渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/EnumRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/EnumRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    enumRefHandlerImports: enumRefHandlerImports,
                    util: util,
                }));

            // 生成字典渲染引用处理器所需导包
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemDictApi;`);
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.GetDictByCodesQuery;`);
            dictRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.GetDictByCodesVO;`);
            // 生成字典渲染引用处理器实现类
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

            // 生成人员多选渲染引用处理器所需导包
            let empRefHandlerImports: string[] = [];
            empRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemMultipleApi;`);
            empRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectEmpUserFindByUserIdQuery;`);
            empRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserGetOneVO;`);
            // 生成人员多选渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/EmpRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/EmpRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    empRefHandlerImports: empRefHandlerImports,
                    util: util,
                }));

            // 组织（部门）多选渲染引用处理器所需导包
            let orgRefHandlerImports: string[] = [];
            orgRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemMultipleApi;`);
            orgRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectOrgByOrgIdQuery;`);
            orgRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.OrgGetOneVO;`);
            // 生成组织（部门）多选渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/OrgRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/OrgRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    orgRefHandlerImports: orgRefHandlerImports,
                    util: util,
                }));

            // 生成引用渲染引用处理器实现类
            await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/RefRenderToRefHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/RefRenderToRefHandlerImpl.ftpl.ejs`),
                {
                    templateCode: templateCode,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        }
    }

}
