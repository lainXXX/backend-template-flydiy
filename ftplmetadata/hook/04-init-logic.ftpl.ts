import { fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {

  const logics: Logics_7_0[] = MD.logicInfos;
  const inputParams: InputParams_7_0[] = MD.logicInputParams;
  const outputParams: OutputParams_7_0[] = MD.logicOutputParams;
  const sqls: Sqls_7_0[] = MD.sqlInfos;
  const sqlParams: SqlParams_7_0[] = MD.sqlParams;
  const modelConfigs: ModelConfigs_7_0[] = MD.modelConfigs;

  const apis: api_6_0[] = [];

  for (const logic of logics) {
    const api = new api_6_0();

  }


}

export class Logics_7_0 {
  id: string; //逻辑主键
  type: string; //类型：GROUP、LOGIC
  main_type: string; //主类型：FRONTEND、BACKEND
  sub_type: string; //子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
  api_type: string; //api类型：SEARCH、FINDONE、CREATE、UPDATE 等
  name: string; //名称
  code: string; //编码
  class_name: string; //JAVA类名
  status: string; //状态（0：未完成；1：完成）
  is_public: string; //是否公开
  method_type: string; //方法类型（Post、Get、Put、Delete）
  url: string;//接口地址
  is_publish: string; //是否发布
  is_backend: string; //是否后端代理
  is_wrapper: string; //是否添加包装类
  page_id: string; //页面id
  reference_id //引用模型Id
}

export class InputParams_7_0 {
  id: string; //入参主键
  logic_id: string; //逻辑Id
  parent_id: string; //父Id
  name: string; //名称
  field_type: string; //字段类型
  property_type: string; //属性类型
  is_array: string; //是否数组
  request_type: string; //请求类型(Body、Query、Header)
  request_subtype: string; //请求子类型
  validate_rule: string; //验证规则
  is_not_null: string; //是否必填
  sort: string; //排序号
  entity_attr_id: string; //实体属性字段弹窗Id
  is_build_in: string; //是否内置（0:否 1:是）
  default_value: string; //固定值
  search_rule: string; //查询规则
  update_rule: string; //更新规则
  data_domain_id: string; //字段类型
}

export class OutputParams_7_0 {
  id: string; //出参主键
  logic_id: string; //逻辑Id
  parent_id: string; //父Id
  name: string; //名称
  field_type: string; //字段类型
  property_type: string; //属性类型
  is_array: string; //是否数组
  return_rule: string; //返回值规则
  mock_rule: string; //mock规则
  sort: string; //排序号
  entity_attr_id: string; //实体属性字段弹窗Id
  data_domain_id: string; //字段类型
}

export class Sqls_7_0 {
  id: string; //主键
  node_id: string; //节点Id
  logic_id: string; //逻辑Id
  sql_type: string; //SQL语法类型（Common、Advanced）
  sql_statement: string; //原始的SQL语句
  sql_parse_statement: string; //解析后的sql语句
}

export class SqlParams_7_0 {
  id: string; //主键
  parent_id: string; //父Id
  sql_id: string; //sql组件Id
  type: string; //参数类型（入参：input；出参：output）
  name: string; //名称
  display_name: string; //中文名
  field_type: string; //字段类型
  property_type: string; //属性类型
  is_array: string; //是否数组
  remark: string; //描述
  sort: string; //排序号
  data_domain_id: string; //字段类型
}

export class ModelConfigs_7_0 {
  enable_workflow: string; //是否绑定流程
  workflow_code: string; //流程编码
  enable_logic_delete: string; //开启逻辑删除
  logic_delete_column: string; //逻辑删除字段
  enable_tenant: string; //开启租户管理
  tenant_column: string; //租户字段
  enable_index_config: string; //开启索引管理
  model_id: string; //模型ID
}

export class api_6_0 {
  moduleType: string;
  workTenantId: string;
  apiDefinitions: apiDefinition_6_0[];
  workKey: string;
  className: string;
  logicEnable: boolean;
  workName: string;
}

export class apiDefinition_6_0 {
  exposeApi: string;
  base: apiDefBase_6_0[];
  inputParams: apiInputParams_6_0[];
  apiOrders: string;
  outParams: apiOutParams_6_0[];
}

export class apiDefBase_6_0 {
  recordOutput: string;
  maxPageSize: string;
  methodName: string;
  className: string;
  permission: string;
  url: string;
  maxRemoveSize: string;
  httpType: string;
  recordInput: boolean;
  enableLog: boolean;
  relatedClassName: string;
  methodDisplayName: string;
  apiType: string;
  status: string;
}

export class apiInputParams_6_0 {
  buildIn: boolean;
  propertyDisplayName: apiDefBase_6_0[];
  searchRule: string;
  relatedPropertyName: string;
  validateRule: string;
  requestType: string;
  array: boolean;
  children: apiInputParams_6_0[];
  notNull: boolean;
  propertyName: string;
  propertyType: string;
}

export class apiOutParams_6_0 {
  propertyDisplayName: string;
  relatedPropertyName: apiDefBase_6_0[];
  array: boolean;
  children: apiOutParams_6_0[];
  propertyName: string;
  propertyType: string;
  returnRule: string;
}

export async function postHandle(): Promise<void> {
  // console.info('postHandle.metadata--->', alias);
}
