// import {Iterator, IteratorItem, MainIteratorHandler} from "../../handler.interface";
// import {FN} from "../../function/util/fn.util";
// import {Model_8_0, Model_Field_V2} from "../../hook/entity/8.0/model-8.0";
//
// export function register() {
//     return new TableRelationsIteratorFtpl();
// }
//
// export class TableRelationsIteratorFtpl extends MainIteratorHandler<Model_8_0, TableRelationExt, TableRelationOption> {
//     in: {
//         projectInfo: any,
//         baseDependence: any,
//         tables: Model_8_0[],
//         projectCode: string,
//         basePackage: string,
//         modelColumns: Model_Field_V2[],
//     }
//     fn: {
//         getPrimaryKey: any
//         getPrimaryKeyGenerationType: any
//     }
//
//     init(MD: any) {
//         this.in = {
//             projectInfo: MD.projectInfo,
//             baseDependence: MD.projectInfo.baseDependence,
//             tables: MD.tables as Model_8_0[],
//             projectCode: MD.projectCode,
//             basePackage: MD.basePackage,
//             modelColumns: MD.modelColumns as Model_Field_V2[],
//         }
//
//         this.fn = {
//             getPrimaryKey: (className: any) => FN.getPrimaryKey_V8(this.in.tables, className),
//             getPrimaryKeyGenerationType: (className: any) => FN.getPrimaryKeyGenerationType_V8(this.in.tables, className)
//         }
//
//     }
//
//     prepare(): Iterator<Model_8_0, TableRelationExt, TableRelationOption> {
//
//         const projectInfo = this.in.projectInfo;
//
//         if (projectInfo.modelVersionType != "NEW") {
//             return;
//         }
//
//         const tables = this.in.tables;
//         const baseDependence = this.in.baseDependence;
//
//         // 数据表模型类名前缀
//         const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
//         // 主从表模型类名前缀
//         const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;
//
//         // Ejs模版文件基础路径
//         const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
//         // Ejs模版文件基础路径api包
//         const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
//         // 代码源文件的基础路径
//         const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
//         // 代码源文件的基础路径api包
//         const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
//
//         // XML模版文件基础路径
//         const autoXmlBasePath = `${this.in.projectCode}-auto/src/main/resources/mapper/auto`;
//         const options: TableRelationOption = {
//             projectInfo: projectInfo,
//             tableClassNamePrefix: tableClassNamePrefix,
//             tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//             autoSourceBasePath: autoSourceBasePath,
//             autoEjsBasePath: autoEjsBasePath,
//             baseDependence: baseDependence,
//             autoXmlBasePath: autoXmlBasePath,
//             autoSourceApiBasePath: autoSourceApiBasePath,
//             autoEjsApiBasePath: autoEjsApiBasePath,
//         }
//
//         const itemList = tables.map((table) => {
//             let associationModelIds: string[] = []
//             associationModelIds.push(table.id);
//             for (const modelColumn of this.in.modelColumns) {
//                 if (modelColumn.refModelCode === table.code) {
//                     associationModelIds.push(modelColumn.modelId)
//                 } else if (modelColumn.modelId === table.id && modelColumn.refModelCode) {
//                     associationModelIds.push(modelColumn.modelId)
//                 }
//             }
//
//             // 这里还要再遍历一次，找到从表关联的模型
//             for (const modelColumn of this.in.modelColumns) {
//                 for (const modelId of associationModelIds) {
//                     if (modelColumn.modelId === modelId && modelColumn.refModelCode) {
//                         if (!associationModelIds.includes(modelColumn.modelId)) {
//                             associationModelIds.push(modelColumn.modelId)
//                         }
//                     }
//                 }
//             }
//
//             const associationModels = tables.filter(table => associationModelIds.includes(table.id))
//             const ext: TableRelationExt = {
//                 masterPrimaryKeyField: this.fn.getPrimaryKey(table.code),
//                 masterPrimaryKeyGenerationType: this.fn.getPrimaryKeyGenerationType(table.code),
//                 table: tables.find(item => item.id == table.id),
//                 associationModels: associationModels,
//             }
//
//             return new IteratorItem(table, ext);
//         });
//         return new Iterator(itemList, options)
//     }
//
// }
//
// export class TableRelationOption {
//     projectInfo: any;
//     tableClassNamePrefix: any;
//     tableRelationClassNamePrefix: any;
//     autoSourceBasePath: string;
//     autoEjsBasePath: string;
//     baseDependence: string;
//     autoXmlBasePath: string;
//     autoSourceApiBasePath: string;
//     autoEjsApiBasePath: string;
//
// }
//
// export class TableRelationExt {
//     masterPrimaryKeyField: any;
//     masterPrimaryKeyGenerationType: any;
//     table: any;
//     associationModels: any;
// }
