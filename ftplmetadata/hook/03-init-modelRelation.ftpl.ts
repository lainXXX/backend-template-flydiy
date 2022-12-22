import { fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';
import {Model_7_0, ModelColumn_7_0, ModelIndex_7_0} from "./02-init-model.ftpl";

export async function preHandle(): Promise<void> {

  const models: Model_7_0[] = MD.models;
  const modelColumns: ModelColumn_7_0[] = MD.models;
  const modelIndexs​: ModelIndex_7_0[] = MD.modelIndexs​;

  const tableRelations: TableRelation_6_0[] = [];
  for (const model of models) {
    const tableRelation = new TableRelation_6_0();

    const relationBase = new RelationBase_6_0();
    relationBase.masterClassName = model.code + 'Master';
    relationBase.classDisplayName = model.display_name + '-主从';
    relationBase.className = model.code;
    tableRelation.base = relationBase;

    const children: RelationShip_6_0[] = [];
    for (const modelColumn of modelColumns) {
        if (modelColumn.data_domain_id === 'REF'){
            //引用别人的
            if(modelColumn.model_id === model.id){
              const refModelColumn = findOneModelColumn(modelColumns,modelColumn.ref_model_column_id);
              if(modelColumn.ref_model_id === modelColumn.model_id){
                const relationShip = new RelationShip_6_0();
                relationShip.relationType = 'LIST_TREE';
                relationShip.relationName = 'children';
                relationShip.masterPropertyName = modelColumn.field_name;
                relationShip.slavePropertyName = refModelColumn.field_name;;
                relationShip.slaveClassName = model.code;
                children.push(relationShip);
              }else {
                const relationShip = new RelationShip_6_0();
                if(isUniqueKey(refModelColumn,modelIndexs​)){
                  relationShip.relationType = 'LIST_REF';
                }else {
                  relationShip.relationType = 'OBJ';
                }
                relationShip.relationName = modelColumn.field_name;
                relationShip.masterPropertyName = modelColumn.field_name;
                relationShip.slavePropertyName = refModelColumn.field_name;
                relationShip.slaveClassName = findOneModel(models,modelColumn.ref_model_id).code;
                children.push(relationShip);
              }
            }
            //被别人引用的(又不是自己引用自己的)
            else if(modelColumn.ref_model_id === model.id && modelColumn.ref_model_id !== modelColumn.model_id){
              const refModelColumn = findOneModelColumn(modelColumns,modelColumn.ref_model_column_id);
              const relationShip = new RelationShip_6_0();
              if(isUniqueKey(refModelColumn,modelIndexs​)){
                relationShip.relationType = 'LIST_REF';
              }else {
                relationShip.relationType = 'REF_REF';
              }
              relationShip.relationName = modelColumn.field_name;
              relationShip.masterPropertyName = refModelColumn.field_name;
              relationShip.slavePropertyName = modelColumn.field_name;
              relationShip.slaveClassName = findOneModel(models,modelColumn.model_id).code;
              children.push(relationShip);
            }
        }
    }
  }
}

/**
 * 从数组里面遍历检索模型
 * @param models
 * @param modelId
 */
function findOneModel(models: Model_7_0[],modelId: string): Model_7_0 {
  for (const model of models) {
    if(model.id === modelId){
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
function findOneModelColumn(modelColumns: ModelColumn_7_0[],modelColumnId: string): ModelColumn_7_0 {
  for (const modelColumn of modelColumns) {
    if(modelColumn.id === modelColumnId){
      return modelColumn;
    }
  }
  return null;
}

/**
 * 判断是否唯一索引
 * @param modelColumn
 * @param modelIndexs​
 */
function isUniqueKey(modelColumn: ModelColumn_7_0,modelIndexs​: ModelIndex_7_0[]): boolean {
  if(modelColumn.field_name === 'id'){
    return true;
  }
  for (const modelIndex of modelIndexs​) {
    if(modelColumn.model_id === modelIndex.model_id && modelIndex.index_type === 'unique' && modelIndex.column_name === modelColumn.name){
      return true;
    }
  }
  return false;
}

export type RelationType = 'LIST_TREE'|'LIST_REF'|'REF_REF'|'OBJ';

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
}

export async function postHandle(): Promise<void> {
  // console.info('postHandle.metadata--->', alias);
}
