import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {ShardingProjectProperties} from "../../hook/entity/project";

export function register() {
    return new CommonFtpl();
}

export class CommonFtpl extends MainHandler {

    in: {
        projectInfo: any,
        baseDependence: any,
        projectCode: any,
        basePackage: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }
    }

    async action() {

        const projectInfo = this.in.projectInfo;

        const baseDependence = this.in.baseDependence;

        let basePackage = projectInfo.basePackage + ".auto.config";
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径controller包
        const autoSourceControllerBasePath = `${this.in.projectCode}-auto-controller/src/main/java/${this.in.basePackage}/auto`;

        // 公共数据 CommonDataController
        basePackage = projectInfo.basePackage + ".auto.web.common";
        let commonDataImports: string[] = [];
        commonDataImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.common.CommonDataVO;`);
        commonDataImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.common.CommonDataQuery;`);
        commonDataImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonService;`);
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/web/common/CommonDataController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/common/CommonDataController.ftpl.ejs`,
                {
                    basePackage: basePackage,
                    commonDataImports: commonDataImports,
                    projectInfo: projectInfo,
                }));
        } else {
            commonDataImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonRemoteService;`);
            await fs.writeFile(`${autoSourceControllerBasePath}/web/common/CommonDataController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/common/CommonDataController.ftpl.ejs`,
                {
                    basePackage: basePackage,
                    commonDataImports: commonDataImports,
                    projectInfo: projectInfo,
                }));
        }

        let baseImports: string[] = [];
        baseImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.common.CommonDataQuery;`);
        baseImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.common.CommonDataVO;`);

        // 公共数据 service
        await fs.writeFile(`${autoSourceBasePath}/service/common/CommonService.java`, await ejs.renderFtplEjs(
            `/${autoEjsBasePath}/service/common/CommonService.ftpl.ejs`,
            {
                projectInfo: projectInfo,
                basePackage: basePackage,
                baseImports: baseImports,
            }));

        if (projectInfo.isDubbo) {
            // 公共数据 remoteService
            await fs.writeFile(`${autoSourceApiBasePath}/service/common/CommonRemoteService.java`, await ejs.renderFtplEjs(
                `/${autoEjsApiBasePath}/service/common/CommonRemoteService.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    basePackage: basePackage,
                }));
        }

        // 公共数据 CommonServiceImpl
        let commonServiceImplImports: string[] = [];
        let runtimeExcelHandlerImports: string[] = [];
        runtimeExcelHandlerImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeDictApi;`);
        if (projectInfo.isThird) {
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.dao.DictDataMapper;`);
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.dao.DictTypeMapper;`);
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.dao.I18nMapper;`);
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictDataPO;`);
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictTypePO;`);
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.I18nPO;`);
        }
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.common.CommonDataQuery;`);
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.DataScopeQuery;`);
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.DictsQuery;`);
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.common.CommonDataVO;`);
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.DataScopeVO;`);
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.DictVO;`);
        commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonService;`);
        if (projectInfo.isDubbo) {
            commonServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonRemoteService;`);
        }
        await fs.writeFile(`${autoSourceBasePath}/service/common/impl/CommonServiceImpl.java`, await ejs.renderFtplEjs(
            `/${autoEjsBasePath}/service/common/impl/CommonServiceImpl.ftpl.ejs`,
            {
                projectInfo: projectInfo,
                basePackage: basePackage,
                commonServiceImplImports: commonServiceImplImports,
                runtimeExcelHandlerImports: runtimeExcelHandlerImports,
            }));

        // 公共数据 CommonDataVO
        basePackage = projectInfo.basePackage + ".auto.pojo.vo.common";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/common/CommonDataVO.java`, await ejs.renderFtplEjs(
            `/${autoEjsApiBasePath}/pojo/vo/common/CommonDataVO.ftpl.ejs`,
            {
                basePackage: basePackage,
            }));

        // 公共数据 CommonDataQuery
        basePackage = projectInfo.basePackage + ".auto.pojo.query.common";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/common/CommonDataQuery.java`, await ejs.renderFtplEjs(
            `/${autoEjsApiBasePath}/pojo/query/common/CommonDataQuery.ftpl.ejs`,
            {
                basePackage: basePackage,
            }));

        // 公共数据 DictsQuery
        basePackage = projectInfo.basePackage + ".auto.pojo.query.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/DictsQuery.java`, await ejs.renderFtplEjs(
            `/${autoEjsApiBasePath}/pojo/query/system/DictsQuery.ftpl.ejs`,
            {
                basePackage: basePackage,
            }));

        // 公共数据 DataScopeQuery
        basePackage = projectInfo.basePackage + ".auto.pojo.query.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/DataScopeQuery.java`, await ejs.renderFtplEjs(
            `/${autoEjsApiBasePath}/pojo/query/system/DataScopeQuery.ftpl.ejs`,
            {
                basePackage: basePackage,
            }));

        // 公共数据 DictVO
        basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/DictVO.java`, await ejs.renderFtplEjs(
            `/${autoEjsApiBasePath}/pojo/vo/system/DictVO.ftpl.ejs`,
            {
                basePackage: basePackage,
            }));

        // 公共数据 DataScopeVO
        basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/DataScopeVO.java`, await ejs.renderFtplEjs(
            `/${autoEjsApiBasePath}/pojo/vo/system/DataScopeVO.ftpl.ejs`,
            {
                basePackage: basePackage,
            }));

    }
}
