import {ApiDefinition_6_0, AttachmentField_6_0, AutoAddressField_6_0, StaffDeptMulti_6_0} from "./logic-6.0";
import {ExtendJsonEncryptionConf_7_0} from "../7.0/model-7.0";

export class TableInfo_6_0 {
    table: Table_6_0;
    fields: Field_6_0[];
    apiDefinitions: ApiDefinition_6_0[]
}

export class Table_6_0 {
    id: string;
    className: string;
    tableDisplayName: string;
    logicEnable: boolean;
    optimisticLock: boolean;
    inheritClass: string;// 继承类
    implementInterface: string;// 实现接口
    implementContent: string;// 实现内容
    tableName: string;// 表名
    indexJson: IndexJson_6_0[];
    index: Index_6_0[];
    workTenantId: string;//工作流租户ID
    workName: string;//工作流名称
    workKey: string;//工作流key
    extendJson: ExtendJson_6_0; // 拓展注解对象
    fuzzyMatchConfig: string[]; // 模糊匹配相关字段配置
    refModelCodes: string
    idType: string //id的类型
}

export class IndexJson_6_0 {
    indexName: string; // 组合索引名
    columns: string[]; // 组合索引字段
    columnNames: string[]; // 组合索引数据库字段
}

export class Index_6_0 {
    indexName: string; // 组合索引名
    columnName: string; // 组合索引字段
    indexType: string;//索引类型

}

export class FieldSys_6_0 {
    id: string;//模型字段ID
    dataDomainId: string;//数据域ID
    columnDisplayName: string; //属性名称
    columnType: string; // 数据类型
    propertyName: string; //数据类型
    propertyType: string; //字段名称
    columnName: string; //数据字段名
    bizType: string; // 业务类型
    dictCode: string; // 字典类型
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
    enumType: string; // 如果是枚举字段，记录枚举类型
    isSysColumn: boolean; // 是否为系统内置字段
    refModelId: string;//引用模型ID
    refModelColumnId: string;//引用模型字段ID
    dictCode: string; // 字典类型
    refModelDisplayIds: string[]; // 关联模型显示字段IDS
}

export class ExtendJson_6_0 {
    fill: string; //自动填充注解
    annotation: ExtendJsonAnnotation_6_0; // 自定义注解
    skipControllers: string[]; // 忽略不生成的API
    omitBasicController: boolean // 忽略不生成的BASIC API
    mapperAnnotation: ExtendJsonMapperAnnotation_6_0; // Mapper自定义注解
    encryptionConf: ExtendJsonEncryptionConf_7_0; //加密信息
    enableAuditLog: boolean; // 开启审计日志
    enableSharding: boolean; // 开启分库分表
}

export class ColumnConfig_6_0 {
    translate: ColumnConfigTranslate_6_0; // 自定义注解
    enum: ColumnConfigEnum_6_0; // 枚举字段
}

export class ExtendJsonAnnotation_6_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ExtendJsonMapperAnnotation_6_0 {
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
    type: string; // 枚举类型
    values: ColumnConfigEnumValue_6_0[];
}

export class ColumnConfigEnumValue_6_0 {
    value: string; // 枚举值
    desc: string; // 枚举值描述
}

export class EnumRefData_6_0 {
    classType: string; // 类型
    className: string; // 类名
    enumFields: string[]; // 枚举字段
}

export class DictRefData_6_0 {
    fieldName: string; // 从表字段名
    classType: string; // 类型
}

export class RefRefData_6_0 {
    masterField: string[]; // 主表字段名
    modelName: string; // 从表模型名
    fieldName: string; // 从表字段名
    mapperName: string; // 从表mapper名称
    logicEnabled: boolean; // 从表开启逻辑删除
    classType: string; // 类型
}

export class StaffRefData_6_0 {
    fieldName: string; // 属性名
    isRadio: boolean; // 是否人员单选
    classType: string; // 类型
}

export class DeptRefData_6_0 {
    fieldName: string; // 属性名
    isRadio: boolean; // 是否人员单选
    classType: string; // 类型
}

export class AuditorRefData_6_0 {
    fieldName: string; // 属性名
    isRadio: boolean; // 是否人员单选
    classType: string; // 类型
}

export class SqlDetail_6_0 {
    sqlType: string;//sql语法,MYBATIS:mybatis语法 , SQL:sql语法
    sqlStatemen: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
}

export type RelationType = 'LIST_TREE' | 'LIST_REF' | 'REF_REF' | 'OBJ';
export type DataDomain = 'REF' | 'MASTER_SLAVE';

export class TableRelation_6_0 {
    base: RelationBase_6_0;
    children: RelationShip_6_0[] = [];
}

export class RelationBase_6_0 {
    classDisplayName: string;//主从表class显示名称
    className: string;//类名
    masterClassName: string;//主表类名
    id: string;//模型id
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
    multiMeta: StaffDeptMulti_6_0[];// 人员部门多选记录
    attachMeta: AttachmentField_6_0[];// 附件
    addressMeta: AutoAddressField_6_0[];// 地址
}
