import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';
import {queryProject} from "./db-query/query-project";
import {queryModel} from "./db-query/query-model";
import {queryLogic} from "./db-query/query-logic";
import {querySql} from "./db-query/query-sql";
import {Model_7_0, ModelColumn_7_0, ModelIndex_7_0} from "./entity/7.0/model-7.0";

export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

    const models: Model_7_0[] = MD.models;
    const modelColumns: ModelColumn_7_0[] = MD.modelColumns;
    const modelIndexs: ModelIndex_7_0[] = MD.modelIndexs ? MD.modelIndexs : [];

    const tableRelations: TableRelation_6_0[] = [];
    // console.log('-----modelRelation models length: ' + models.length);
    for (const model of models) {
        const tableRelation = new TableRelation_6_0();

        const relationBase = new RelationBase_6_0();
        relationBase.masterClassName = util.capFirst(model?.code);
        relationBase.classDisplayName = model.displayName + '-主从';
        relationBase.className = util.capFirst(model?.code) + 'Master';
        tableRelation.base = relationBase;
        // console.log(`=======modelRelation relationBase name:  ${relationBase.className}；id: ${model.id}=========`);

        const children: RelationShip_6_0[] = [];
        for (const modelColumn of modelColumns) {
            if (modelColumn.dataDomainId === 'REF' || modelColumn.dataDomainId === 'MASTER_SLAVE') {
                //引用别人的
                if (modelColumn.modelId === model.id) {
                    const relationShip = new RelationShip_6_0();
                    const refModelColumn = findOneModelColumn(modelColumns, modelColumn.refModelColumnId);
                    if (modelColumn.refModelId === modelColumn.modelId) {//模型自己引用自己
                        const relationShip = new RelationShip_6_0();
                        relationShip.isSelfRef = 0;
                        relationShip.relationType = 'LIST_TREE';
                        relationShip.relationName = 'children';
                        relationShip.masterPropertyName = modelColumn.fieldName;
                        relationShip.slavePropertyName = refModelColumn.fieldName;
                        relationShip.slaveClassName = util.capFirst(model?.code);
                        relationShip.slaveName = util.uncapFirst(relationShip.masterPropertyName) + util.capFirst(relationShip.slaveClassName) + util.capFirst(relationShip.slavePropertyName);
                        if (modelColumn.refModelColumnId === refModelColumn.id && modelColumn.modelId === refModelColumn.modelId) {
                            relationShip.isSelfRef = 1;
                        }
                        children.push(relationShip);
                    } else {
                        relationShip.isSelfRef = 0;
                        //先判断模型本身字段是否是主键
                        if (modelColumn.fieldName === 'id') {
                            relationShip.relationType = 'LIST_REF';
                        } else {
                            //在判断关联的模型的字段是否是主键
                            if (refModelColumn.fieldName === 'id') {
                                relationShip.relationType = 'OBJ';
                            } else {
                                relationShip.relationType = 'REF_REF';
                            }
                        }
                        relationShip.relationName = modelColumn.fieldName;
                        relationShip.masterPropertyName = modelColumn.fieldName;
                        relationShip.slavePropertyName = refModelColumn.fieldName;
                        const relatedModel = findOneModel(models, modelColumn.refModelId);
                        relationShip.slaveClassName = util.capFirst(relatedModel?.code);
                        relationShip.slaveName = util.uncapFirst(relationShip.masterPropertyName) + util.capFirst(relationShip.slaveClassName) + util.capFirst(relationShip.slavePropertyName);
                        children.push(relationShip);
                    }

                    // console.log(`-----modelRelation【${relationShip.relationType}】引用别人的:  对象【${relationShip.slaveClassName}--${modelColumn.modelId}】下字段：${relationShip.slavePropertyName}`);
                }
                //被别人引用的(又不是自己引用自己的)
                else if (modelColumn.refModelId === model.id && modelColumn.refModelId !== modelColumn.modelId) {
                    const refModelColumn = findOneModelColumn(modelColumns, modelColumn.refModelColumnId);
                    const relationShip = new RelationShip_6_0();
                    relationShip.isSelfRef = 0;
                    if (refModelColumn.fieldName === 'id') {
                        relationShip.relationType = 'LIST_REF';
                    } else {
                        relationShip.relationType = 'REF_REF';
                    }

                    const relatedModel = findOneModel(models, modelColumn.modelId);
                    relationShip.relationName = util.uncapFirst(relatedModel?.code) + util.capFirst(modelColumn.fieldName);
                    relationShip.masterPropertyName = refModelColumn.fieldName;
                    relationShip.slavePropertyName = modelColumn.fieldName;
                    relationShip.slaveClassName = util.capFirst(relatedModel?.code);
                    relationShip.slaveName = util.uncapFirst(relationShip.masterPropertyName) + util.capFirst(relationShip.slaveClassName) + util.capFirst(relationShip.slavePropertyName);
                    children.push(relationShip);

                    // console.log(`-----modelRelation【${relationShip.relationType}】被别人引用的:  对象【${relationShip.slaveClassName}--${modelColumn.modelId} 】下字段：${relationShip.slavePropertyName}`);
                }
                tableRelation.children = children;
                if (!tableRelations.includes(tableRelation)) {
                    tableRelations.push(tableRelation);
                }
            }
        }
    }
    MD.setValue('tableRelations', tableRelations);
}

/**
 * 从数组里面遍历检索模型
 * @param models
 * @param modelId
 */
function findOneModel(models: Model_7_0[], modelId: string): Model_7_0 {
    for (const model of models) {
        if (model.id === modelId) {
            return model;
        }
    }
    return null;
}

/**
 * 从数组里面遍历检索模型字段
 * @param modelColumns
 * @param modelColumnId
 */
function findOneModelColumn(modelColumns: ModelColumn_7_0[], modelColumnId: string): ModelColumn_7_0 {
    for (const modelColumn of modelColumns) {
        if (modelColumn.id === modelColumnId) {
            return modelColumn;
        }
    }
    return null;
}

/**
 * 判断是否唯一索引
 * @param modelColumn
 * @param modelIndexs
 */
function isUniqueKey(modelColumn: ModelColumn_7_0, modelIndexs: ModelIndex_7_0[]): boolean {
    if (modelColumn.fieldName === 'id') {
        return true;
    }
    for (const modelIndex of modelIndexs) {
        if (modelColumn.modelId === modelIndex.modelId && modelIndex.indexType === 'unique' && modelIndex.columnName === modelColumn.name) {
            return true;
        }
    }
    return false;
}

export type RelationType = 'LIST_TREE' | 'LIST_REF' | 'REF_REF' | 'OBJ';

export class TableRelation_6_0 {
    base: RelationBase_6_0;
    children: RelationShip_6_0[];
}

export class RelationBase_6_0 {
    classDisplayName: string;//主从表class显示名称
    className: string;//类名
    masterClassName: string;//主表类名
}

export class RelationShip_6_0 {
    relationType: RelationType;//关系类型
    relationName: string;//class对应字段名称
    masterPropertyName: string; //主表属性名
    slaveClassName: string;//从表类名
    slavePropertyName: string;//从表属性名
    slaveName: string;//命名规则：主表属性名+子表类名+子表属性名
    isSelfRef: number;//是否是自我引用,0否，1是
}

export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}
