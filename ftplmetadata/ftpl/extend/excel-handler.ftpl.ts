import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";
import {Model_Field_8_0} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new ExcelHandlerFtpl();
}

export class ExcelHandlerFtpl extends MainHandler {
    private workInfo: any;
    private projectInfo: any;
    private baseDependence: string;
    private fieldSysList: any;
    private projectCode: any;
    private basePackage: any;

    fn: {
        getColumn: any,
        getDatabaseSplitChar: any,
    }

    init(MD: any): void {
        this.workInfo = MD.work[0];
        this.projectInfo = MD.projectInfo;
        this.baseDependence = MD.projectInfo.baseDependence;
        this.fieldSysList = MD.fieldSysList;
        this.projectCode = MD.projectCode;
        this.basePackage = MD.basePackage;

        this.fn = {
            getColumn: (field: Model_Field_8_0) => FN.getColumn(MD.projectInfo, field),
            getDatabaseSplitChar: ()  => FN.getDatabaseSplitChar(MD.projectInfo.databaseType),
        }
    }

    async action() {

        const workInfo = this.workInfo;
        const projectInfo = this.projectInfo;
        const baseDependence = this.baseDependence;
        const fieldSysList = this.fieldSysList;
        const templateCode = projectInfo.templateCode;

        let basePackage = projectInfo.basePackage + ".auto.extend.poi";
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.projectCode}-auto/src/main/java/${this.basePackage}/auto`;

        await fs.writeFile(`${autoSourceBasePath}/extend/poi/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/package-info.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        basePackage = projectInfo.basePackage + ".auto.extend.poi.excel";

        if (projectInfo.isSyncDict) {

            if (projectInfo.templateCode === 'server-runtime') {

                let appCode = workInfo.code;
                let runtimeExcelHandlerImports: string[] = [];
                runtimeExcelHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeDictApi;`);
                runtimeExcelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ListDictDataByTypeCodeQuery;`);
                runtimeExcelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.GetDictByCodesVO;`);

                let isThirdImports: string[] = [];
                isThirdImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonService;`);

                await fs.writeFile(`${autoSourceBasePath}/extend/poi/excel/ExcelDictHandlerImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/excel/RuntimeExcelDictHandlerImpl.ftpl.ejs`),
                    {
                        templateCode: templateCode,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        appCode: appCode,
                        runtimeExcelHandlerImports: runtimeExcelHandlerImports,
                        isThirdImports: isThirdImports,
                        util: util,
                        fn: this.fn,
                        projectInfo: projectInfo,
                    }));

            } else {

                let excelHandlerImports: string[] = [];

                excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.dao.DictDataMapper;`);
                excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.dao.DictTypeMapper;`);
                excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictDataPO;`);
                excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictTypePO;`);

                await fs.writeFile(`${autoSourceBasePath}/extend/poi/excel/ExcelDictHandlerImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/excel/ExcelDictHandlerImpl.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        excelHandlerImports: excelHandlerImports,
                        util: util,
                        fn: this.fn
                    }));
            }
        }

        if (projectInfo.templateCode === 'server-runtime') {
            basePackage = projectInfo.basePackage + ".auto.extend.tenant";
            await fs.writeFile(`${autoSourceBasePath}/extend/tenant/TenantLineHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/tenant/TenantLineHandlerImpl.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    util: util,
                    fn: this.fn
                }));

            await fs.writeFile(`${autoSourceBasePath}/extend/tenant/IgnoreTenant.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/tenant/IgnoreTenant.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    util: util,
                    fn: this.fn
                }));

            await fs.writeFile(`${autoSourceBasePath}/extend/tenant/IgnoreTenantAspect.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/tenant/IgnoreTenantAspect.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    util: util,
                    fn: this.fn
                }));
        }
    }
}
