import {Iterator, IteratorItem, MainIteratorHandler} from "../../handler.interface";
import {ColumnConfig_6_0, FieldSys_6_0, TableRelation_6_0} from "../../hook/entity/6.0/model-6.0";
import {FN} from "../../function/util/fn.util";
import {ModelColumn_7_0} from "../../hook/entity/7.0/model-7.0";

export function register() {
    return new TableRelationsIteratorFtpl();
}

export class TableRelationsIteratorFtpl extends MainIteratorHandler<TableRelation_6_0, TableRelationExt, TableRelationOption> {
    in: {
        projectInfo: any,
        tableRelations: any,
        baseDependence: any,
        tables: any,
        projectCode: string,
        basePackage: string,
        fieldSysList: any,
        modelColumns: ModelColumn_7_0[],
    }
    fn: {
        getPrimaryKey: any
        getPrimaryKeyGenerationType: any
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            tableRelations: MD.tableRelations,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
            fieldSysList: MD.fieldSysList,
            modelColumns: MD.modelColumns as ModelColumn_7_0[],
        }

        this.fn = {
            getPrimaryKey: (className: any) => FN.getPrimaryKey(this.in.tables, className),
            getPrimaryKeyGenerationType: (className: any) => FN.getPrimaryKeyGenerationType(this.in.tables, className)
        }

    }

    prepare(): Iterator<TableRelation_6_0, TableRelationExt, TableRelationOption> {

        const projectInfo = this.in.projectInfo;
        const tableRelations = this.in.tableRelations;
        const tables = this.in.tables;
        const baseDependence = this.in.baseDependence;

        const fieldSysList: FieldSys_6_0[] = this.in.fieldSysList;


        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
        // 主从表模型类名前缀
        const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;

        // 主键id数据类型
        let idType = null;
        // 添加前缀后的类名
        let className = null;
        // 主表对应类名
        let masterClassName = null;
        // 未添加前缀的类名
        let tableRelationClassName = null;
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;

        // XML模版文件基础路径
        const autoXmlBasePath = `${this.in.projectCode}-auto/src/main/resources/mapper/auto`;
        const options: TableRelationOption = {
            fieldSysList: fieldSysList,
            projectInfo: projectInfo,
            tableClassNamePrefix: tableClassNamePrefix,
            tableRelationClassNamePrefix: tableRelationClassNamePrefix,
            autoSourceBasePath: autoSourceBasePath,
            autoEjsBasePath: autoEjsBasePath,
            baseDependence: baseDependence,
            autoXmlBasePath: autoXmlBasePath,
            autoSourceApiBasePath: autoSourceApiBasePath,
            autoEjsApiBasePath: autoEjsApiBasePath,
        }

        const itemList = tableRelations.map((tableRelation) => {
            let associationModelIds: string[] = []
            associationModelIds.push(tableRelation.base.id);
            for (const modelColumn of this.in.modelColumns) {
                if (modelColumn.refModelId === tableRelation.base.id) {
                    associationModelIds.push(modelColumn.modelId)
                } else if (modelColumn.modelId === tableRelation.base.id && modelColumn.refModelId) {
                    associationModelIds.push(modelColumn.refModelId)
                }
            }

            // 这里还要再遍历一次，找到从表关联的模型
            for (const modelColumn of this.in.modelColumns) {
                for (const modelId of associationModelIds) {
                    if (modelColumn.modelId === modelId && modelColumn.refModelId) {
                        if (!associationModelIds.includes(modelColumn.refModelId)) {
                            associationModelIds.push(modelColumn.refModelId)
                        }
                    }
                }
            }

            const associationModels = tables.filter(table => associationModelIds.includes(table.table.id))
            const ext: TableRelationExt = {
                masterPrimaryKeyField: this.fn.getPrimaryKey(tableRelation.base.masterClassName),
                masterPrimaryKeyGenerationType: this.fn.getPrimaryKeyGenerationType(tableRelation.base.masterClassName),
                table: tables.find(table => table.table.id == tableRelation.base.id),
                associationModels: associationModels,
            }

            return new IteratorItem(tableRelation, ext);
        });
        return new Iterator(itemList, options)
    }

}

export class TableRelationOption {
    fieldSysList: any;
    projectInfo: any;
    tableClassNamePrefix: any;
    tableRelationClassNamePrefix: any;
    autoSourceBasePath: string;
    autoEjsBasePath: string;
    baseDependence: string;
    autoXmlBasePath: string;
    autoSourceApiBasePath: string;
    autoEjsApiBasePath: string;

}

export class TableRelationExt {
    masterPrimaryKeyField: any;
    masterPrimaryKeyGenerationType: any;
    table: any;
    associationModels: any;
}
