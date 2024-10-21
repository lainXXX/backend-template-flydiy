import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";
import {Field_6_0} from "../../hook/entity/6.0/model-6.0";
import {Model_Field_8_0,Model_Index_8_0} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new TablePojoFtpl();
}

export class TablePojoFtpl extends MainHandler {

    in: {
        projectInfo: any,
        baseDependence: any,
        tables: any,
        projectCode: any,
        basePackage: any,
    }

    fn: {
        getPrimaryKey: any,
        getColumn: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

        this.fn = {
            getPrimaryKey: (code: any) => FN.getPrimaryKey_V8(this.in.tables, code),
            getColumn: (field: Model_Field_8_0) => FN.getColumn(MD.projectInfo, field),
        }

    }

    async action() {
        const projectInfo = this.in.projectInfo;
        const tables = this.in.tables;
        const baseDependence = this.in.baseDependence;

        let basePackage = projectInfo.basePackage + ".auto.pojo.po";

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;

        // 枚举类基础路径
        const enumPackage = projectInfo.basePackage + ".auto.enums";
        const autoApiEjsBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        const autoApiSourceBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;

        for (let entityMetadata of tables) {
            // 获取表名
            let className = entityMetadata.code;
            // 获取主键
            let field = this.fn.getPrimaryKey(className);
            // 获取主键类型
            let idType = field.codeFieldType;
            // pojo需要导入的包
            let pojoImports: string[] = [];
            pojoImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
            pojoImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
            pojoImports.push(`import ${projectInfo.basePackage}.auto.extend.mybatis.typehandler.JacksonTypeHandler;`);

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
                        fn: this.fn
                    }));

            // Enum
            for (const field of entityMetadata.modelFields) {
                if (field.fieldType == "ENUM_SINGLE_CHOICE" || field.fieldType == "ENUM_MULTI_CHOICE") {
                    let enumClassName = className + util.capFirst(field.fieldName) + 'Enum';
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
}
