import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new UserFtpl();
}

export class UserFtpl extends MainHandler {
    private projectInfo: any;
    private tables: any;
    private tableRelations: any;
    private baseDependence: any;
    private projectCode: any;
    private basePackage: any;

    init(MD: any): void {
        this.projectInfo = MD.projectInfo;
        this.tables = MD.tables;
        this.tableRelations = MD.tableRelations;
        this.baseDependence = MD.projectInfo.baseDependence;
        this.projectCode = MD.projectCode;
        this.basePackage = MD.basePackage;
    }

    async action(): Promise<void> {
        const projectInfo = this.projectInfo;
        const tables = this.tables;
        const tableRelations = this.tableRelations;
        const baseDependence = this.baseDependence;
        const templateCode = projectInfo.templateCode;

        // 主键id数据类型
        let idType = null;

        // 类名
        let className = null;

        let basePackage = null;

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.projectCode}-auto/src/main/java/${this.basePackage}/auto`;

        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';

        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.projectCode}-auto-api/src/main/java/${this.basePackage}/auto`;

        // KernelUserApiService
        basePackage = projectInfo.basePackage + ".auto.api.runtimesystem";

        let aiSystemApiImports: string[] = [];
        aiSystemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
        aiSystemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

        await fs.writeFile(`${autoSourceApiBasePath}/api/runtimesystem/AiSystemApi.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/runtimesystem/AiSystemApi.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                aiSystemApiImports: aiSystemApiImports,
                util: util,
            }));

        basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/ComposeChatApiVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/ComposeChatApiVO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util
                }));

        basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/AiAppDetailVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/AiAppDetailVO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util
                }));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/AiAppOutputVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/AiAppOutputVO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util
                }));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/ChatOutputVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/ChatOutputVO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util
                }));

        basePackage = projectInfo.basePackage + ".auto.pojo.query.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/ComposeChatApiQuery.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/ComposeChatApiQuery.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));

        basePackage = projectInfo.basePackage + ".auto.service.system";
        let aiAppServiceImports: string[] = [];
        aiAppServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
        aiAppServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

        await fs.writeFile(`${autoSourceBasePath}/service/system/AiAppService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AiAppService.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                aiAppServiceImports: aiAppServiceImports,
                util: util,
            }));

        basePackage = projectInfo.basePackage + ".auto.service.system.impl";

        let aiAppServiceImplImports: string[] = [];
        aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
        aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.HeaderUtil;`);
        aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
        aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.*;`);
        aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.AiSystemApi;`);

        await fs.writeFile(`${autoSourceBasePath}/service/system/impl/AiAppServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/AiAppServiceImpl.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                aiAppServiceImplImports: aiAppServiceImplImports,
                util: util,
            }));

        // 根据模板类型判断用户操作接口生成
        if (templateCode === 'server-runtime') {

            // KernelUserApiService
            basePackage = projectInfo.basePackage + ".auto.service.system";

            let kernelUserApiServiceImports: string[] = [];
            kernelUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            kernelUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            kernelUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            await fs.writeFile(`${autoSourceBasePath}/service/system/KernelUserApiService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/RunTimeUserApiService.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    kernelUserApiServiceImports: kernelUserApiServiceImports,
                    util: util,
                }));

            // KernelUserApiServiceImpl
            basePackage = projectInfo.basePackage + ".auto.service.system.impl";

            let kernelUserApiServiceImplImports: string[] = [];
            let runtimeSystemApiImports: string[] = [];

            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.runtimesystem.RuntimeSystemUserApi;`);

            runtimeSystemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            runtimeSystemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            runtimeSystemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            await fs.writeFile(`${autoSourceBasePath}/service/system/impl/KernelUserApiServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/RunTimeUserApiServiceImpl.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    kernelUserApiServiceImplImports: kernelUserApiServiceImplImports,
                    util: util,
                }));

            // RuntimeSystemUserApi
            basePackage = projectInfo.basePackage + ".auto.api.runtimesystem";

            await fs.writeFile(`${autoSourceApiBasePath}/api/runtimesystem/RuntimeSystemUserApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/runtimesystem/RuntimeSystemUserApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    runtimeSystemApiImports: runtimeSystemApiImports,
                    util: util
                }));

            await fs.writeFile(`${autoSourceApiBasePath}/api/runtimesystem/RuntimeSystemTenantApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/runtimesystem/RuntimeSystemTenantApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    runtimeSystemTenantApiImports: runtimeSystemApiImports,
                    util: util
                }));

            let dictApiImports: string[] = [];
            dictApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.GetDictByCodesQuery;`);
            dictApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ListDictDataByTypeCodeQuery;`);
            dictApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.GetDictByCodesVO;`);
            await fs.writeFile(`${autoSourceApiBasePath}/api/runtimesystem/RuntimeSystemDictApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/runtimesystem/RuntimeSystemDictApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    dictApiImports: dictApiImports,
                    util: util
                }));

            let multipleApiImports: string[] = [];
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectEmpUserFindByUserIdQuery;`);
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectOrgByOrgIdQuery;`);
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserGetOneVO;`);
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.OrgGetOneVO;`);
            await fs.writeFile(`${autoSourceApiBasePath}/api/runtimesystem/RuntimeSystemMultipleApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/runtimesystem/RuntimeSystemMultipleApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    multipleApiImports: multipleApiImports,
                    util: util
                }));

            basePackage = projectInfo.basePackage + ".auto.pojo.form.system";

            let enumsBasePackage = projectInfo.basePackage + ".auto.enums.*";

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/EmpUserSaveForm.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/EmpUserSaveForm.ftpl.ejs`),
                    {basePackage: basePackage, enumsBasePackage: enumsBasePackage}));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/EmpUserUpdateForm.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/EmpUserUpdateForm.ftpl.ejs`),
                    {basePackage: basePackage, enumsBasePackage: enumsBasePackage}));

            if (projectInfo.templateCode === 'server-runtime') {
                await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/HandleParameterCriteria.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/HandleParameterCriteria.ftpl.ejs`),
                        {basePackage: basePackage, enumsBasePackage: enumsBasePackage}));
            }
            basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/EmpUserGetByIdVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/EmpUserGetByIdVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/TenantListDTO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/TenantListDTO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/EmpUserListVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/EmpUserListVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/OrgListVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/OrgListVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/EmpUserGetOneVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/EmpUserGetOneVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/OrgGetOneVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/OrgGetOneVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            basePackage = projectInfo.basePackage + ".auto.pojo.query.system";

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/EmpUserListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/EmpUserListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/TenantListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/TenantListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/EmpByUserNamesQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/EmpByUserNamesQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/OrgListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/OrgListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));


            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/PlatformSelectEmpUserFindByUserIdQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/PlatformSelectEmpUserFindByUserIdQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/PlatformSelectOrgByOrgIdQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/PlatformSelectOrgByOrgIdQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            basePackage = projectInfo.basePackage + ".auto.enums";

            await fs.writeFile(`${autoSourceApiBasePath}/enums/StatusEnum.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/StatusEnum.ftpl.ejs`),
                    {basePackage: basePackage}));

            await fs.writeFile(`${autoSourceApiBasePath}/enums/YesOrNoEnum.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/YesOrNoEnum.ftpl.ejs`),
                    {basePackage: basePackage}));

        } else {

            // KernelUserApiService
            basePackage = projectInfo.basePackage + ".auto.service.system";

            let kernelUserApiServiceImports: string[] = [];
            kernelUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            kernelUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            kernelUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            await fs.writeFile(`${autoSourceBasePath}/service/system/KernelUserApiService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/KernelUserApiService.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    kernelUserApiServiceImports: kernelUserApiServiceImports,
                    util: util,
                }));

            // KernelUserApiServiceImpl
            basePackage = projectInfo.basePackage + ".auto.service.system.impl";

            let kernelUserApiServiceImplImports: string[] = [];
            let authcenterUserApiImports: string[] = [];
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.*;`);
            kernelUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.authcenter.AuthcenterUserApi;`);

            authcenterUserApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            authcenterUserApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            authcenterUserApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            await fs.writeFile(`${autoSourceBasePath}/service/system/impl/KernelUserApiServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/KernelUserApiServiceImpl.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    kernelUserApiServiceImplImports: kernelUserApiServiceImplImports,
                    util: util,
                }));

            // AuthcenterUserApi
            basePackage = projectInfo.basePackage + ".auto.api.authcenter";

            await fs.writeFile(`${autoSourceApiBasePath}/api/authcenter/AuthcenterUserApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/authcenter/AuthcenterUserApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    authcenterUserApiImports: authcenterUserApiImports,
                    util: util
                }));

            basePackage = projectInfo.basePackage + ".auto.pojo.form.system";

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/KernelUserCreateUpdateForm.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/KernelUserCreateUpdateForm.ftpl.ejs`),
                    {basePackage: basePackage}));

            basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/KernelOrgVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/KernelOrgVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/KernelUserVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/KernelUserVO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));

            basePackage = projectInfo.basePackage + ".auto.pojo.query.system";

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelOrgListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelOrgListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelByUserNamesQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelByUserNamesQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelUserListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelUserListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

        }
    }
}
