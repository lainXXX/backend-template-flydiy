import {fs, path, MD, env, ejs, util} from '@flydiy/sandbox';

const basePackage: string = `${MD.projectInfo.basePackage}`;
const projectCode: string = `${MD.projectInfo.moduleName}`;
const basePackageReplace: string = basePackage.replace(/[.]/g, '/');
const baseDependence = MD.projectInfo.baseDependence;

const BASE = {"basePackage": basePackage, "pageCode": projectCode, "projectCode": projectCode.replace(/[-]/g, '/')};


export async function main() {

    let sql: Array<any> = MD.sqlInfos;
    for (let idx = 0; idx < sql.length; idx++) {
        //生成一个文件，里面循环生成多个方法
        await renderMapper(sql[idx]);
        await renderMapperXml(sql[idx]);
    }


    for (let idx = 0; idx < sql.length; idx++) {
        const className = sql[idx].className;
        for (let y = 0; y < sql[idx].details.length; y++) {
            //生成多个文件
            let sqlDef = sql[idx].details[y];
            await renderDO(sqlDef, className);
            await renderQuery(sqlDef, className);
            await renderPlugin(sqlDef, className);
        }

    }
}

async function renderQuery(obj: any, className: string) {
    fs.writeFile(projectCode + '-auto-api/src/main/java/' + basePackageReplace + '/auto/pojo/query/master/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'Query.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/pojo/query/master/Sql_EntityQuery.ftpl.ejs'),
            {
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util,
                className: className
            }));
}

async function renderDO(obj: any, className: string) {
    fs.writeFile(projectCode + '-auto-api/src/main/java/' + basePackageReplace + '/auto/pojo/domain/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'DO.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/pojo/domain/SqlModelDO.ftpl.ejs'), {
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util,
                className: className
            }));
}

async function renderPlugin(obj: any, className: string) {
    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/plugin/master/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'Plugin.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/plugin/master/SqlModelPlugin.ftpl.ejs'),
            {
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util,
                className: className
            }));
}


async function renderMapper(obj: any) {
    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/dao/' + util.capFirst(obj.className) + 'SqlMapper.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/dao/Sql_EntityMapper.ftpl.ejs'),
            {
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util
            }));
}

async function renderMapperXml(obj: any) {

    let sqlReplaceArr = [];

    fs.writeFile(projectCode + '-auto/src/main/resources/mapper/auto/' + util.capFirst(obj.className) + 'SqlMapper.xml', await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/mapper/Sql_EntityMapperXml.ftpl.ejs'),
        {
            data: obj,
            BASE: BASE,
            sqlReplaceArr: sqlReplaceArr,
            baseDependence: baseDependence,
            util: util
        }));
}


