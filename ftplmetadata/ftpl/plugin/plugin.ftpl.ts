import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {Table_6_0} from "../../hook/02-init-model.ftpl";

export async function main(){
    const apis: any[] = MD.apis;
    const projectInfo = MD.projectInfo;
    const tables: Table_6_0[] = MD.tables;
    const dtos = MD.dto;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;


    if(apis == null || apis.length == 0){
        return;
    }

    let allPlugins: any[] = [];
    let usedApiMetadata = null;
    let masterClass = null;
    let className = null;
    // 主键id数据类型
    let idType = null;

    for (const apiData of apis) {
        className = apiData.className;
        if(apiData.moduleType == 'ENTITY'){
            // 获取主键类型
            let field = _fn.getPrimaryKey(apiData.className);
            idType = field.propertyType;

            usedApiMetadata = apiData;
             // Mybatis_EntityPlugin
             await fs.writeFile(`${autoSourceBasePath}/plugin/${className}Plugin.java`,await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/Mybatis_EntityPlugin.ftpl.ejs`),
                { metadata: usedApiMetadata, projectInfo: projectInfo, className:className, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

            allPlugins.push(className);
        }

        if(apiData.moduleType == 'DTO') {
            usedApiMetadata = apiData;
            let dtoMeta = _fn.getTableRelation(apiData.className);
            // 获取主实体的主键信息
            let field = _fn.getPrimaryKey(dtoMeta.base.masterClassName);
            idType = field.propertyType;


            if (dtoMeta != null) {
                masterClass = dtoMeta.base.masterClassName;
                // Mybatis_DtoPlugin
                await fs.writeFile(`${autoSourceBasePath}/plugin/${className}Plugin.java`,await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/Mybatis_DtoPlugin.ftpl.ejs`),
                    {dtoMetadata:usedApiMetadata, projectInfo: projectInfo, className:className, idType: idType, baseDependence: baseDependence, util: util, masterClass: masterClass, fn: _fn}));

                allPlugins.push(className);
            }
        }

        if(apiData.moduleType == 'SQL') {
            allPlugins.push(className);
        }
    }

    //用于生成sql的钩子调用信息
    let sqls: any[]= [];
    for (const apiData of MD.sqlInfos){
        for (const result of apiData.details){
            sqls.push(result);
        }
    }

    for(const table of tables){
        allPlugins.push(table.className);
    }

    // DefaultAutoEntityPlugin
    await fs.writeFile(`${autoSourceBasePath}/plugin/DefaultAutoPlugin.java`,await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/DefaultAutoPlugin.ftpl.ejs`),
        { metadata: allPlugins, projectInfo: projectInfo, baseDependence: baseDependence, util: util, fn: _fn, sqls: sqls}));
}
