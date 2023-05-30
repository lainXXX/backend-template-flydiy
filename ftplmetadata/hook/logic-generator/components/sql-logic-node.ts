import { StringBuilder } from '../base/string-builder';
import { LogicGenerateUtil } from '../base/logic-generate-util';
import { LogicInputParamVO, LogicParamBase, LogicSqlParamVO, LogicVariableVO } from '../logic-vo';
import { AssignRow, SqlNodeData } from '../interface';
import { LogicGenerateData, LogicNode } from '../logic-node';
import { LogicManagerUtil } from '../logic-manager';

export class SqlLogicNode extends LogicNode<SqlNodeData> {
  /**
   * 逻辑节点生成代码
   */
  public override async generateCode(logicData: LogicGenerateData): Promise<string> {
    // 定义方法的所有变量，以便方法体使用
    let strCode = '';
    const ownCode = new StringBuilder();
    strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
    // strCode = `// ${this.data.label}: 生成的代码-->`;
    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

    // Sql模型变量的定义规则：类名+方法名+后缀--SqlTestFindAllSqlQuery、SqlTestFindAllSqlDO
    const sqlApiType = this.data.apiType;
    const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(sqlApiType);
    const upperClassName = LogicManagerUtil.toUpperFirstCase(logicData.className);
    const varObjTypePrefix = upperClassName + LogicManagerUtil.toUpperFirstCase(logicData.code);
    const varObjTypeName = `${varObjTypePrefix}VO`;

    const assignRow: AssignRow[] = [];
    const varSqlModel = logicData.sqlModels.find(m => m.id === this.data.refObjId);
    const inputModel = logicData.inputParams.find(m => m.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT);
    if (varSqlModel && inputModel) {
      const topObject: AssignRow = {
        varType: 'SQL',
        varFieldId: varSqlModel?.id,
        varIsObject: true,
        varIsArray: false,
        varPath: `sqlModelRoot/${varSqlModel?.id}`,
        assignType: 'Dynamic',
        dynamicType: 'INPUT',
        dynamicFieldId: inputModel.id,
        dynamicPath: `inputRoot/${inputModel?.id}`,
        staticValue: '',
        expression: '',
        children: this.data.inputParams,
      };
      assignRow.push(topObject);
    }

    // 入参处理
    // 处理分页查询入参参数的包装类：Page varSqlPageQuery
    const pageQueryName = LogicGenerateUtil.DEFAULT_SQL_PAGE_QUERY_VAR_NAME;
    if (isPaginatedApi) {
      logicData.hasVarPageQuery = true;
      strCode = `PageData<${varObjTypeName}> ${pageQueryName} = new PageData<${varObjTypeName}>();`;
      LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
      strCode = (`${pageQueryName}.setPageIndex(inPageIndex);`);
      LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
      strCode = (`${pageQueryName}.setPageSize(inPageSize);`);
      LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
    }

    // 入参对象的赋值
    LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, assignRow, logicData, undefined, 2, undefined);

    // 根据设置的返回值变量，生成相应的方法调用代码
    const varName = LogicManagerUtil.toLowerFirstCase(logicData.code);
    const serviceName = LogicManagerUtil.toLowerFirstCase(`${upperClassName}SqlService`);
    const varInParamObjName = LogicGenerateUtil.getVarNameById(assignRow[0].varType, assignRow[0].varFieldId, logicData);
    const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
    let returnRealType = varObjTypeName;
    if (returnVariable) {
      let returnVarName = LogicManagerUtil.getVarNameByParam('VARIABLE', returnVariable);
      if (logicData.apiType === 'SEARCH') {
        // 如果为分页查询，为分页的包装类
        returnRealType = LogicManagerUtil.toUpperFirstCase(`PageData<${returnRealType}>`);
      } else if (logicData.apiType === 'FINDALL') {
        // 如果为不分页查询，为列表类型
        returnRealType = LogicManagerUtil.toUpperFirstCase(`List<${returnRealType}>`);
      } else {
        returnRealType = LogicManagerUtil.toUpperFirstCase(`${returnRealType}`);
      }

      if (sqlApiType === 'FINDALL') {
        returnVarName = returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX;
      }

      // 调用SqlMapper的方法：XxxSqlDO varOutXxx = logicCodeMapper.xxx(xxxSqlQuery); 其中xxx为Sql模型编码
      if (isPaginatedApi) {
        strCode = (`${returnRealType} ${returnVarName} = ${serviceName}.${varName}(${pageQueryName}, ${varInParamObjName});`);
      } else {
        strCode = (`${returnRealType} ${returnVarName} = ${serviceName}.${varName}(${varInParamObjName});`);
      }
      LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
    } else {
      // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
      strCode = (`${serviceName}.${varName}(${varInParamObjName});`);
      LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
    }

    let nextNodeCode = '';
    if (this.nextLogicNode) {
      nextNodeCode = await this.nextLogicNode.generateCode(logicData);
      LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
    }
    return ownCode.toString();
  }
}
