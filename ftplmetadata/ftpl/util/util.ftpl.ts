import {ejs, fs} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new UtilFtpl();
}

export class UtilFtpl extends MainHandler {


    in: {
        projectInfo: any,
        projectCode: any,
        basePackage: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }
    }

    async action() {

        const projectInfo = this.in.projectInfo;

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;

        let basePackage = projectInfo.basePackage + ".auto.util";

        // 生成DB数据校验工具类
        await fs.writeFile(`${autoSourceBasePath}/util/DataCheckUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/DataCheckUtil.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        // 生成主表引用关系工具类
        await fs.writeFile(`${autoSourceBasePath}/util/MasterRefUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/MasterRefUtil.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo
            }));

        // 生成对象及其属性是否为空校验工具类
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/ObjectIsNotNullUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/ObjectIsNotNullUtil.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/ObjectIsNotNullUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/ObjectIsNotNullUtil.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        }

        // 翻译工具类所需的导包
        let translateUtilImports: string[] = [];
        translateUtilImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
        // 生成翻译工具类
        await fs.writeFile(`${autoSourceBasePath}/util/TranslateUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/TranslateUtil.ftpl.ejs`),
            {
                basePackage: basePackage,
                translateUtilImports: translateUtilImports
            }));

        // 序列号规则工具类所需的导包
        let sequenceRuleUtilImports: string[] = [];
        sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.enums.DomainSequenceRuleEnum;`);
        sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppSequenceInfoPO;`);
        sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.dao.AppSequenceInfoMapper;`);
        sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);
        sequenceRuleUtilImports.push(`import ${projectInfo.basePackage}.auto.api.system.SequenceRuleApi;`);

        // 生成序列号规则工具类
        await fs.writeFile(`${autoSourceBasePath}/util/SequenceRuleUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/SequenceRuleUtil.ftpl.ejs`),
            {
                basePackage: basePackage,
                sequenceRuleUtilImports: sequenceRuleUtilImports
            }));

        // 生成自定义随机数工具类
        await fs.writeFile(`${autoSourceBasePath}/util/CustomRandomUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/CustomRandomUtil.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        // 生成Header工具类
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/HeaderUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/HeaderUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/HeaderUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/HeaderUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        }

        // 生成Jxls工具类
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/JxlsUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/JxlsUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/JxlsUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/JxlsUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        }

        // 生成Poi工具类
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/PoiUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/PoiUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/PoiUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/PoiUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        }

        // 生成Excel转Pdf工具
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/ExcelToPdfUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/ExcelToPdfUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/ExcelToPdfUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/ExcelToPdfUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    sequenceRuleUtilImports: sequenceRuleUtilImports
                }));
        }

        // 导出Excel工具类所需的导包
        let excelTranslateUtilImports: string[] = [];
        excelTranslateUtilImports.push(`import ${projectInfo.basePackage}.auto.service.system.RemoteUserApiService;`);

        if (projectInfo.templateCode === 'server-runtime') {
            excelTranslateUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpByUserNamesQuery;`);
            excelTranslateUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);
        } else {
            excelTranslateUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelByUserNamesQuery;`);
            excelTranslateUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);
        }
        // 生成导出Excel工具类
        await fs.writeFile(`${autoSourceBasePath}/util/ExcelTranslateUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/ExcelTranslateUtil.ftpl.ejs`),
            {
                basePackage: basePackage,
                excelTranslateUtilImports: excelTranslateUtilImports,
                projectInfo: projectInfo
            }));

        // WEB工具类所需的导包
        let webUtilImports: string[] = [];
        // 生成WEB工具类
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/WebUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/WebUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    webUtilImports: webUtilImports
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/WebUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/WebUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    webUtilImports: webUtilImports
                }));
        }

        // 生成数据校验工具类
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/util/ValidationUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/ValidationUtil.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        } else {
            await fs.writeFile(`${autoSourceApiBasePath}/util/ValidationUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/util/ValidationUtil.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        }

        // 生成模型QueryWrapper构造工具类（抽象）
        await fs.writeFile(`${autoSourceBasePath}/util/AbstractModelSearchUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/AbstractModelSearchUtil.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        // 生成滚动处理工具
        await fs.writeFile(`${autoSourceBasePath}/util/RollHandleUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/RollHandleUtil.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

    }
}
