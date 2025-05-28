import {Iterator, IteratorItem, MainIteratorHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";
import {Model_8_0, Model_Field_V2} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new TableRelationsIteratorFtpl();
}

export class TableRelationsIteratorFtpl extends MainIteratorHandler<Model_8_0, TableRelationExt, TableRelationOption> {
    in: {
        projectInfo: any,
        baseDependence: any,
        tables: Model_8_0[],
        projectCode: string,
        basePackage: string,
        modelColumns: Model_Field_V2[],
        optionList: any,
    }
    fn: {
        getPrimaryKey_V8: any
        getPrimaryKeyGenerationType: any
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables as Model_8_0[],
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
            modelColumns: MD.modelColumns as Model_Field_V2[],
            optionList: MD.optionList,
        }

        this.fn = {
            getPrimaryKey_V8: (className: any) => FN.getPrimaryKey_V8(this.in.tables, className),
            getPrimaryKeyGenerationType: (className: any) => FN.getPrimaryKeyGenerationType_V8(this.in.tables, className)
        }

    }

    prepare(): Iterator<Model_8_0, TableRelationExt, TableRelationOption> {

        const projectInfo = this.in.projectInfo;

        const tables = this.in.tables;
        const baseDependence = this.in.baseDependence;
        const optionList = this.in.optionList;

        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
        // 主从表模型类名前缀
        const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径controller包
        const autoSourceControllerBasePath = `${this.in.projectCode}-auto-controller/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径service包
        const autoSourceServiceBasePath = `${this.in.projectCode}-auto-service/src/main/java/${this.in.basePackage}/auto`;

        // XML模版文件基础路径
        const autoXmlBasePath = `${this.in.projectCode}-auto/src/main/resources/mapper/auto`;
        const options: TableRelationOption = {
            projectInfo: projectInfo,
            tableClassNamePrefix: tableClassNamePrefix,
            tableRelationClassNamePrefix: tableRelationClassNamePrefix,
            autoSourceBasePath: autoSourceBasePath,
            autoEjsBasePath: autoEjsBasePath,
            baseDependence: baseDependence,
            autoXmlBasePath: autoXmlBasePath,
            autoSourceApiBasePath: autoSourceApiBasePath,
            autoEjsApiBasePath: autoEjsApiBasePath,
            autoSourceControllerBasePath: autoSourceControllerBasePath,
            autoSourceServiceBasePath: autoSourceServiceBasePath,
            optionList: optionList,
        }

        const itemList = tables.map((table) => {
            const ext: TableRelationExt = {
                masterPrimaryKeyField: this.fn.getPrimaryKey_V8(table.code),
                masterPrimaryKeyGenerationType: this.fn.getPrimaryKeyGenerationType(table.code),
                table: tables.find(item => item.id == table.id),
                associationModels: tables,
            }

            return new IteratorItem(table, ext);
        });
        return new Iterator(itemList, options)
    }

}

export class TableRelationOption {
    projectInfo: any;
    tableClassNamePrefix: any;
    tableRelationClassNamePrefix: any;
    autoSourceBasePath: string;
    autoEjsBasePath: string;
    baseDependence: string;
    autoXmlBasePath: string;
    autoSourceApiBasePath: string;
    autoEjsApiBasePath: string;
    autoSourceControllerBasePath: string;
    autoSourceServiceBasePath: string;
    optionList: any;
}

export class TableRelationExt {
    masterPrimaryKeyField: any;
    masterPrimaryKeyGenerationType: any;
    table: any;
    associationModels: any;
}
