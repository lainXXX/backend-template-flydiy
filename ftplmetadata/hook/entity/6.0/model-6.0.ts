import {ColumnConfigEnum_7_0, LogicActionNode_7_0, LogicSqlNode_7_0} from "../7.0/model-7.0";

export class TableInfo_6_0 {
    table: Table_6_0;
    fields: Field_6_0[];
    apiDefinitions: ApiDefinition_6_0[]
}

export class Table_6_0 {
    id: String;
    className: string;
    tableDisplayName: string;
    logicEnable: boolean;
    optimisticLock: boolean;
    tableName: string;
    indexJson: IndexJson_6_0[];
    index: Index_6_0[];
    workTenantId: string;//工作流租户ID
    workName: string;//工作流名称
    workKey: string;//工作流key
    extendJson: ExtendJson_6_0; // 拓展注解对象
    fuzzyMatchConfig: string[]; // 模糊匹配相关字段配置
}

export class IndexJson_6_0 {
    indexName: string; // 组合索引名
    columns: string[]; // 组合索引字段
}

export class Index_6_0 {
    indexName: string; // 组合索引名
    columnName: string; // 组合索引字段
    indexType: string;//索引类型

}

export class Field_6_0 {
    id: string;//模型字段ID
    dataDomainId: string;//数据域ID
    sequenceRule: string;  //序列号规则
    sequenceRuleStatus: string; //序列号规则状态
    orderNo: number;  //排序序号
    columnDisplayName: string; //属性名称
    notNull: boolean; //是否允许为空
    primaryKeyGenerationType: string; //主键策略
    dataPrecision: number; //精度
    columnType: string; // 数据类型
    defaultValue: string // 默认值
    propertyName: string; //数据类型
    propertyType: string; //字段名称
    unique: boolean; //是否唯一
    dataMaxLength: number; //数据长度
    logic: boolean; //是否逻辑删除
    optimisticLock: boolean; //是否乐观锁
    columnName: string; //数据字段名
    primaryKey: boolean;//主键
    logicDelval: number;//
    extendJson: ExtendJson_6_0; // 拓展注解对象
    searchType: string; // 查询规则
    orderType: string; // 排序规则
    enableTreeList: string; // 是否有树形查询接口
    bizType: string; // 业务类型
    columnConfig: ColumnConfig_6_0; // 字段配置
}

export class ExtendJson_6_0 {
    fill: string; //自动填充注解
    annotation: ExtendJsonAnnotation_6_0; // 自定义注解
}

export class ColumnConfig_6_0 {
    translate: ColumnConfigTranslate_6_0; // 自定义注解
    enum: ColumnConfigEnum_6_0; // 枚举字段
}

export class ExtendJsonAnnotation_6_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ColumnConfigTranslate_6_0 {
    modelColumn: string; // 字段类型关联当前模型字段ID
    refModel: string; // 字段类型关联模型ID
    refColumn: string; // 字段类型关联模型字段ID
    refColumnShow: string; // 字段类型关联模型需要显示的字段ID
}

export class ColumnConfigEnum_6_0 {
    code: string; // 枚举编码
    name: string; // 枚举名称
    desc: string; // 枚举描述
    values: ColumnConfigEnumValue_6_0[];
}

export class ColumnConfigEnumValue_6_0 {
    value: string; // 枚举值
    desc: string; // 枚举值描述
}

export class ApiDefinition_6_0 {
    exposeApi: boolean;//是否暴露Controller true/false
    base: ApiDefinitionBase_6_0;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    actionNodes: LogicActionNode_7_0[];
    sqlNodes: LogicSqlNode_7_0[];
    apiOrders: ApiOrder_6_0[]; // v7.0舍弃
}

export class SqlDetail_6_0 {
    sqlType: string;//sql语法,MYBATIS:mybatis语法 , SQL:sql语法
    sqlStatemen: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
}

export class ApiOrder_6_0 {
    orderRule: string;//排序规则 ASC DESC
    orderIndex: string;//排序索引
    propertyName: string;//属性名
    relatedPropertyName: string;//DTO主表PO属性名
}
/**
 * 参数基类
 */
export class ApiParamBase<T> {
    id!: string;// Id
    parentId: string;

    name!: string;// 名称
    propertyType: string;//java类型
    propertyName: string;//属性名
    propertyDisplayName: string;//入参显示名
    relatedPropertyName: string;//DTO主表PO属性名
    array: boolean;//是否数组true false
    children: ApiParamBase<T>[] = [];
}

export class InputParam_6_0 extends ApiParamBase<InputParam_6_0> {
    requestType: string;//请求类型 BODY QUERY
    requestSubType: string;//请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH

    notNull: boolean;//true false
    buildIn: boolean;//是否内置参数true false
    searchRule: string;//查询规则
    validateRule: string;//验证规则
}

export class OutParam_6_0 extends ApiParamBase<OutParam_6_0> {
    returnRule: string;//返回规则
}

export class ApiDefinitionBase_6_0 {
    methodName: string;//接口编码
    className: string;//类名
    permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
    url: string;//接口地址
    httpType: string;//Http请求方式
    maxPageSize: number;//分页大小（这期不做，设置默认值200）
    maxRemoveSize: number;//最大删除数量（这期不做，设置默认值200）
    enableLog: boolean;//是否启用日志记录（这期不做，设置默认值false）
    recordInput: boolean;//是否记录入参（这期不做）
    recordOutput: boolean;//是否记录出参（这期不做）
    relatedClassName: string;//关联的类名
    methodDisplayName: string;//接口名称
    apiType: string;//API类型
    status: string;//API完成状态 FINISH UNFINISH
    sourceCode: string;
}

export type RelationType = 'LIST_TREE' | 'LIST_REF' | 'REF_REF' | 'OBJ';
export type DataDomain = 'REF' | 'MASTER_SLAVE';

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
    dataDomain: DataDomain;//数据域
    relationName: string;//class对应字段名称
    masterPropertyName: string; //主表属性名
    slaveClassName: string;//从表类名
    slavePropertyName: string;//从表属性名
    slaveName: string;//命名规则：主表属性名+子表类名+子表属性名
    isSelfRef: number;//是否是自我引用,0否，1是
}
