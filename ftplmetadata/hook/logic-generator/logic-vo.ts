/**
 * 'OBJ_REF' (对象引用)   从表用ID 主表不是ID
 'LIST_DEPENDENCE' (依赖列表) 主表用ID 从表不是ID
 'LIST_TREE'(下级树列表) 自己关联自己
 'LIST'(列表)  主表不用ID 从表也不用ID
 */
import {
    DataDomainVO,
    LogicMainType,
    LogicParamType,
    LogicSqlType,
    LogicSubType,
    LogicType,
    MethodType
} from './interface';

export class LogicBaseVO {
    id!: string; // ID
    code!: string;// 编码
    name!: string;// 名称
    parentId!: string; // 上级ID
    description: string = '';
}

export class LogicGroupVO extends LogicBaseVO {
    namePath!: string; // 名字路径
}

/**
 * 逻辑详情
 */
export class LogicVO {
    /**
     * 默认的树结构根节点Id
     */
    public static ROOT_ID = '00000000000000000000000000000000';
    /**
     * 默认的Object数据类型
     */
    public static DATATYPE_OBJECT = {
        id: 'OBJECT',
        code: 'OBJECT',
        displayName: '对象',
        datatypeId: '-1',
        isSys: 'true',
        length: 0,
        numberPrecision: 0,
        codeFieldType: 'OBJECT',
    } as DataDomainVO;

    id!: string; // ID
    parentId!: string;
    type: LogicType = 'GROUP';// 分组类型（LogicType：GROUP、LOGIC）
    apiType: string = 'NONE' // API类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）
    mainType: LogicMainType = 'BACKEND';// 主类型（LogicMainType：FRONTEND：前端、BACKEND：后端）
    subType: LogicSubType = 'CUSTOM';// 主类型的子类型：（LogicSubType：BACKEND--CUSTOM、MODEL、SWAGGER、REFERENCE）
    code!: string; // 编码
    name!: string;// 名称
    status: boolean = false; // 状态（0：未完成；1：完成）
    isPublic: boolean = false; // 是否公开
    methodType: MethodType = 'POST'; // 请求类型（POST、GET、PUT、DELETE）
    url: string = ''; // 请求地址
    urlPrefix: string = ''; // 域名
    serviceCustomAnnotation: string = '';
    controllerCustomAnnotation: string = '';
    permission: string = ''; // 权限控制
    description: string = '';// 描述
    sort: number = 0;// 排序
    isPublish: boolean = false; // 是否发布
    isBackend: boolean = false; // 是否后端代理
    isWrapper: boolean = false; // 是否添加包装类
    wrapperId?: string; // 添加包装类Id
    // logicPackageRule?: PackageRule;
    logicGroup?: LogicGroupVO;// 数据-分组信息
    inputParams: LogicInputParamVO[] = []; // 数据-入参列表
    outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
    variables: LogicVariableVO[] = []; // 数据-变量列表
}

/**
 * 参数基类
 */
export class LogicParamBase<T> {
    id!: string;// Id
    name!: string;// 名称
    displayName!: string;// 显示名称
    dataDomainId!: string;// 数据域Id
    fieldType: string;// V2版本字段类型
    dataType: string;// V2版本数据域Id
    datatype!: string;
    isArray: boolean = false;// 是否主键
    remark: string = '';// 描述
    sort: number = 0;// 排序
    parentId?: string;// 父级id
    children: LogicParamBase<T>[] = [];
    // 以下参数用于存储Param转换为Variable时的中间值
    refObjectType?: string;// 引用参数类型：ENTITY、DTO、SQL、EACH
    refObjectId?: string;// 引用参数Id
}

/**
 * 入参参数
 */
export class LogicInputParamVO extends LogicParamBase<LogicInputParamVO> {
    // 以下参数，当逻辑设置：isPublic=1
    key?: string;
    requestType: string = 'BODY';// RequestType = 'BODY'
    requestSubtype: string = 'JSON';// RequestSubType = 'JSON'
    isNotNull: boolean = false;// 是否必填
    description?: string;
    entityAttrId?: string;
    isBuildIn?: boolean;
    logicId?: string;
    parentId?: string;
    searchRule?: string;
    updateRule?: string;
    validateRule?: string;
    children: LogicInputParamVO[] = [];
}

/**
 * 出参参数
 */
export class LogicOutputParamVO extends LogicParamBase<LogicOutputParamVO> {
    // 以下参数，当逻辑设置：isPublic=1
    description?: string;
    entityAttrId?: string;
    logicId?: string;
    mockRule?: string;
    parentId?: string;
    children: LogicOutputParamVO[] = [];
}

/**
 * 变量参数
 */
export class LogicVariableVO extends LogicParamBase<LogicVariableVO> {
    logicId?: string; // 逻辑Id
    refParamType?: string; // 引用参数类型：INPUT、OUTPUT、VARIABLE
    refObjectType?: string; // 引用对象类型：ENTITY、DTO、SQL、EACH
    refObjectId?: string; // 引用对象Id
    nodeId?: string; // 流程节点id
    nodeScope?: string; // 备用：作用域（变量的影响范围）
    parentId?: string;
    description?: string; // 描述
    workId?: string; // 应用ID
    projectId?: string; // 模块ID
    codeFieldType?: string;
    isCustom?: string; // 是否是自定义的变量
}

/**
 * Sql模型
 */
export class LogicSqlVO {
    id!: string; // 逻辑Id
    nodeId!: string;
    logicId!: string;
    name: string = '';
    sqlType: LogicSqlType = 'COMMON';
    sqlStatement: string = '';
    sqlParseStatement: string = '';
    inputParams: LogicSqlParamVO[] = [];
    outputParams: LogicSqlParamVO[] = [];
}

/**
 * Sql模型出入参数
 */
export class LogicSqlParamVO extends LogicParamBase<LogicSqlParamVO> {
    sqlId!: string;
    type: string = 'INPUT';
    /**
     * 子对象
     */
    children: LogicSqlParamVO[] = [];
}

/**
 * Sql模型
 */
export class LogicSystemVO {
    id!: string; // 逻辑Id
    logicType: LogicMainType = 'BACKEND';
    type: string = 'UTILS';
    subType: string = 'STRING';
    name: string = '';
    displayName: string = '';
    path: string = '';
    description: string = '';
    inputParams: LogicSystemParamVO[] = [];
    outputParams: LogicSystemParamVO[] = [];
}

/**
 * Sql模型出入参数
 */
export class LogicSystemParamVO extends LogicParamBase<LogicSystemParamVO> {
    systemId!: string;
    type: LogicParamType = 'INPUT';
    refObjectType?: string; // 引用对象类型：ENTITY、DTO
    refObjectId?: string; // 引用对象Id
}

/**
 * 数据模型
 */
export class DataModelVO extends LogicParamBase<DataModelVO> {
    /**
     * 子对象
     */
    children: DataModelVO[] = [];
}
