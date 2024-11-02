// import {util} from '@flydiy/sandbox';
//
// import {RelationBase_6_0, RelationShip_6_0, TableRelation_6_0} from "./entity/6.0/model-6.0";
// import {Model_7_0, ModelColumn_7_0, ModelIndex_7_0} from "./entity/7.0/model-7.0";
// import {MainIteratorItemHandler} from "../handler.interface";
// import {ModelRelationOption} from "./03-init-modelRelation-iterator.ftpl";
//
// export function register() {
//     return new InitModelRelationIteratorItem();
// }
//
// export class InitModelRelationIteratorItem extends MainIteratorItemHandler<Model_7_0, any, ModelRelationOption> {
//
//     async action(model: Model_7_0, ext: any, options: ModelRelationOption) {
//
//         const models: Model_7_0[] = options.models;
//         const modelColumns: ModelColumn_7_0[] = options.modelColumns;
//         const modelIndexs: ModelIndex_7_0[] = options.modelIndexs;
//
//         const tableRelation = new TableRelation_6_0();
//
//         const relationBase = new RelationBase_6_0();
//         relationBase.masterClassName = util.capFirst(model?.code);
//         relationBase.classDisplayName = model.displayName + '-主从';
//         relationBase.className = util.capFirst(model?.code) + 'Master';
//         relationBase.id = model.id;
//         tableRelation.base = relationBase;
//
//         // 数据预先筛选---相关模型及字段
//         const allModelColumns = modelColumns.filter(m => m.dataDomainId === 'REF' || m.dataDomainId === 'MASTER_SLAVE');
//         const relatedModelIds: string[] = allModelColumns.map(m => m.modelId);
//         relatedModelIds.push(...allModelColumns.map(m => m.refModelId));
//         const allRelatedModels = models.filter(m => relatedModelIds.includes(m.id));
//
//         const children: RelationShip_6_0[] = [];
//         for (const modelColumn of allModelColumns) {
//             if (modelColumn.dataDomainId === 'REF' || modelColumn.dataDomainId === 'MASTER_SLAVE') {
//                 //引用别人的
//                 if (modelColumn.modelId === model.id) {
//                     const relationShip = new RelationShip_6_0();
//                     const refModelColumn = this.findOneModelColumn(modelColumns, modelColumn.refModelColumnId);
//                     if (modelColumn.refModelId === modelColumn.modelId) {//模型自己引用自己
//                         const relationShip = new RelationShip_6_0();
//                         relationShip.dataDomain = modelColumn.dataDomainId
//                         relationShip.isSelfRef = 0;
//                         relationShip.relationType = 'LIST_TREE';
//                         relationShip.relationName = 'children';
//                         relationShip.masterPropertyName = modelColumn.fieldName;
//                         relationShip.slavePropertyName = refModelColumn.fieldName;
//                         relationShip.slaveClassName = util.capFirst(model?.code);
//                         relationShip.slaveName = util.uncapFirst(relationShip.masterPropertyName) + util.capFirst(relationShip.slaveClassName) + util.capFirst(relationShip.slavePropertyName);
//                         if (modelColumn.refModelColumnId === refModelColumn.id && modelColumn.modelId === refModelColumn.modelId) {
//                             relationShip.isSelfRef = 1;
//                         }
//                         children.push(relationShip);
//                     } else {
//                         relationShip.dataDomain = modelColumn.dataDomainId
//                         relationShip.isSelfRef = 0;
//                         //先判断模型本身字段是否是主键
//                         if (modelColumn.fieldName === 'id') {
//                             relationShip.relationType = 'LIST_REF';
//                         } else {
//                             //在判断关联的模型的字段是否是主键
//                             const refModelColumn = this.findOneModelColumn(modelColumns, modelColumn.refModelColumnId);
//                             if (this.isUniqueKey(refModelColumn, modelIndexs)) {
//                                 relationShip.relationType = 'OBJ';
//                             } else {
//                                 relationShip.relationType = 'REF_REF';
//                             }
//                         }
//                         relationShip.relationName = modelColumn.fieldName;
//                         relationShip.masterPropertyName = modelColumn.fieldName;
//                         relationShip.slavePropertyName = refModelColumn.fieldName;
//                         const relatedModel = this.findOneModel(allRelatedModels, modelColumn.refModelId);
//                         relationShip.slaveClassName = util.capFirst(relatedModel?.code);
//                         relationShip.slaveName = util.uncapFirst(relationShip.masterPropertyName) + util.capFirst(relationShip.slaveClassName) + util.capFirst(relationShip.slavePropertyName);
//                         children.push(relationShip);
//                     }
//                 }
//                 //被别人引用的(又不是自己引用自己的)
//                 else if (modelColumn.refModelId === model.id && modelColumn.refModelId !== modelColumn.modelId) {
//                     const refModelColumn = this.findOneModelColumn(modelColumns, modelColumn.refModelColumnId);
//                     const relationShip = new RelationShip_6_0();
//                     relationShip.dataDomain = modelColumn.dataDomainId
//                     relationShip.isSelfRef = 0;
//                     if (refModelColumn.fieldName === 'id') {
//                         relationShip.relationType = 'LIST_REF';
//                     } else {
//                         relationShip.relationType = 'REF_REF';
//                     }
//
//                     const relatedModel = this.findOneModel(allRelatedModels, modelColumn.modelId);
//                     relationShip.relationName = util.uncapFirst(relatedModel?.code) + util.capFirst(modelColumn.fieldName);
//                     relationShip.masterPropertyName = refModelColumn.fieldName;
//                     relationShip.slavePropertyName = modelColumn.fieldName;
//                     relationShip.slaveClassName = util.capFirst(relatedModel?.code);
//                     relationShip.slaveName = util.uncapFirst(relationShip.masterPropertyName) + util.capFirst(relationShip.slaveClassName) + util.capFirst(relationShip.slavePropertyName);
//                     children.push(relationShip);
//
//                 }
//             }
//
//             // children排序
//             const masterClassName = relationBase.masterClassName;
//             const sortChildren = children.sort((a, b) => {
//                 if (a.slaveClassName === masterClassName && b.slaveClassName !== masterClassName) {
//                     return -1; // a 在 b 前面
//                 }
//                 if (a.slaveClassName !== masterClassName && b.slaveClassName === masterClassName) {
//                     return 1; // b 在 a 前面
//                 }
//                 return 0; // 保持原来的顺序
//             })
//
//             tableRelation.children = sortChildren;
//         }
//
//         return {
//             "tableRelations": tableRelation
//         }
//     }
//
//     /**
//      * 从数组里面遍历检索模型
//      * @param models
//      * @param modelId
//      */
//     private findOneModel(models: Model_7_0[], modelId: string): Model_7_0 {
//         for (const model of models) {
//             if (model.id === modelId) {
//                 return model;
//             }
//         }
//         return null;
//     }
//
//     /**
//      * 从数组里面遍历检索模型字段
//      * @param modelColumns
//      * @param modelColumnId
//      */
//     private findOneModelColumn(modelColumns: ModelColumn_7_0[], modelColumnId: string): ModelColumn_7_0 {
//         for (const modelColumn of modelColumns) {
//             if (modelColumn.id === modelColumnId) {
//                 return modelColumn;
//             }
//         }
//         return null;
//     }
//
//     /**
//      * 判断是否唯一索引
//      * @param modelColumn
//      * @param modelIndexs
//      */
//     private isUniqueKey(modelColumn: ModelColumn_7_0, modelIndexs: ModelIndex_7_0[]): boolean {
//         if (modelColumn.fieldName === 'id') {
//             return true;
//         }
//         for (const modelIndex of modelIndexs) {
//             if (modelColumn.modelId === modelIndex.modelId && modelIndex.indexType === 'unique' && modelIndex.columnName === modelColumn.name) {
//                 return true;
//             }
//         }
//         return false;
//     }
//
// }
