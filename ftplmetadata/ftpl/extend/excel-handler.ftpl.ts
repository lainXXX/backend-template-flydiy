import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new ExcelHandlerFtpl();
}

export class ExcelHandlerFtpl extends MainHandler {
    private projectInfo: any;
    private baseDependence: string;
    private fieldSysList: any;
    private projectCode: any;
    private basePackage: any;

    init(MD: any): void {
        this.projectInfo = MD.projectInfo;
        this.baseDependence = MD.projectInfo.baseDependence;
        this.fieldSysList = MD.fieldSysList;
        this.projectCode = MD.projectCode;
        this.basePackage = MD.basePackage;
    }

    async action() {

        const projectInfo = this.projectInfo;
        const baseDependence = this.baseDependence;
        const fieldSysList = this.fieldSysList;
        const templateCode = projectInfo.templateCode;
        let auditFields: string[] = [];
        let auditFieldList = ''

        if (fieldSysList != null && fieldSysList.length > 0) {
            for (const item of fieldSysList) {
                if (item.dataDomainId === 'USER_ID') {
                    auditFields.push('"' + item.columnDisplayName + '"')
                }
            }
        }

        if (auditFields != null && auditFields.length > 0) {
            auditFieldList = auditFields.join(', ');
        }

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
                }));
        }

        let excelDataHandlerImports: string[] = [];

        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);

        if (templateCode === 'server-runtime') {

            excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpUserListQuery;`);
            excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);

        } else {

            excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelUserListQuery;`);
            excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);

        }

        await fs.writeFile(`${autoSourceBasePath}/extend/poi/excel/ExcelAuditFieldsHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/excel/ExcelAuditFieldsHandlerImpl.ftpl.ejs`),
            {
                templateCode: templateCode,
                baseDependence: baseDependence,
                basePackage: basePackage,
                excelDataHandlerImports: excelDataHandlerImports,
                util: util,
                auditFieldList: auditFieldList
            }));

        if (projectInfo.templateCode === 'server-runtime') {
            basePackage = projectInfo.basePackage + ".auto.extend.tenant";
            await fs.writeFile(`${autoSourceBasePath}/extend/tenant/TenantLineHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/tenant/TenantLineHandlerImpl.ftpl.ejs`),
                {basePackage: basePackage}));
        }
    }
}
