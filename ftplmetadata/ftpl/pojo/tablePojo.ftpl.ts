import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    for (let entityMetadata of tables) {
        let className = entityMetadata.table.className;
        // 获取主键类型
        let field = _fn.getPrimaryKey(className);
        let idType = field.propertyType;
        // po
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/${className}PO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/Table_EntityPO.ftpl.ejs`),
                {
                    entityMetadata: entityMetadata,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    className: className,
                    idType: idType,
                    util: util,
                    fn: _fn
                }));

    }

}

