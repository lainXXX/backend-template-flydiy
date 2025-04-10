import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new AiFtpl();
}

export class AiFtpl extends MainHandler {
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

        // Ejs模版文件基础路径facade包
        const autoEjsFacadeBasePath = '{projectCode}-auto-facade/src/main/java/{basePackage}/auto';

        // 代码源文件的基础路径facade包
        const autoSourceFacadeBasePath = `${this.projectCode}-auto-facade/src/main/java/${this.basePackage}/auto`;

        basePackage = projectInfo.basePackage + ".auto.api.system";

        if (!projectInfo.isMonolithic) {
            // 智能体平台Api类所需的导包
            let aiApiImports: string[] = [];
            aiApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            aiApiImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            // 生成智能体平台Api类
            await fs.writeFile(`${autoSourceApiBasePath}/api/system/AiGCApi.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/AiGCApi.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    aiApiImports: aiApiImports,
                    util: util,
                }));

            basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";
            // 生成智能编排对话VO对象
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

            // 生成智能编排应用详情VO对象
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

            // 生成生成智能编排对话输出结果VO对象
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

            // 生成生成智能编排对话输出结果VO对象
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
            // 生成智能编排对话请求参数Query对象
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
            // AiAppService类所需的导包
            let aiAppServiceImports: string[] = [];
            aiAppServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            aiAppServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            // 生成AiGCService类
            await fs.writeFile(`${autoSourceBasePath}/service/system/AiGCService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AiGCService.ftpl.ejs`),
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

            if (projectInfo.isDubbo) {
                await fs.writeFile(`${autoSourceFacadeBasePath}/service/system/AiGCRemoteService.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsFacadeBasePath}/service/system/AiGCRemoteService.ftpl.ejs`),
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
            }

            basePackage = projectInfo.basePackage + ".auto.service.system.impl";
            // AiGCServiceImpl类所需的导包类所需的导包
            let aiAppServiceImplImports: string[] = [];
            aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.HeaderUtil;`);
            aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.*;`);
            aiAppServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.system.AiGCApi;`);

            await fs.writeFile(`${autoSourceBasePath}/service/system/impl/AiGCServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/AiGCServiceImpl.ftpl.ejs`),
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

        }
    }
}
