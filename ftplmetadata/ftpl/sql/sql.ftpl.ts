import {fs, path, MD, env, ejs, util} from '@flydiy/sandbox';

const dockerUrl = "flydiysz.cn";
const basePackage: string = `${MD.projectInfo.basePackage}`;
const projectCode: string = `${MD.projectInfo.moduleName}`;
const basePackageReplace: string = basePackage.replace(/[.]/g, '/');
const pageCode: string = projectCode.replace(/[-]/g, '/');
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
    fs.writeFile(projectCode + '-auto-api/src/main/java/' + basePackageReplace + '/auto/pojo/query/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'Query.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/pojo/query/Sql_EntityQuery.ftpl.ejs'), {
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
    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/plugin/' + util.capFirst(className) + util.capFirst(obj.sqlInfo.name) + 'Plugin.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/plugin/SqlModelPlugin.ftpl.ejs'), {
                data: obj,
                BASE: BASE,
                baseDependence: baseDependence,
                util: util,
                className: className
            }));
}

// async function renderConvert(obj :any){
//     fs.writeFile(projectCode+'-auto/src/main/java/'+basePackageReplace+'/auto/convert/' + util.capFirst(BASE.interfaceName) + 'Convert.java',
//     await ejs.render(
//         fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/convert/SqlModelConvert.ftpl.ejs'), {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
// }

// async function renderServiceImpl(obj :any){
//     fs.writeFile(projectCode+'-auto/src/main/java/'+basePackageReplace+'/auto/service/impl/' + util.capFirst(BASE.interfaceName) + 'ServiceImpl.java',
//     await ejs.render(
//         fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/impl/Sql_EntityServiceImpl.ftpl.ejs'), {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
// }

async function renderMapper(obj: any) {
    fs.writeFile(projectCode + '-auto/src/main/java/' + basePackageReplace + '/auto/dao/' + util.capFirst(obj.className) + 'SqlMapper.java',
        await ejs.render(
            fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/dao/Sql_EntityMapper.ftpl.ejs'),
            {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
}

async function renderMapperXml(obj: any) {
    let enumArr = [];
    let sqlReplaceArr = [];

    // for (const sql of obj) {
    //     let sqlReplace = sql.sqlInfo.sqlParseStatement;
    //     for (let idx = 0; idx < sql.sqlInputParams.length; idx++) {
    //         let sqlParam = sql.sqlInputParams[idx];
    //         if (sqlParam.codeFieldType == 'ENUM') {
    //             enumArr.push('query\.' + sqlParam.code);
    //         }
    //     }
    //     if (enumArr != null && enumArr.length > 0) {
    //         for (let idx = 0; idx < enumArr.length; idx++) {
    //             let enumVar = enumArr[idx];
    //             const reg = new RegExp(enumVar, 'g');
    //             sqlReplace = sqlReplace.replace(reg, enumVar + 'HiddenStr');
    //
    //         }
    //     }
    //     sqlReplaceArr.push(sqlReplace);
    // }


    fs.writeFile(projectCode + '-auto/src/main/resources/mapper/auto/' + util.capFirst(obj.className) + 'SqlMapper.xml', await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/mapper/Sql_EntityMapperXml.ftpl.ejs'),
        {data: obj, BASE: BASE, sqlReplaceArr: sqlReplaceArr, baseDependence: baseDependence, util: util}));
}


