import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {Table_6_0} from "../../hook/02-init-model.ftpl";

export async function main(){
    const projectInfo = MD.projectInfo;
    const tables: Table_6_0[] = MD.tables;
    const dtos = MD.dto;
    const baseDependence = MD.projectInfo.baseDependence;
    const tableRelations = MD.tableRelations;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let allPlugins: any[] = [];
    let usedApiMetadata = null;
    let masterClass = null;
    let className = null;
    // 主键id数据类型
    let idType = null;

    //用于生成sql的钩子调用信息
    let sqls: any[]= [];
    for (const apiData of MD.sqlInfos){
        for (const result of apiData.details){
            sqls.push(result);
        }
    }

    for (const table of tables) {
        if (!allPlugins.includes(table.table.className)) {
            allPlugins.push(table.table.className);
        }
    }

    for (const tableRelation of tableRelations) {
        if (!allPlugins.includes(tableRelation.base.className)) {
            allPlugins.push(tableRelation.base.className);
        }
    }
    
    // DefaultAutoEntityPlugin
    await fs.writeFile(`${autoSourceBasePath}/plugin/DefaultAutoPlugin.java`,await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/DefaultAutoPlugin.ftpl.ejs`),
        { tableRelations:tableRelations, metadata: allPlugins, projectInfo: projectInfo, baseDependence: baseDependence, util: util, fn: _fn, sqls: sqls}));
}
