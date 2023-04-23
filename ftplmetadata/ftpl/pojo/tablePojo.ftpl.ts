import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    let basePackage = projectInfo.basePackage + ".auto.pojo.po";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // 枚举类基础路径
    const enumPackage = projectInfo.basePackage + ".auto.enums";
    const autoApiEjsBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    const autoApiSourceBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    for (let entityMetadata of tables) {
        let className = entityMetadata.table.className;
        // 获取主键类型
        let field = _fn.getPrimaryKey(className);
        let idType = field.propertyType;
        let pojoImports: string[] = [];
        pojoImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

        // po
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/${className}PO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/Table_EntityPO.ftpl.ejs`),
                {
                    entityMetadata: entityMetadata,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    className: className,
                    pojoImports: pojoImports,
                    idType: idType,
                    util: util,
                    fn: _fn
                }));

        // Enum
        for (const field of entityMetadata.fields) {
            if (field.propertyType == "Enum") {
                let enumClassName = className + util.capFirst(field.propertyName) + 'Enum';
                await fs.writeFile(`${autoApiSourceBasePath}/enums/${enumClassName}.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoApiEjsBasePath}/enums/Table_FieldEnum.ftpl.ejs`),
                        {
                            entityMetadata: entityMetadata,
                            basePackage: enumPackage,
                            baseDependence: baseDependence,
                            className: enumClassName,
                            field: field,
                            util: util,
                            fn: _fn
                        }));
            }
        }
    }

    await fs.writeFile(`${autoSourceBasePath}/pojo/po/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

    basePackage = projectInfo.basePackage + ".auto.pojo";

    await fs.writeFile(`${autoSourceBasePath}/pojo/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

}