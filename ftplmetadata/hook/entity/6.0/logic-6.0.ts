import {
    LogicActionNode_7_0,
    LogicFuncNode_7_0,
    ConnectorAINode_7_0, AINode_7_0
} from "../7.0/logic-7.0";
import {LogicSqlNode_7_0} from "../7.0/sql-7.0";
import {SqlDetail_6_0} from "./sql-6.0";
import {LogicVariableVO} from "../../logic-generator/logic-vo";

/**
 * API分类，用来生成Controller的类名
 */
export class Api_6_0 {
    moduleType: string; //API类型 ENTITY SQL DTO
    className: string;//Java类名
    logicEnable: boolean;//是否开启逻辑删除
    workTenantId: string;//工作流租户ID
    workName: string;//工作流名称
    workKey: string;//工作流key
    apiType: string;//接口类型
    apiDefinitions: ApiDefinition_6_0[];
}

/**
 * API接口方法，用来生成Controller的下的每个方法
 */
export class ApiDefinition_6_0 {
    exposeApi: string; // 是否暴露Controller true/false
    base: ApiDefinitionBase_6_0;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    actionNodes: LogicActionNode_7_0[];
    funcNodes: LogicFuncNode_7_0[];
    sqlNodes: LogicSqlNode_7_0[];
    apiOrders: ApiOrder_6_0[]; // v7.0舍弃
    sqlDetail: SqlDetail_6_0; // v7.0舍弃
    connectorAINodes: ConnectorAINode_7_0[];
    aINodes: AINode_7_0[];
    customVariables: LogicVariableVO[];
}

/**
 * 参数基类
 */
export class ApiParamBase<T> {
    id!: string;// Id
    logicId: string;
    parentId: string;
    name!: string;// 名称

    /**
     * 逻辑编码
     */
    className!: string;
    /**
     * java类型
     */
    propertyType: string;
    /**
     * 属性名
     */
    propertyName: string;
    /**
     * 入参显示名
     */
    propertyDisplayName: string;
    /**
     * DTO主表PO属性名
     */
    relatedPropertyName: string;
    /**
     * 实际生成的对象类型名称
     */
    realTypeName: string;
    /**
     * 是否数组
     */
    array: boolean;

    /**
     * 是否枚举
     */
    enumField: boolean;

    /**
     * 枚举配置
     */
    enumConfig: ApiParamConfigEnum;

    /**
     * 如果是枚举字段，记录枚举类型
     */
    enumType: string;

    entityAttrId: string;
    refModelCode: string;
    children: T[] = [];
}

/**
 * API入参
 */
export class InputParam_6_0 extends ApiParamBase<InputParam_6_0> {
    /**
     * 请求类型 BODY QUERY
     */
    requestType: string;
    /**
     * 请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH
     */
    requestSubType: string;
    /**
     * 是否可空
     */
    notNull: boolean;
    /**
     * 是否内置参数
     */
    buildIn: boolean;
    /**
     * 查询规则
     */
    searchRule: string;
    /**
     * 验证规则
     */
    validateRule: string;

    /**
     * 引用模型code(标识符)
     */
    refModelCode: string;

    /**
     * 引用模型字段id
     */
    entityAttrId: string;

    /**
     * 字典类型
     */
    dictCode: string;

    /**
     * 字典类型
     */
    dataDomainId: string;

    /**
     * 数据域id
     */
    fieldType: string;

    /**
     * 表字段类型
     */
    columnType: string;
}

/**
 * API出参
 */
export class OutParam_6_0 extends ApiParamBase<OutParam_6_0> {
    /**
     * 返回规则
     */
    returnRule: string;

    /**
     * 字典类型
     */
    dictCode: string;

    /**
     * 数据域id
     */
    dataDomainId: string;

    /**
     * 数据域id
     */
    fieldType: string;

    /**
     * 表字段类型
     */
    columnType: string;
}

export class ApiParamConfigEnum {
    code: string; // 枚举编码
    name: string; // 枚举名称
    desc: string; // 枚举描述
    type: string; // 枚举类型
    values: ApiParamEnumValue[];
}

export class ApiParamEnumValue {
    value: string; // 枚举值
    desc: string; // 枚举值描述
}

/**
 * API基本信息
 */
export class ApiDefinitionBase_6_0 {
    apiType: string;//API类型
    mainType: string;//主类型：FRONTEND、BACKEND
    subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
    status: string;//API完成状态 FINISH UNFINISH
    url: string;//接口地址
    httpType: string;//Http请求方式
    methodName: string;//接口编码
    methodDisplayName: string;//接口名称
    className: string;//类名
    isWrapper: boolean;//是否启用包装类
    relatedClassName: string;//关联的类名
    permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
    maxPageSize: number;//分页大小（这期不做，设置默认值200）
    maxRemoveSize: number;//最大删除数量（这期不做，设置默认值200）
    sourceCode: string;
    refModelCode: string;//引用模型code
    logicId: string;//逻辑id
    serviceCustomAnnotationMethod: string; // Service自定义注解添加规则
    serviceCustomAnnotation: string[]; // Service自定义注解
    controllerCustomAnnotationMethod: string; // Controller自定义注解添加规则
    controllerCustomAnnotation: string[]; // Controller自定义注解
    enableLog: boolean;
    recordInputParams: boolean;
    recordOutputParams: boolean;
    logLevel: string;
    logDescription: string;
    enableTransaction: boolean; // 是否开启事务
    description: string;//逻辑描述
    cron: string;//定时任务表达式
    isExprot: boolean = false;//是否包含导出节点
    isHaveModel: boolean;//项目是否有模型
    refModels: string;//逻辑关联模型的表
    isQuery: boolean;//API类型
    repeatCheckHttp: string; //当前逻辑防抖时间
    moduleType: string;//模型类型
}

export class ApiOrder_6_0 {
    orderRule: string;//排序规则 ASC DESC
    orderIndex: string;//排序索引
    propertyName: string;//属性名
    relatedPropertyName: string;//DTO主表PO属性名
}

/**
 * 人员部门多选
 */
export class StaffDeptMulti_6_0 {
    /**
     * USER_MULTIPLE_CHOICE:人员多选   DEPT_MULTIPLE_CHOICE:部门多选
     */
    type: string;

    /**
     * 主表名
     */
    tableName: string;

    /**
     * 主表字段名
     */
    columnName: string;

    /**
     * API入参字段名
     */
    propertyName: string;

    /**
     * 变量名
     */
    varName: string;

    /**
     * 人员多选Mapper
     */
    multiMapper: string;

    /**
     * 人员多选PO
     */
    poName: string;

    /**
     * 人员多选字段名: userId、deptId
     */
    multiField: string;
}

/**
 * 附件字段
 */
export class AttachmentField_6_0 {

    /**
     * 主表名
     */
    tableName: string;

    /**
     * 主表字段名
     */
    columnName: string;

    /**
     * API入参字段名
     */
    propertyName: string;

    /**
     * 变量名
     */
    varName: string;

    /**
     * 附件Mapper
     */
    attachMapper: string;

    /**
     * 人员多选PO
     */
    poName: string;

    /**
     * 附件字段名
     */
    attachField: string;
}

/**
 * 地址字段
 */
export class AutoAddressField_6_0 {

    /**
     * 主表名
     */
    tableName: string;

    /**
     * 主表字段名
     */
    columnName: string;

    /**
     * API入参字段名
     */
    propertyName: string;

    /**
     * 变量名
     */
    varName: string;

    /**
     * 地址Mapper
     */
    addressMapper: string;

    /**
     * 地址PO
     */
    poName: string;

    /**
     * 地址字段名
     */
    attachField: string;
}
