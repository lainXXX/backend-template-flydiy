import {TableInfo_6_0} from "../../hook/entity/6.0/model-6.0";
import {Iterator, IteratorItem, MainIteratorHandler} from "../../handler.interface";
import {LogicInfo_7_0} from "../../hook/entity/7.0/logic-7.0";
import {FN} from "../../function/util/fn.util";
import {ModelColumn_7_0} from "../../hook/entity/7.0/model-7.0";

export function register() {
    return new TableServiceIteratorFtpl();
}

export class TableServiceIteratorFtpl extends MainIteratorHandler<TableInfo_6_0, TableServiceExt, TableServiceOption> {


    in : {
        projectInfo: any,
        baseDependence: any,
        tables: TableInfo_6_0[],
        logicInfos:  Array<LogicInfo_7_0>,
        projectCode : string,
        basePackage : string,
        modelColumns: ModelColumn_7_0[],
    }

    fn:{
        getPrimaryKey:any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables as TableInfo_6_0[],
            logicInfos: MD.logicInfos as Array<LogicInfo_7_0>,
            projectCode : MD.projectCode,
            basePackage : MD.basePackage,
            modelColumns : MD.modelColumns as ModelColumn_7_0[],
        }

        this.fn = {
            getPrimaryKey:(className: any) => FN.getPrimaryKey(this.in.tables,className),
        }

    }

    prepare(): Iterator<TableInfo_6_0, TableServiceExt, TableServiceOption> {
        const projectInfo = this.in.projectInfo;
        const tables: TableInfo_6_0[] = this.in.tables;
        const baseDependence = this.in.baseDependence;
        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
        const logicClassNamePrefix = projectInfo.logicClassNamePrefix;

        // 主键id数据类型
        let idType = null;
        // 类名
        let className = null;
        let poClassName = null;
        let treeClassName = null;
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // XML模版文件基础路径
        const autoXmlBasePath = `${this.in.projectCode}-auto/src/main/resources/mapper/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';


        const options: TableServiceOption = {
            tableClassNamePrefix: tableClassNamePrefix,
            logicClassNamePrefix: logicClassNamePrefix,
            projectInfo: projectInfo,
            autoSourceBasePath: autoSourceBasePath,
            autoEjsBasePath: autoEjsBasePath,
            baseDependence: baseDependence,
            autoXmlBasePath: autoXmlBasePath,
            autoSourceApiBasePath: autoSourceApiBasePath,
            autoEjsApiBasePath: autoEjsApiBasePath,
        }


        const hasTreeListMapping = {}
        this.in.logicInfos.forEach((api)=>{
            if (api.apiType === 'TREE_LIST') {
                //是否有创建树形逻辑接口
                hasTreeListMapping[api.referenceId] = true
            }
        })


        const itemList = tables.map((table) => {
            let associationModelIds : string[] =[]
            associationModelIds.push(table.table.id);
            for (const modelColumn of this.in.modelColumns) {
                if (modelColumn.columnConfig
                    && modelColumn.columnConfig.translate
                    && modelColumn.columnConfig.translate.modelColumn
                    && modelColumn.columnConfig.translate.refModel
                    && modelColumn.columnConfig.translate.refColumn
                    && modelColumn.columnConfig.translate.refColumnShow) {
                    associationModelIds.push(modelColumn.columnConfig.translate.refModel)
                }
                if (modelColumn.refModelId === table.table.id) {
                    associationModelIds.push(modelColumn.modelId)
                } else if (modelColumn.modelId === table.table.id && modelColumn.refModelId) {
                    associationModelIds.push(modelColumn.refModelId)
                }
            }
            const associationModels = tables.filter(table => associationModelIds.includes(table.table.id))

            const ext:TableServiceExt = {
                hasTreeList: !!hasTreeListMapping[table.table.id],
                primaryKey : this.fn.getPrimaryKey(table.table.className),
                checkTableExistsEnum: FN.checkTableExistsEnum(table),
                associationModels: associationModels,
            }

            return new IteratorItem(table, ext);

        });

        return new Iterator(itemList, options);
    }

}

export class TableServiceExt {
    hasTreeList: boolean //是否有创建树形逻辑接口
    primaryKey: any
    checkTableExistsEnum: boolean
    associationModels: any
}


export class TableServiceOption {
    tableClassNamePrefix: string;
    logicClassNamePrefix: string;
    projectInfo: any;
    autoSourceBasePath: string;
    autoEjsBasePath: string;
    baseDependence: string;
    autoXmlBasePath: string;
    autoSourceApiBasePath: string;
    autoEjsApiBasePath: string;
}
