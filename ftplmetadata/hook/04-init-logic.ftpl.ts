import { fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';
import {Model_7_0, ModelColumn_7_0} from "./02-init-model.ftpl";

export async function preHandle(): Promise<void> {

  // 分组
  fs.addFn('groupBy', function (list, fn) {
    const groups = {};
    list.forEach(function (o) {
      const group = JSON.stringify(fn(o));
      groups[group] = groups[group] || [];
      groups[group].push(o);
    });

    //返回数组
    return Object.keys(groups).map(function (group) {
        return groups[group];
    });
  });


  const logicInfos: LogicInfo_7_0[] = MD.logicInfos;
  const logicInputParams: LogicInputParam_7_0[] = MD.logicInputParams;
  const logicOutputParams: LogicOutputParam_7_0[] = MD.logicOutputParams;
  const sqlInfos: SqlInfo_7_0[] = MD.sqlInfos;
  const sqlParams: SqlParam_7_0[] = MD.sqlParams;

  const apis: Api_6_0[] = [];
  //根据类名分类
  const map = new Map();
  for (let logic of logicInfos) {
    if (map.get(logic.className) === '' || map.get(logic.className) === null){
      map.set(logic.className,logic);
    }else {
      const logicArray: LogicInfo_7_0[] = map.get(logic.className);
      logicArray.push(logic);
    }
  }

  for (var key in map) {
    const logicArray: LogicInfo_7_0[] = map.get(key)
    for (let logic of logicArray){
      const api = new Api_6_0();

      //类型先写死
      api.moduleType = 'DTO';
      api.className = logic.className;
      const apiDefinitions: ApiDefinition_6_0[] = [];

      api.apiDefinitions = apiDefinitions;
    }
  }

  MD.setValue('apis', apis);
}

export class LogicInfo_7_0 {
  id: string; //逻辑ID
  type: string;//类型：GROUP、LOGIC
  mainType: string;//主类型：FRONTEND、BACKEND
  subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
  apiType: string;//api类型：SEARCH、FINDONE、CREATE、UPDATE 等
  name: string;//名称
  code: string;//编码
  className: string;//JAVA类名
  status: string;//状态（0：未完成；1：完成）
  isPublic: string;//是否公开
  methodType: string;//方法类型（POST、GET、PUT、DELETE）
  url: string;//接口地址
  referenceId: string;//引用模型Id
}

export class LogicInputParam_7_0 {
  id: string; //逻辑入参ID
  logicId: string;//逻辑Id
  parentId: string;//父Id
  name: string;//名称
  displayName: string;//中文名
  isArray: boolean;//是否数组
  requestType: string;//请求类型(BODY、QUERY、HEADER)
  validateRule: string;//验证规则
  isNotNull: boolean;//是否必填
  entityAttrId: string;//实体属性字段弹窗Id
  isBuildIn: boolean;//是否内置（0:否 1:是）
  defaultValue: string;//固定值
  searchRule: string;//查询规则
  updateRule: string;//更新规则
  dataDomainId: string;//字段类型
}

export class LogicOutputParam_7_0 {
  id: string; //逻辑出参ID
  logicId: string;//逻辑Id
  parentId: string;//父Id
  name: string;//名称
  displayName: string;//中文名
  isArray: boolean;//是否数组
  returnRule: string;//返回值规则
  entityAttrId: string;//实体属性字段弹窗Id
  dataDomainId: string;//字段类型
}

export class SqlInfo_7_0 {
  id: string; //sqlID
  logicId: string;//逻辑Id
  name: string;//sql编码
  sqlType: string;//SQL语法类型（COMMON、ADVANCED）
  sqlStatement: string;//原始的SQL语句
  sqlParseStatement: string;//解析后的sql语句
}

export class SqlParam_7_0 {
  id: string; //sql参数ID
  sqlId: string;//sqlId
  parentId: string;//父Id
  type: string;//参数类型（入参：INPUT；出参：OUTPUT）
  name: string;//名称
  displayName: string;//中文名
  isArray: boolean;//是否数组
  dataDomainId: string;//字段类型
}

export class Api_6_0 {
  moduleType: string; //API类型 ENTITY SQL DTO
  className: string;//Java类名
  logicEnable: boolean;//是否开启逻辑删除
  workTenantId: string;//工作流租户ID
  workName: string;//工作流名称
  workKey: string;//工作流key
  apiDefinitions: ApiDefinition_6_0[];
}

export class ApiDefinition_6_0 {
  exposeApi: string;//是否暴露Controller true/false
  apiOrders: ApiOrder_6_0[];
  inputParams: InputParam_6_0[];
  outParams: OutParam_6_0[];
  base: ApiDefinitionBase_6_0[];
}

export class ApiOrder_6_0 {
  orderRule: string;//排序规则 ASC DESC
  orderIndex: string;//排序索引
  propertyName: string;//属性名
  relatedPropertyName: string;//DTO主表PO属性名
}

export class InputParam_6_0 {
  buildIn: string;//是否内置参数true false
  propertyDisplayName: string;//入参显示名
  searchRule: string;//查询规则
  relatedPropertyName: string;//DTO主表PO属性名
  validateRule: string;//验证规则
  requestType: string;//请求类型 BODY QUERY
  array: string;//是否数组true false
  children: InputParam_6_0[];//子级
  notNull: string;//true false
  propertyName: string;//属性名
  propertyType: string;//java类型
}

export class OutParam_6_0 {
  propertyDisplayName: string;//出参显示名
  relatedPropertyName: string;//DTO主表PO属性名
  array: string;//是否数组true false
  children: OutParam_6_0[];//子级节点
  propertyName: string;//属性名
  propertyType: string;//属性Java数据类型
  returnRule: string;//返回规则
}

export class ApiDefinitionBase_6_0 {
  methodName: string;//接口编码
  className: string;//类名
  permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
  url: string;//接口地址
  httpType: string;//Http请求方式
  maxPageSize: string;//分页大小（这期不做，设置默认值200）
  maxRemoveSize: string;//最大删除数量（这期不做，设置默认值200）
  enableLog: string;//是否启用日志记录（这期不做，设置默认值false）
  recordInput: string;//是否记录入参（这期不做）
  recordOutput: string;//是否记录出参（这期不做）
  relatedClassName: string;//关联的类名
  methodDisplayName: string;//接口名称
  apiType: string;//API类型
  status: string;//API完成状态 FINISH UNFINISH
}

export async function postHandle(): Promise<void> {
  // console.info('postHandle.metadata--->', alias);
}
