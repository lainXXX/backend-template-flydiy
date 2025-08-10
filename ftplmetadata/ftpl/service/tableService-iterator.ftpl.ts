import {Iterator, IteratorItem, MainIteratorHandler} from "../../handler.interface";
import {LogicInfo_7_0} from "../../hook/entity/7.0/logic-7.0";
import {FN} from "../../function/util/fn.util";
import {Model_8_0, Model_Field_V2} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new TableServiceIteratorFtpl();
}

export class TableServiceIteratorFtpl extends MainIteratorHandler<Model_8_0, TableServiceExt, TableServiceOption> {


    in: {
        projectInfo: any,
        baseDependence: any,
        tables: Model_8_0[],
        logicInfos: Array<LogicInfo_7_0>,
        projectCode: string,
        basePackage: string,
        modelColumns: Model_Field_V2[],
        optionList: any,
        modelRules: any,
    }

    fn: {
        getPrimaryKey: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables as Model_8_0[],
            logicInfos: MD.logicInfos as Array<LogicInfo_7_0>,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
            modelColumns: MD.modelFieldList as Model_Field_V2[],
            optionList: MD.optionList,
            modelRules: MD.submitRuleList,
        }

        this.fn = {
            getPrimaryKey: (className: any) => FN.getPrimaryKey_V8(this.in.tables, className),
        }

    }

    prepare(): Iterator<Model_8_0, TableServiceExt, TableServiceOption> {
        const projectInfo = this.in.projectInfo;
        const tables: Model_8_0[] = this.in.tables;
        const baseDependence = this.in.baseDependence;
        const optionList = this.in.optionList;
        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
        const logicClassNamePrefix = projectInfo.logicClassNamePrefix;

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
        // 代码源文件的基础路径service包
        const autoSourceServiceBasePath = `${this.in.projectCode}-auto-service/src/main/java/${this.in.basePackage}/auto`
        // 代码源文件的基础路径controller包
        const autoSourceControllerBasePath = `${this.in.projectCode}-auto-controller/src/main/java/${this.in.basePackage}/auto`
        // Ejs模版文件基础路径controller包
        const autoEjsControllerBasePath = '{projectCode}-auto-controller/src/main/java/{basePackage}/auto';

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
            autoSourceServiceBasePath: autoSourceServiceBasePath,
            autoSourceControllerBasePath: autoSourceControllerBasePath,
            autoEjsControllerBasePath: autoEjsControllerBasePath,
            optionList: optionList,
            modelRules: this.in.modelRules,
        }

        const itemList = tables.map((table) => {
            let associationModelIds: string[] = []
            associationModelIds.push(table.id);
            for (const modelColumn of this.in.modelColumns) {
                if (modelColumn.modelFieldConfig
                    && modelColumn.modelFieldConfig.translate
                    && modelColumn.modelFieldConfig.translate.modelColumn
                    && modelColumn.modelFieldConfig.translate.refModel
                    && modelColumn.modelFieldConfig.translate.refColumn
                    && modelColumn.modelFieldConfig.translate.refColumnShow) {
                    associationModelIds.push(modelColumn.modelFieldConfig.translate.refModel)
                }
                if (modelColumn.refModelCode === table.code) {
                    associationModelIds.push(modelColumn.modelId)
                } else if (modelColumn.modelId === table.id && modelColumn.refModelCode) {
                    associationModelIds.push(modelColumn.modelId)
                }
            }
            const associationModels = tables;

            const hasTreeListMapping = {}
            this.in.logicInfos.forEach((api)=>{
                if (api.apiType === 'TREE_LIST') {
                    //是否有创建树形逻辑接口
                    hasTreeListMapping[api.referenceId] = true
                }
            })

            const ext: TableServiceExt = {
                hasTreeList: !!hasTreeListMapping[table.id],
                primaryKey: this.fn.getPrimaryKey(table.code),
                checkTableExistsEnum: FN.checkTableExistsEnum_V8(table),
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
    autoSourceServiceBasePath: string;
    autoSourceControllerBasePath: string;
    autoEjsControllerBasePath: string;
    optionList: any;
    modelRules: any;
}
