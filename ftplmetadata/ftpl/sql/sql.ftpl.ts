import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";

export function register() {
    return new SqlFtpl();
}

export class SqlFtpl extends MainHandler {


    in: {
        projectInfo: any,
        projectCode: any,
        baseDependence: any,
        basePackage: any,
        basePackageDot: string,
        sqlInfos: any,
        logicClassNamePrefix: any,// 逻辑类名前缀
        BASE: any,
    }
    private fn: {
        getSelectCountSql: any
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            projectCode: MD.projectCode,
            baseDependence: MD.projectInfo.baseDependence,
            basePackage: MD.basePackage,
            basePackageDot: MD.projectInfo.basePackage,
            sqlInfos: MD.sqlInfos,
            logicClassNamePrefix: MD.projectInfo.logicClassNamePrefix,// 逻辑类名前缀
            BASE: {
                "basePackage": MD.projectInfo.basePackage,
                "pageCode": MD.projectInfo.moduleName,
                "projectCode": MD.projectInfo.moduleName.replace(/[-]/g, '/')
            },
        }
        this.fn = {
            getSelectCountSql: FN.getSelectCountSql
        }
    }

    async action() {

        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const projectInfo = this.in.projectInfo

        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

        let sql: Array<any> = this.in.sqlInfos;
        for (let idx = 0; idx < sql.length; idx++) {
            //生成一个文件，里面循环生成多个方法
            await this.renderMapper(sql[idx]);
            await this.renderMapperXml(sql[idx]);
            await this.renderService(sql[idx]);
            await this.renderServiceImpl(sql[idx]);
            await this.renderPlugin(sql[idx]);
        }

        for (let idx = 0; idx < sql.length; idx++) {
            const className = util.capFirst(logicClassNamePrefix) + sql[idx].className;
            for (let y = 0; y < sql[idx].details.length; y++) {
                //生成多个文件
                let sqlDef = sql[idx].details[y];
                await this.renderDO(sqlDef, className);
                await this.renderQuery(sqlDef, className);
            }

        }

        let sqlPackage = this.in.basePackageDot + ".auto.service.sql.impl"
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/service/sql/impl/package-info.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/sql/impl/package-info.ftpl.ejs`),
                {
                    sqlPackage: sqlPackage
                }));
        }
    }

    private async renderQuery(obj: any, className: string) {
        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlBasePackage = projectInfo.basePackage + ".auto.pojo.query.master";
        fs.writeFile(projectCode + '-auto-api/src/main/java/' + this.in.basePackage + '/auto/pojo/query/master/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'SqlQuery.java',
            await ejs.render(
                fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/pojo/query/master/Sql_EntityQuery.ftpl.ejs'),
                {
                    sqlBasePackage: sqlBasePackage,
                    data: obj,
                    BASE: BASE,
                    baseDependence: baseDependence,
                    util: util,
                    className: className,
                    logicClassNamePrefix: logicClassNamePrefix
                }));
    }

    private async renderDO(obj: any, className: string) {
        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlBasePackage = projectInfo.basePackage + ".auto.pojo.domain";
        fs.writeFile(projectCode + '-auto-api/src/main/java/' + this.in.basePackage + '/auto/pojo/domain/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'VO.java',
            await ejs.render(
                fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/pojo/domain/SqlModelVO.ftpl.ejs'), {
                    sqlBasePackage: sqlBasePackage,
                    data: obj,
                    BASE: BASE,
                    baseDependence: baseDependence,
                    util: util,
                    className: className,
                    logicClassNamePrefix: logicClassNamePrefix
                }));
    }

    private async renderPlugin(obj: any) {
        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlBasePackage = projectInfo.basePackage + ".auto.plugin.master";
        let SqlModelPluginImprots: string[] = [];

        obj.details.forEach(function (defVO) {
            SqlModelPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
            SqlModelPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
        })

        fs.writeFile(projectCode + '-auto/src/main/java/' + this.in.basePackage + '/auto/plugin/master/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlPlugin.java',
            await ejs.render(
                fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/plugin/master/SqlModelPlugin.ftpl.ejs'),
                {
                    sqlBasePackage: sqlBasePackage,
                    SqlModelPluginImprots: SqlModelPluginImprots,
                    data: obj,
                    BASE: BASE,
                    baseDependence: baseDependence,
                    util: util,
                    logicClassNamePrefix: logicClassNamePrefix
                }));
    }

    private async renderMapper(obj: any) {

        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlBasePackage = projectInfo.basePackage + ".auto.dao";
        let sqlEntityMappeImprots: string[] = [];

        obj.details.forEach(function (defVO) {
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
        })

        fs.writeFile(projectCode + '-auto/src/main/java/' + this.in.basePackage + '/auto/dao/' + util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className) + 'SqlMapper.java',
            await ejs.render(
                fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/dao/Sql_EntityMapper.ftpl.ejs'),
                {
                    sqlBasePackage: sqlBasePackage,
                    sqlEntityMappeImprots: sqlEntityMappeImprots,
                    data: obj,
                    BASE: BASE,
                    baseDependence: baseDependence,
                    logicClassNamePrefix: logicClassNamePrefix,
                    util: util
                }));
    }

    private async renderService(obj: any) {

        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlBasePackage = projectInfo.basePackage + ".auto.service.sql";
        let sqlEntityMappeImprots: string[] = [];

        obj.details.forEach(function (defVO) {
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
        })


        if (projectInfo.isDubbo) {
            fs.writeFile(projectCode + '-auto-api/src/main/java/' + this.in.basePackage + '/auto/service/sql/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlRemoteService.java',
                await ejs.render(
                    fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/service/sql/Sql_EntityRemoteService.ftpl.ejs'),
                    {
                        sqlBasePackage: sqlBasePackage,
                        sqlEntityMappeImprots: sqlEntityMappeImprots,
                        data: obj,
                        BASE: BASE,
                        baseDependence: baseDependence,
                        util: util,
                        logicClassNamePrefix: logicClassNamePrefix,
                        projectInfo: projectInfo
                    }));

            fs.writeFile(projectCode + '-auto-service/src/main/java/' + this.in.basePackage + '/auto/service/sql/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlService.java',
                await ejs.render(
                    fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/sql/Sql_EntityService.ftpl.ejs'),
                    {
                        sqlBasePackage: sqlBasePackage,
                        sqlEntityMappeImprots: sqlEntityMappeImprots,
                        data: obj,
                        BASE: BASE,
                        baseDependence: baseDependence,
                        util: util,
                        logicClassNamePrefix: logicClassNamePrefix,
                        projectInfo: projectInfo
                    }));
        } else {
            fs.writeFile(projectCode + '-auto/src/main/java/' + this.in.basePackage + '/auto/service/sql/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlService.java',
                await ejs.render(
                    fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/sql/Sql_EntityService.ftpl.ejs'),
                    {
                        sqlBasePackage: sqlBasePackage,
                        sqlEntityMappeImprots: sqlEntityMappeImprots,
                        data: obj,
                        BASE: BASE,
                        baseDependence: baseDependence,
                        util: util,
                        logicClassNamePrefix: logicClassNamePrefix,
                        projectInfo: projectInfo
                    }));
        }

    }

    private async renderServiceImpl(obj: any) {

        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlBasePackage = projectInfo.basePackage + ".auto.service.sql.impl";
        let sqlEntityMappeImprots: string[] = [];

        obj.details.forEach(function (defVO) {
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
        })

        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(logicClassNamePrefix + obj.className)}SqlMapper;`);
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.service.sql.${util.capFirst(logicClassNamePrefix + obj.className)}SqlService;`)
        if (projectInfo.isDubbo) {
            sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.service.sql.${util.capFirst(logicClassNamePrefix + obj.className)}SqlRemoteService;`)
        }
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(logicClassNamePrefix + obj.className)}SqlPlugin;`)

        if (projectInfo.isDubbo) {
            fs.writeFile(projectCode + '-auto-service/src/main/java/' + this.in.basePackage + '/auto/service/sql/impl/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlServiceImpl.java',
                await ejs.render(
                    fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/sql/impl/Sql_EntityServiceImpl.ftpl.ejs'),
                    {
                        sqlBasePackage: sqlBasePackage,
                        sqlEntityMappeImprots: sqlEntityMappeImprots,
                        data: obj,
                        BASE: BASE,
                        baseDependence: baseDependence,
                        util: util,
                        logicClassNamePrefix: logicClassNamePrefix,
                        projectInfo: projectInfo
                    }));
        } else {
            fs.writeFile(projectCode + '-auto/src/main/java/' + this.in.basePackage + '/auto/service/sql/impl/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlServiceImpl.java',
                await ejs.render(
                    fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/sql/impl/Sql_EntityServiceImpl.ftpl.ejs'),
                    {
                        sqlBasePackage: sqlBasePackage,
                        sqlEntityMappeImprots: sqlEntityMappeImprots,
                        data: obj,
                        BASE: BASE,
                        baseDependence: baseDependence,
                        util: util,
                        logicClassNamePrefix: logicClassNamePrefix,
                        projectInfo: projectInfo
                    }));
        }
    }

    private async renderMapperXml(obj: any) {

        const projectCode: string = this.in.projectCode;
        const baseDependence = this.in.baseDependence;
        const projectInfo = this.in.projectInfo
        const logicClassNamePrefix = this.in.logicClassNamePrefix;
        const BASE = this.in.BASE;

        let sqlReplaceArr = [];
        let sqlDetails = [];
        let namespace = projectInfo.basePackage + ".auto.dao." + util.capFirst(logicClassNamePrefix + obj.className);

        obj.details.forEach(apiDefinition => {
            apiDefinition.resultType = projectInfo.basePackage + ".auto.pojo.domain." + util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className) + util.capFirst(apiDefinition.sqlInfo.name)
            sqlDetails.push(apiDefinition);
        })

        fs.writeFile(projectCode + '-auto/src/main/resources/mapper/auto/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlMapper.xml', await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/mapper/Sql_EntityMapperXml.ftpl.ejs'),
            {
                sqlDetails: sqlDetails,
                namespace: namespace,
                data: obj,
                BASE: BASE,
                sqlReplaceArr: sqlReplaceArr,
                baseDependence: baseDependence,
                util: util,
                logicClassNamePrefix: logicClassNamePrefix,
                fn: this.fn
            }));
    }


}
