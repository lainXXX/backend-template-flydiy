import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

const basePackage: string = `${MD.projectInfo.basePackage}`;
const projectCode: string = `${MD.projectInfo.moduleName}`;
const basePackageReplace: string = basePackage.replace(/[.]/g, '/');
const baseDependence = MD.projectInfo.baseDependence;
const projectInfo = MD.projectInfo
// 逻辑类名前缀
const logicClassNamePrefix = projectInfo.logicClassNamePrefix;

const BASE = {"basePackage": basePackage, "pageCode": projectCode, "projectCode": projectCode.replace(/[-]/g, '/')};

export async function main() {

    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

    let sql: Array<any> = MD.sqlInfos;
    for (let idx = 0; idx < sql.length; idx++) {
        //生成一个文件，里面循环生成多个方法
        await renderMapper(sql[idx]);
        await renderMapperXml(sql[idx]);
        await renderService(sql[idx]);
        await renderServiceImpl(sql[idx]);
        await renderPlugin(sql[idx]);
    }

    for (let idx = 0; idx < sql.length; idx++) {
        const className = util.capFirst(logicClassNamePrefix) + sql[idx].className;
        for (let y = 0; y < sql[idx].details.length; y++) {
            //生成多个文件
            let sqlDef = sql[idx].details[y];
            await renderDO(sqlDef, className);
            await renderQuery(sqlDef, className);
        }

    }

    let sqlPackage = basePackage + ".auto.service.sql.impl"
    await fs.writeFile(`${autoSourceBasePath}/service/sql/impl/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/sql/impl/package-info.ftpl.ejs`),
        {
            sqlPackage: sqlPackage
        }));
}

async function renderQuery(obj: any, className: string) {
    let sqlBasePackage = projectInfo.basePackage + ".auto.pojo.query.master";
    fs.writeFile(projectCode + '-auto-api/src/main/java/' + basePackageReplace + '/auto/pojo/query/master/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'SqlQuery.java',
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

async function renderDO(obj: any, className: string) {
    let sqlBasePackage = projectInfo.basePackage + ".auto.pojo.domain";
    fs.writeFile(projectCode + '-auto-api/src/main/java/' + basePackageReplace + '/auto/pojo/domain/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'VO.java',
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

async function renderPlugin(obj: any) {

    let sqlBasePackage = projectInfo.basePackage + ".auto.plugin.master";
    let SqlModelPluginImprots: string[] = [];

    obj.details.forEach(function (defVO) {
        SqlModelPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
        SqlModelPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
    })

    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/plugin/master/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlPlugin.java',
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

async function renderMapper(obj: any) {

    let sqlBasePackage = projectInfo.basePackage + ".auto.dao";
    let sqlEntityMappeImprots: string[] = [];

    obj.details.forEach(function (defVO) {
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
    })

    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/dao/' + util.capFirst(logicClassNamePrefix) + util.capFirst(obj.className) + 'SqlMapper.java',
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

async function renderService(obj: any) {

    let sqlBasePackage = projectInfo.basePackage + ".auto.service.sql";
    let sqlEntityMappeImprots: string[] = [];

    obj.details.forEach(function (defVO) {
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
    })

    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/service/sql/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlService.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/sql/Sql_EntityService.ftpl.ejs'),
            {
                sqlBasePackage: sqlBasePackage,
                sqlEntityMappeImprots: sqlEntityMappeImprots,
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util,
                logicClassNamePrefix: logicClassNamePrefix
            }));
}

async function renderServiceImpl(obj: any) {

    let sqlBasePackage = projectInfo.basePackage + ".auto.service.sql.impl";
    let sqlEntityMappeImprots: string[] = [];

    obj.details.forEach(function (defVO) {
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.domain.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}VO;`);
        sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${util.capFirst(logicClassNamePrefix + obj.className)}${util.capFirst(defVO.sqlInfo.name)}SqlQuery;`);
    })

    sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
    sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(logicClassNamePrefix + obj.className)}SqlMapper;`);
    sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.service.sql.${util.capFirst(logicClassNamePrefix + obj.className)}SqlService;`)
    sqlEntityMappeImprots.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(logicClassNamePrefix + obj.className)}SqlPlugin;`)

    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/service/sql/impl/' + util.capFirst(logicClassNamePrefix + obj.className) + 'SqlServiceImpl.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/sql/impl/Sql_EntityServiceImpl.ftpl.ejs'),
            {
                sqlBasePackage: sqlBasePackage,
                sqlEntityMappeImprots: sqlEntityMappeImprots,
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util,
                logicClassNamePrefix: logicClassNamePrefix
            }));
}

async function renderMapperXml(obj: any) {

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
            fn: _fn
        }));
}