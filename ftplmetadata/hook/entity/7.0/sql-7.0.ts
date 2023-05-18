export class SqlDTO_7_0 {
    sqlInfo: SqlInfo_7_0;
    sqlInputParams: SqlParam_7_0[];
    sqlOutputParams: SqlParam_7_0[];
}

export class SqlInfo_7_0 {
    id: string; //sqlID
    logicId: string;//逻辑Id
    name: string;//sql编码
    apiType: string;//sql的api类型：SEARCH、FIND_BY_ID、FINDALL
    sqlType: string;//SQL语法类型（COMMON、ADVANCED）
    sqlStatement: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
    className: string;//逻辑类名（用于分不同的Mapper）
    dataSource: string;// 命名空间
}

export class SqlParam_7_0 {
    id: string; //sql参数ID
    sqlId: string;//sqlId
    parentId: string;//父Id
    type: string;//参数类型（入参：INPUT；出参：OUTPUT）
    name: string;//名称
    displayName: string;//中文名
    isArray: string;//是否数组
    dataDomainId: string;//字段类型
    codeFieldType: string;// 代码属性类型
}