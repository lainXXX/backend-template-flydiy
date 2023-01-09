import{fs, path, MD, env, ejs, util} from '@flydiy/sandbox';

const dockerUrl = "flydiysz.cn";
const basePackage:string = `${MD.projectInfo.basePackage}`;
const projectCode:string = `${MD.projectInfo.moduleName}`;
const basePackageReplace:string = basePackage.replace(/[.]/g, '/');
const pageCode: string = projectCode.replace(/[-]/g, '/');
const baseDependence = MD.projectInfo.baseDependence;

const BASE = {"basePackage":basePackage,"pageCode":projectCode,"projectCode":projectCode.replace(/[-]/g, '/')};


export async function main(){
    let api:Array<any> = MD.apis;
    let className = "";
    for (let idx=0;idx<api.length;idx++) {
        if(api[idx].moduleType == 'SQL'){
            BASE.interfaceName = api[idx].className;
            let apiDefinitions = api[idx].apiDefinitions;
            if(apiDefinitions != null && apiDefinitions.length > 0){
                await renderServiceImpl(apiDefinitions);
                await renderMapper(apiDefinitions);
                await renderConvert(apiDefinitions);
                await renderMapperXml(apiDefinitions);
                await renderPlugin(apiDefinitions);
                for (let idx=0;idx<apiDefinitions.length;idx++) {
                    let obj = apiDefinitions[idx];
                    BASE.methodName = obj.base.methodName;
                    await renderDO(obj);
                }
            }
        }
    }
}

async function renderDO(obj :any){
    fs.writeFile(projectCode+'-auto-api/src/main/java/'+basePackageReplace+'/auto/pojo/domain/' + util.capFirst(BASE.interfaceName) + util.capFirst(BASE.methodName) + 'DO.java',
    await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto-api/src/main/java/{basePackage}/auto/pojo/domain/SqlModelDO.ftpl.ejs'), {data: obj, BASE: BASE,baseDependence: baseDependence,util: util}));
}

async function renderPlugin(obj :any){
    fs.writeFile(projectCode+'-auto/src/main/java/'+basePackageReplace+'/auto/plugin/' + util.capFirst(BASE.interfaceName) + 'Plugin.java',
    await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/plugin/SqlModelPlugin.ftpl.ejs'), {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
}

async function renderConvert(obj :any){
    fs.writeFile(projectCode+'-auto/src/main/java/'+basePackageReplace+'/auto/convert/' + util.capFirst(BASE.interfaceName) + 'Convert.java',
    await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/convert/SqlModelConvert.ftpl.ejs'), {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
}

async function renderServiceImpl(obj :any){
    fs.writeFile(projectCode+'-auto/src/main/java/'+basePackageReplace+'/auto/service/impl/' + util.capFirst(BASE.interfaceName) + 'ServiceImpl.java',
    await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/service/impl/Sql_EntityServiceImpl.ftpl.ejs'), {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
}

async function renderMapper(obj :any){
    fs.writeFile(projectCode+'-auto/src/main/java/'+basePackageReplace+'/auto/dao/' + util.capFirst(BASE.interfaceName) + 'Mapper.java',
    await ejs.render(
        fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/dao/Sql_EntityMapper.ftpl.ejs'),
        {data: obj, BASE: BASE, baseDependence: baseDependence, util: util}));
}

async function renderMapperXml(obj :any){
    let enumArr = [];
    let sqlReplaceArr = [];

    for (const apiDefinition of obj) {
        let sqlReplace = apiDefinition.sqlDetail.sqlParseStatement;
        for (let idx=0;idx<apiDefinition.inputParams.length;idx++) {
            let sqlParam = apiDefinition.inputParams[idx];
            if(sqlParam.propertyType == 'ENUM'){
                enumArr.push('query\.' + sqlParam.code);
            }
        }
        if(enumArr != null && enumArr.length >0){
            for (let idx=0;idx<enumArr.length;idx++) {
                let enumVar = enumArr[idx];
                const reg = new RegExp(enumVar, 'g');
                sqlReplace = sqlReplace.replace(reg, enumVar + 'HiddenStr');

            }
        }
        sqlReplaceArr.push(sqlReplace);
    }


    fs.writeFile(projectCode+'-auto/src/main/resources/mapper/auto/' + util.capFirst(BASE.interfaceName) + 'SqlMapper.xml', await ejs.render(
    
    fs.getFtplEjs('/{projectCode}-auto/src/main/java/{basePackage}/auto/mapper/Sql_EntityMapperXml.ftpl.ejs'),
        {data: obj, BASE: BASE, sqlReplaceArr: sqlReplaceArr, baseDependence: baseDependence ,util: util}));
}


