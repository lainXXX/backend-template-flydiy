import {InputParam_6_0, OutParam_6_0} from "../6.0/logic-6.0";
import {LogicParamBase} from "./logic-7.0";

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

    nodeId: string;//nodeId
}

export class SqlParam_7_0 extends LogicParamBase<SqlParam_7_0> {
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

/**
 * 逻辑Sql节点数据
 */
export class LogicSqlNode_7_0 {
    logicId: string;
    logicCode: string;
    logicName: string;
    logicClassName: string;
    refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
    // sql模型
    sqlId: string; // 点击解析Sql后返回的Sql组件Id
    name: string; // Sql编码，默认为SqlModel+6位随机数
    className: string;  // Sq类名
    apiType: string; // 接口类型：分页查询--SEARCH、不分页查询--FINDALL、根据Id查询--FIND_BY_ID
    sqlType: string; // 'COMMON' | 'ADVANCED'
    sqlStatement: string; // 需要解析的sql语句
    sqlParseStatement: string; // 解析之后返回的sql语句
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
}