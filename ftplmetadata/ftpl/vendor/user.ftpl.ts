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

        // 根据模板类型判断用户操作接口生成
        if (templateCode === 'server-runtime') {

            // RemoteUserApiService
            basePackage = projectInfo.basePackage + ".auto.service.system";

            // 运行态用户操作相服务关类所需的导包
            let remoteUserApiServiceImports: string[] = [];
            remoteUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            remoteUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            remoteUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            // 生成运行态用户操作相关Api服务
            await fs.writeFile(`${autoSourceBasePath}/service/system/RemoteUserApiService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/RunTimeUserApiService.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    remoteUserApiServiceImports: remoteUserApiServiceImports,
                    util: util,
                }));

            // RemoteUserApiServiceImpl
            basePackage = projectInfo.basePackage + ".auto.service.system.impl";

            // 运行态用户操作相关服务实现类所需的导包
            let remoteUserApiServiceImplImports: string[] = [];
            let systemApiImports: string[] = [];

            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeEmpApi;`);

            systemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            systemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            systemApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            // 生成运行态用户操作相关Api服务实现类
            await fs.writeFile(`${autoSourceBasePath}/service/system/impl/RemoteUserApiServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/RunTimeUserApiServiceImpl.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    remoteUserApiServiceImplImports: remoteUserApiServiceImplImports,
                    util: util,
                }));

            // RuntimeEmpApi
            basePackage = projectInfo.basePackage + ".auto.api.system";

            // 生成运行态员工操作相关Api类
            await fs.writeFile(`${autoSourceApiBasePath}/api/system/RuntimeEmpApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/RuntimeEmpApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    systemApiImports: systemApiImports,
                    util: util
                }));

            // 生成运行态租户操作相关Api类
            await fs.writeFile(`${autoSourceApiBasePath}/api/system/RuntimeTenantApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/RuntimeTenantApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    systemApiImports: systemApiImports,
                    util: util
                }));

            // 运行态字典操作相关Api类所需的导包
            let dictApiImports: string[] = [];
            dictApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.GetDictByCodesQuery;`);
            dictApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ListDictDataByTypeCodeQuery;`);
            dictApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.GetDictByCodesVO;`);

            // 生成运行态字典操作相关Api类
            await fs.writeFile(`${autoSourceApiBasePath}/api/system/RuntimeDictApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/RuntimeDictApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    dictApiImports: dictApiImports,
                    util: util
                }));

            // 运行态组织操作相关Api类所需的导包
            let multipleApiImports: string[] = [];
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectEmpUserFindByUserIdQuery;`);
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.PlatformSelectOrgByOrgIdQuery;`);
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserGetOneVO;`);
            multipleApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.OrgGetOneVO;`);

            // 生成运行态组织操作相关Api类
            await fs.writeFile(`${autoSourceApiBasePath}/api/system/RuntimeOrgApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/RuntimeOrgApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    multipleApiImports: multipleApiImports,
                    util: util
                }));

            basePackage = projectInfo.basePackage + ".auto.pojo.form.system";

            // 新增修改人员Form表单类所需的导包
            let enumsBasePackage = projectInfo.basePackage + ".auto.enums.*";

            // 生成新增人员-Form表单类
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/EmpUserSaveForm.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/EmpUserSaveForm.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        enumsBasePackage: enumsBasePackage
                    }));

            // 生成修改人员信息-Form表单类
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/EmpUserUpdateForm.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/EmpUserUpdateForm.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        enumsBasePackage: enumsBasePackage
                    }));

            if (projectInfo.templateCode === 'server-runtime') {
                await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/HandleParameterCriteria.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/HandleParameterCriteria.ftpl.ejs`),
                        {
                            basePackage: basePackage,
                            enumsBasePackage: enumsBasePackage
                        }));
            }
            basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

            // 生成人员信息-VO对象类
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

            // 生成租户信息列表-DTO对象类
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

            // 生成人员信息列表-VO对象类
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

            // 生成组织信息列表-VO对象类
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

            // 生成单个用户员工信息-VO对象类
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

            // 生成单个组织信息-VO对象类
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

            // 生成根据条件查询人员列表信息信息-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/EmpUserListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/EmpUserListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            // 生成根据条件查询租户列表信息信息-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/TenantListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/TenantListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            // 生成根据用户名列表查询人员信息-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/EmpByUserNamesQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/EmpByUserNamesQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            // 生成根据条件查询组织列表信息-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/OrgListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/OrgListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            // 生成人员选择器-查询人员详情-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/PlatformSelectEmpUserFindByUserIdQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/PlatformSelectEmpUserFindByUserIdQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));
            // 生成组织选择器-查询组织详情-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/PlatformSelectOrgByOrgIdQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/PlatformSelectOrgByOrgIdQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

        } else {

            // RemoteUserApiService
            basePackage = projectInfo.basePackage + ".auto.service.system";

            // 用户中心用户操作相关服务类所需的导包
            let remoteUserApiServiceImports: string[] = [];
            remoteUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            remoteUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            remoteUserApiServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            // 生成用户中心用户操作相关Api服务类
            await fs.writeFile(`${autoSourceBasePath}/service/system/RemoteUserApiService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/RemoteUserApiService.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    remoteUserApiServiceImports: remoteUserApiServiceImports,
                    util: util,
                }));

            // RemoteUserApiServiceImpl
            basePackage = projectInfo.basePackage + ".auto.service.system.impl";

            // 用户中心用户操作相关服务实现类所需的导包
            let remoteUserApiServiceImplImports: string[] = [];
            let authcenterUserApiImports: string[] = [];
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.*;`);
            remoteUserApiServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.authcenter.AuthcenterUserApi;`);

            authcenterUserApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            authcenterUserApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            authcenterUserApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            // 生成用户中心用户操作相关Api服务实现类
            await fs.writeFile(`${autoSourceBasePath}/service/system/impl/RemoteUserApiServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/RemoteUserApiServiceImpl.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    remoteUserApiServiceImplImports: remoteUserApiServiceImplImports,
                    util: util,
                }));

            // AuthcenterUserApi
            basePackage = projectInfo.basePackage + ".auto.api.authcenter";

            // 用户中心用户操作相关Api类
            await fs.writeFile(`${autoSourceApiBasePath}/api/system/AuthcenterUserApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/AuthcenterUserApi.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    authcenterUserApiImports: authcenterUserApiImports,
                    util: util
                }));

            basePackage = projectInfo.basePackage + ".auto.pojo.form.system";

            // 生成新增修改用户-Form表单类
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/KernelUserCreateUpdateForm.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/KernelUserCreateUpdateForm.ftpl.ejs`),
                    {
                        basePackage: basePackage
                    }));

            basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

            // 生成组织信息-VO对象类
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

            // 生成用户信息-VO对象类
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

            // 生成根据条件查询组织列表信息-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelOrgListQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelOrgListQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            // 生成根据用户名列表查询人员信息-请求参数Query对象
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/KernelByUserNamesQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/KernelByUserNamesQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));

            // 生成人员选择器-查询人员详情-请求参数Query对象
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
