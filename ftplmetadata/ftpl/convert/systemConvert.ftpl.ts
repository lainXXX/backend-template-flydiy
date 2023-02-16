import{fs, path, MD, env, ejs, util,_fn} from '@flydiy/sandbox';

export async function main(){
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const tables = MD.tables;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;


   /* if(apis != null && apis.length > 0){
        for (const api of apis) {
            const className = util.capFirst(api.className);
            const apiDefinitions = api.apiDefinitions;
            const moduleType = api.moduleType

            if(api.moduleType == 'ENTITY'){
                // convert
                await fs.writeFile(`${autoSourceBasePath}/convert/${className}Convert.java`,await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/convert/Mybatis_EntityConvert.ftpl.ejs`),
                    {fn: _fn, api: api, apiDefinitions: apiDefinitions, projectInfo: projectInfo, tables: tables, className:className, baseDependence: baseDependence, util: util }));
            }

            // dtoConvert
            if(api.moduleType == 'DTO'){
                if(apiDefinitions != null && apiDefinitions.length > 0){
                    await fs.writeFile(`${autoSourceBasePath}/convert/${className}Convert.java`,await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/convert/DtoEntityConvert.ftpl.ejs`),
                        {fn: _fn, api: api, apiDefinitions: apiDefinitions, projectInfo: projectInfo, className:className, baseDependence: baseDependence, util: util }));
                }
            }

        }
    }*/

    await fs.writeFile(`${autoSourceBasePath}/convert/system/AppOperateLogConvert.java`,await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AppOperateLogConvert.ftpl.ejs`),
        {fn: _fn, projectInfo: projectInfo, baseDependence: baseDependence, util: util }));

}
