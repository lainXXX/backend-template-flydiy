import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new OrgFtpl();
}

export class OrgFtpl extends MainHandler {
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
        const baseDependence = this.baseDependence;
        const templateCode = projectInfo.templateCode;

        let basePackage = null;

        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';

        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.projectCode}-auto-api/src/main/java/${this.basePackage}/auto`;

        // 根据模板类型判断用户操作接口生成
        if (templateCode === 'server-runtime') {

            basePackage = projectInfo.basePackage + ".auto.api.system";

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

            basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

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

        }
    }
}
