import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new SystemServiceFtpl();
}

export class SystemServiceFtpl extends MainHandler {


    in: {
        projectInfo: any,
        tableRelations: any,
        baseDependence: any,
        projectCode: any,
        basePackage: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            tableRelations: MD.tableRelations,
            baseDependence: MD.projectInfo.baseDependence,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

    }

    async action() {
        const projectInfo = this.in.projectInfo;
        const tableRelations = this.in.tableRelations;
        const baseDependence = this.in.baseDependence;

        // 主键id数据类型
        let idType = null;
        // 类名
        let className = null;

        let basePackage = projectInfo.basePackage + ".auto.service.system";
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // Ejs模版文件基础路径facade包
        const autoEjsFacadeBasePath = '{projectCode}-auto-facade/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径facade包
        const autoSourceFacadeBasePath = `${this.in.projectCode}-auto-facade/src/main/java/${this.in.basePackage}/auto`;

        let appOperateLogServiceImports: string[] = [];
        appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.AppOperateLogMapper;`);
        appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
        appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);
        appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);

        // operate log
        await fs.writeFile(`${autoSourceBasePath}/service/system/AppOperateLogService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AppOperateLogService.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                appOperateLogServiceImports: appOperateLogServiceImports,
                util: util,
            }));

        if (projectInfo.isSyncDict) {
            if (projectInfo.templateCode !== 'server-runtime') {
                await fs.writeFile(`${autoSourceBasePath}/service/system/DictDataService.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/DictDataService.ftpl.ejs`),
                    {
                        tableRelations: tableRelations,
                        projectInfo: projectInfo,
                        className: className,
                        idType: idType,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));
            }
        }

        await fs.writeFile(`${autoSourceBasePath}/service/system/AdvancedSearchService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AdvancedSearchService.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
            }));

        let appOperateLogRemoteServiceImports: string[] = [];
        appOperateLogRemoteServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
        appOperateLogRemoteServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);

        if (projectInfo.isDubbo) {
            // operate log
            await fs.writeFile(`${autoSourceFacadeBasePath}/service/system/AppOperateLogRemoteService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsFacadeBasePath}/service/system/AppOperateLogRemoteService.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    appOperateLogServiceImports: appOperateLogRemoteServiceImports,
                    util: util,
                }));

            if (projectInfo.isSyncDict) {
                if (projectInfo.templateCode !== 'server-runtime') {
                    await fs.writeFile(`${autoSourceFacadeBasePath}/service/system/DictDataRemoteService.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsFacadeBasePath}/service/system/DictDataRemoteService.ftpl.ejs`),
                        {
                            tableRelations: tableRelations,
                            projectInfo: projectInfo,
                            className: className,
                            idType: idType,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            util: util,
                        }));
                }
            }

            await fs.writeFile(`${autoSourceFacadeBasePath}/service/system/AdvancedSearchRemoteService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsFacadeBasePath}/service/system/AdvancedSearchRemoteService.ftpl.ejs`),
                {
                    tableRelations: tableRelations,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        }

        basePackage = projectInfo.basePackage + ".auto.service.system.impl";

        let appOperateLogServiceImplImports: string[] = [];

        appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AppOperateLogConvert;`);
        appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.dao.AppOperateLogMapper;`);
        appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
        appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.AppOperateLogService;`);
        if (projectInfo.isDubbo) {
            appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.AppOperateLogRemoteService;`);
        }
        appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
        appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);

        await fs.writeFile(`${autoSourceBasePath}/service/system/impl/AppOperateLogServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/AppOperateLogServiceImpl.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                appOperateLogServiceImplImports: appOperateLogServiceImplImports,
                util: util,
            }));

        await fs.writeFile(`${autoSourceBasePath}/service/system/impl/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/package-info.ftpl.ejs`),
            {
                basePackage: basePackage
            }));

        if (projectInfo.isSyncDict) {
            if (projectInfo.templateCode !== 'server-runtime') {
                await fs.writeFile(`${autoSourceBasePath}/service/system/impl/DictDataServiceImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/DictDataServiceImpl.ftpl.ejs`),
                    {
                        tableRelations: tableRelations,
                        projectInfo: projectInfo,
                        className: className,
                        idType: idType,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));
            }
        }

        await fs.writeFile(`${autoSourceBasePath}/service/system/impl/AdvancedSearchServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/AdvancedSearchServiceImpl.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
            }));
    }

}
